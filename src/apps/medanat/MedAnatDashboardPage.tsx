import { useMedAnatTheme } from "./useMedAnatTheme";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Crown, Flame, Lock, Moon, Play, Search, Sparkles, Sun, Trophy, Volume2, VolumeX, X } from "lucide-react";
import { useSoundMuted } from "@/lib/cursorClickSound";
import { useNavigate } from "react-router-dom";
import logo from "@/assets/apps/medanat.png";
import { checkUnitAccess, MEDANAT_BADGES, normalizeEarnedBadgeIds, type MedAnatBadge, useMedAnatAuth } from "./medanatAuth";
import { MedAnatAuthModal, MedAnatPaywallModal, BadgeMedallion } from "./MedAnatModals";
import { MedAnatBadgesGalleryModal, MedAnatTrophyModal } from "./MedAnatTrophyModal";
import { MedAnatLeaderboardModal } from "./MedAnatLeaderboardModal";
import SEOHead from "@/components/SEOHead";
import {
  ANATOMY_UNITS,
  AnatomyUnit,
  DifficultyTier,
  getProgressSummary,
  getRankFromXP,
  getTierProgress,
  loadBadges,
  loadProgress,
  loadXP,
} from "./medanatCurriculum";
import "./fonts";
import "./medanat.css";

type RegionKey = "all" | "head" | "spine" | "upper" | "pelvis" | "lower" | "joints" | "viscera";

const REGIONS: { key: RegionKey; label: string }[] = [
  { key: "all", label: "Whole Body" },
  { key: "head", label: "Head & Neck (14 Layers)" },
  { key: "spine", label: "Spine & Thorax (10 Layers)" },
  { key: "upper", label: "Upper Limb (6 Layers)" },
  { key: "pelvis", label: "Pelvis & Abdomen (13 Layers)" },
  { key: "lower", label: "Lower Limb (6 Layers)" },
  { key: "joints", label: "Joints, Cartilages & Skin" },
  { key: "viscera", label: "All Organs & Viscera" },
];

const HEAD_NECK_IDS = new Set([
  "skull",
  "skull-muscles",
  "neck-pharynx-muscles",
  "skull-nerves",
  "skull-arteries",
  "skull-veins",
  "skull-organs",
  "skull-eyes",
  "skull-ear",
  "skull-nose",
  "skull-tongue",
  "oral-salivary-pharynx",
  "larynx-vocal",
  "lymphatic-head-neck",
]);

const SPINE_THORAX_IDS = new Set([
  "vertebral-column",
  "spine-back-muscles",
  "thorax-muscles",
  "thorax-nerves",
  "spinal-cord",
  "thorax-arteries",
  "thorax-veins",
  "heart-valves-chambers",
  "respiratory",
  "thorax-pleura",
]);

const UPPER_LIMB_IDS = new Set([
  "upper-limb-bones",
  "joints-upper-limb",
  "upper-limb-muscles",
  "upper-limb-nerves",
  "upper-limb-arteries",
  "upper-limb-veins",
]);

const PELVIS_ABDOMEN_IDS = new Set([
  "pelvis",
  "pelvis-muscles",
  "abdomen-pelvis-nerves",
  "abdomen-pelvis-arteries",
  "abdomen-pelvis-veins",
  "hepatic-portal-veins",
  "digestive",
  "abdomen-peritoneum",
  "abdomen-liver-pancreas",
  "urogenital-organs",
  "renal-calyces-ureters",
  "endocrine-glands",
  "lymphatic-spleen",
]);

const LOWER_LIMB_IDS = new Set([
  "lower-limb-bones",
  "joints-lower-limb",
  "lower-limb-muscles",
  "lower-limb-nerves",
  "lower-limb-arteries",
  "lower-limb-veins",
]);

const JOINTS_SKIN_IDS = new Set([
  "cartilages-discs",
  "joints-upper-limb",
  "joints-lower-limb",
  "skin-integumentary",
  "muscular",
]);

const VISCERA_SYSTEM_IDS = new Set([
  "muscular",
  "larynx-vocal",
  "respiratory",
  "thorax-pleura",
  "oral-salivary-pharynx",
  "digestive",
  "abdomen-peritoneum",
  "abdomen-liver-pancreas",
  "urogenital-organs",
  "renal-calyces-ureters",
  "endocrine-glands",
  "lymphatic-spleen",
  "lymphatic-head-neck",
]);

const matchesRegion = (u: AnatomyUnit, region: RegionKey) => {
  if (region === "all") return true;
  if (region === "head") return HEAD_NECK_IDS.has(u.id);
  if (region === "spine") return SPINE_THORAX_IDS.has(u.id);
  if (region === "upper") return UPPER_LIMB_IDS.has(u.id);
  if (region === "pelvis") return PELVIS_ABDOMEN_IDS.has(u.id);
  if (region === "lower") return LOWER_LIMB_IDS.has(u.id);
  if (region === "joints") return JOINTS_SKIN_IDS.has(u.id);
  return VISCERA_SYSTEM_IDS.has(u.id);
};

const CATEGORIES = [
  { key: "01", title: "01 Bones, Joints & Cartilages", filter: (u: AnatomyUnit) => u.system === "Skeletal" },
  { key: "02", title: "02 Muscles", filter: (u: AnatomyUnit) => u.system === "Muscular" },
  { key: "03", title: "03 Nervous, Brain & Spinal Cord", filter: (u: AnatomyUnit) => u.system === "Nervous" },
  { key: "04", title: "04 Vessels (Heart, Arteries, Veins & Portal)", filter: (u: AnatomyUnit) => u.system === "Cardiovascular" },
  { key: "05", title: "05 Sensory, Airway, GI, Urogenital, Endocrine, Lymph & Skin", filter: (u: AnatomyUnit) => u.system === "Digestive" || u.system === "Respiratory" || u.system === "Sensory" },
];

export default function MedAnatDashboardPage() {
  const [region, setRegion] = useState<RegionKey>("all");
  const [systemFilter, setSystemFilter] = useState<string>("all");
  const [query, setQuery] = useState("");
  const { theme, toggleTheme } = useMedAnatTheme();
  const [muted, setMuted] = useSoundMuted();
  const { isSignedIn, isPro, isAdmin, profile, signOut } = useMedAnatAuth();
  const navigate = useNavigate();
  const [authOpen, setAuthOpen] = useState(false);
  const [authPrompt, setAuthPrompt] = useState<{ title?: string; subtitle?: string }>({});
  const [paywallOpen, setPaywallOpen] = useState(false);
  const [paywallPrompt, setPaywallPrompt] = useState<{ title?: string; subtitle?: string }>({});
  const [activeTrophy, setActiveTrophy] = useState<MedAnatBadge | null>(null);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [lbOpen, setLbOpen] = useState(false);

  const progress = loadProgress();
  const summary = getProgressSummary(progress);
  const localXp = loadXP();
  const totalXp = Math.max(localXp, profile?.xp ?? 0);
  const rank = getRankFromXP(totalXp);
  const xpSpan = Math.max(1, rank.nextMin - rank.currentMin);
  const xpProgressPct = Math.min(100, Math.max(6, Math.round(((totalXp - rank.currentMin) / xpSpan) * 100)));
  const earnedBadgeSet = new Set(normalizeEarnedBadgeIds([...loadBadges(), ...(profile?.badges ?? [])]));
  if (summary.totalStars > 0 && !earnedBadgeSet.has("first_bone")) earnedBadgeSet.add("first_bone");
  if (isPro) earnedBadgeSet.add("pro_member");
  const unlockedBadgesCount = MEDANAT_BADGES.filter((b) => earnedBadgeSet.has(b.id)).length;

  const dailyUnit = useMemo(() => {
    const idx = new Date().getDate() % Math.min(8, ANATOMY_UNITS.length);
    return ANATOMY_UNITS[idx] || ANATOMY_UNITS[0];
  }, []);

  const getAllUnitQuestions = (u: AnatomyUnit) => [
    ...u.questions,
    ...(u.tiers?.easy?.questions ?? []),
    ...(u.tiers?.medium?.questions ?? []),
    ...(u.tiers?.hard?.questions ?? []),
  ];

  const filteredUnits = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ANATOMY_UNITS.filter((u) => {
      if (!q && !matchesRegion(u, region)) return false;
      if (systemFilter !== "all" && u.system !== systemFilter) return false;
      if (!q) return true;
      if (
        u.title.toLowerCase().includes(q) ||
        u.system.toLowerCase().includes(q) ||
        (u.levelLabel || "").toLowerCase().includes(q)
      ) {
        return true;
      }
      if (
        u.clinicalPearls?.some(
          (p) => p.title.toLowerCase().includes(q) || p.note.toLowerCase().includes(q)
        )
      ) {
        return true;
      }
      return getAllUnitQuestions(u).some(
        (question) =>
          question.answer.toLowerCase().includes(q) ||
          (question.clue || "").toLowerCase().includes(q) ||
          (question.aliases ?? []).some((a) => a.toLowerCase().includes(q))
      );
    });
  }, [query, region, systemFilter]);

  const matchingLandmarks = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    const hits: { unitId: string; unitTitle: string; label: string }[] = [];
    const seen = new Set<string>();
    for (const u of ANATOMY_UNITS) {
      for (const question of getAllUnitQuestions(u)) {
        if (
          question.answer.toLowerCase().includes(q) ||
          (question.aliases ?? []).some((a) => a.toLowerCase().includes(q)) ||
          (question.clue || "").toLowerCase().includes(q)
        ) {
          const key = `${u.id}:${question.answer}`;
          if (!seen.has(key)) {
            seen.add(key);
            hits.push({ unitId: u.id, unitTitle: u.title, label: question.answer });
            if (hits.length >= 8) return hits;
          }
        }
      }
    }
    return hits;
  }, [query]);

  function openGatedUnit(unitId: string, tier: DifficultyTier, mode: "type" | "find") {
    const access = checkUnitAccess(unitId, tier, mode, isSignedIn, isPro);
    if (access.allowed) {
      navigate(`/medanat/play/${unitId}/${mode}?tier=${tier}`);
      return;
    }
    if (access.reason === "signin") {
      setAuthPrompt({ title: access.title, subtitle: access.subtitle });
      setAuthOpen(true);
    } else {
      setPaywallPrompt({ title: access.title, subtitle: access.subtitle });
      setPaywallOpen(true);
    }
  }

  return (
    <main className={`sa-page ${theme === "dark" ? "dark" : ""}`}>
      <SEOHead
        title="MedAnat 3D Atlas — All Anatomical Regions & Systems"
        description="Browse 52 interactive 3D human anatomy units across bones, muscles, cranial nerves, arteries, veins, and organs."
        canonical="/medanat/app"
        isInternational
        skipDefaultKeywords
        keywords="3D anatomy atlas, human anatomy regions, skeletal system 3D, muscular system 3D, cranial nerves 3D, vascular anatomy 3D, MedAnat"
        structuredData={[
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: "MedAnat 3D Human Anatomy Atlas",
            description: "Browse 52 interactive 3D human anatomy units across skeletal, muscular, nervous, arterial, venous, and visceral systems.",
            url: "https://examessentials.in/medanat/app",
            inLanguage: "en",
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: "https://examessentials.in/" },
              { "@type": "ListItem", position: 2, name: "MedAnat", item: "https://examessentials.in/medanat" },
              { "@type": "ListItem", position: 3, name: "3D Atlas", item: "https://examessentials.in/medanat/app" },
            ],
          },
        ]}
      />

      <header className="sa-topbar">
        <div className="sa-topbar-left">
          <Link to="/medanat" className="sa-top-btn ma-brand-pill">
            <img src={logo} alt="MedAnat" className="w-4 h-4 object-contain" />
            <span>MedAnat</span>
          </Link>
          <nav className="sa-seg-nav" aria-label="Mode">
            <Link className="active" to="/medanat/app">Body</Link>
            <Link to="/medanat/play/skull/type?tier=easy">Play</Link>
            <Link to="/medanat/explore/skull">Explore</Link>
          </nav>
          <Link className="sa-top-btn" to={`/medanat/play/${dailyUnit.id}/type?tier=easy`}>
            <Flame className="w-3.5 h-3.5 text-amber-500" /> Daily
          </Link>
        </div>

        <div className="sa-topbar-right">
          <button type="button" className="sa-top-btn" onClick={() => setLbOpen(true)} title="Worldwide Leaderboard">
            <Trophy className="w-3.5 h-3.5 text-amber-500" /> Ranks
          </button>
          <span className="sa-xp-pill">Lv.{rank.level} · {totalXp} XP · ★ {summary.totalStars}/{summary.maxStars}</span>
          {!isPro ? (
            <button className="sa-top-btn ma-pro-topbtn" onClick={() => { setPaywallPrompt({}); setPaywallOpen(true); }}>
              <Crown className="w-3.5 h-3.5" /> Pro
            </button>
          ) : (
            <span className="sa-xp-pill ma-pro-active-pill">{isAdmin ? "👑 Admin · Pro" : "👑 Pro"}</span>
          )}
          <button
            className="sa-top-btn"
            onClick={() => (isSignedIn ? signOut() : (setAuthPrompt({}), setAuthOpen(true)))}
          >
            {isSignedIn ? "Sign out" : "Sign in"}
          </button>
          <button
            className="sa-top-btn"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? "Unmute sound effects" : "Mute sound effects"}
            title={muted ? "Sound off — click to enable click & quiz sounds" : "Sound on — click to mute"}
          >
            {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>
          <button
            className="sa-top-btn"
            onClick={toggleTheme}
            aria-label="Toggle theme"
          >
            {theme === "dark" ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          </button>
        </div>
      </header>

      {/* Gamified Command Center HUD */}
      <section className="ma-hud-wrap" aria-label="Progress & Daily Challenge">
        <div className="ma-hud-grid">
          <div className="ma-hud-card ma-hud-rank-card">
            <div className="ma-hud-head">
              <div className="ma-hud-logo-badge">
                <img src={logo} alt="MedAnat" />
              </div>
              <div className="ma-hud-rank-meta">
                <span className="ma-hud-kicker">
                  <Sparkles size={12} /> {isSignedIn ? `Welcome back, ${profile?.full_name || "Scholar"}` : "MedAnat 3D Atlas"}
                </span>
                <h1>Level {rank.level} · {rank.title}</h1>
              </div>
              <div className="ma-hud-xp-total">
                <strong>{totalXp}</strong>
                <span>XP</span>
              </div>
            </div>

            <div className="ma-xp-track" title={`${xpProgressPct}% to next rank`}>
              <div className="ma-xp-fill" style={{ width: `${xpProgressPct}%` }} />
            </div>

            <div className="ma-flex-header">
              <span><strong>Your Flex</strong> 🏆</span>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
                <small>{unlockedBadgesCount} of {MEDANAT_BADGES.length} unlocked</small>
                <button type="button" className="ma-flex-all-btn" onClick={() => setGalleryOpen(true)}>
                  View all {MEDANAT_BADGES.length} →
                </button>
              </div>
            </div>
            <div className="ma-hud-badges ma-flex-row" aria-label="Hall of Mastery badges">
              {[...MEDANAT_BADGES]
                .sort((a, b) => Number(earnedBadgeSet.has(b.id)) - Number(earnedBadgeSet.has(a.id)))
                .slice(0, 6)
                .map((badge) => {
                  const unlocked = earnedBadgeSet.has(badge.id);
                  return (
                    <button
                      type="button"
                      key={badge.id}
                      onClick={() => setActiveTrophy(badge)}
                      className={`ma-flex-badge ${unlocked ? "unlocked" : "locked"}`}
                      title={`${badge.label}: ${badge.desc} (Click to inspect in 3D)`}
                    >
                      <BadgeMedallion badge={badge} unlocked={unlocked} size={48} />
                      <small>{badge.label}</small>
                    </button>
                  );
                })}
            </div>
          </div>

          <div className="ma-hud-card ma-hud-quest-card">
            <div className="ma-quest-top">
              <span className="ma-quest-pill"><Flame size={13} /> Daily 3D Challenge</span>
              <span className="ma-quest-stars"><Trophy size={13} /> {summary.totalStars} / {summary.maxStars} ★</span>
            </div>
            <h2>{dailyUnit.title}</h2>
            <p>{dailyUnit.tiers?.easy?.subtitle || dailyUnit.levelLabel || "Type & identify key 3D landmarks with sand-dust recall."}</p>
            <div className="ma-quest-actions">
              <button
                type="button"
                className="ma-quest-play"
                onClick={() => openGatedUnit(dailyUnit.id, "easy", "type")}
              >
                <Play size={14} /> Start Today&apos;s Run
              </button>
              {!isPro && (
                <button
                  type="button"
                  className="ma-quest-pro"
                  onClick={() => { setPaywallPrompt({}); setPaywallOpen(true); }}
                >
                  <Crown size={14} /> Unlock Pro
                </button>
              )}
              {!isSignedIn && (
                <button
                  type="button"
                  className="ma-quest-signin"
                  onClick={() => { setAuthPrompt({}); setAuthOpen(true); }}
                >
                  Sync &amp; Unlock Muscles
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Search + System Quick Filters */}
        <div className="ma-toolbar-row">
          <label className="ma-search-box">
            <Search size={15} />
            <input
              type="text"
              placeholder="Search any bone, muscle, nerve, artery, or organ (e.g. pterion, vagus, meniscus)..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (e.target.value.trim() && systemFilter !== "all") setSystemFilter("all");
              }}
              onKeyDown={(e) => {
                if (e.key === "Escape") setQuery("");
              }}
            />
            {query && (
              <button type="button" className="ma-search-clear" onClick={() => setQuery("")} aria-label="Clear search">
                <X size={14} />
              </button>
            )}
          </label>
          <div className="ma-sys-pills" role="tablist" aria-label="Filter by system">
            {[
              ["all", "All Systems"],
              ["Skeletal", "Bones"],
              ["Muscular", "Muscles"],
              ["Nervous", "Nerves"],
              ["Cardiovascular", "Vessels"],
            ].map(([val, label]) => (
              <button
                key={val}
                type="button"
                className={`ma-sys-pill ${systemFilter === val ? "active" : ""}`}
                onClick={() => setSystemFilter(val)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        {matchingLandmarks.length > 0 && (
          <div className="ma-search-hits" aria-label="Matching landmarks">
            <span>Jump to 3D structure:</span>
            {matchingLandmarks.map((hit) => (
              <Link key={`${hit.unitId}:${hit.label}`} to={`/medanat/explore/${hit.unitId}`} className="ma-search-hit-chip">
                <strong>{hit.label}</strong>
                <small>{hit.unitTitle}</small>
              </Link>
            ))}
          </div>
        )}
      </section>

      <div className="ma-dash-shell">
        {/* Left Body Regions Navigation */}
        <aside className="ma-dash-sidebar">
          {REGIONS.map((r) => {
            const count = ANATOMY_UNITS.filter((u) => matchesRegion(u, r.key)).length;
            const active = region === r.key;
            return (
              <button
                key={r.key}
                onClick={() => { setRegion(r.key); setQuery(""); }}
                className={`ma-dash-region-btn ${active && !query ? "active" : ""}`}
              >
                <span>{r.label}</span>
                <span className="ma-dash-count">{count}</span>
              </button>
            );
          })}

          {!isPro ? (
            <button
              type="button"
              className="ma-sidebar-pro-card"
              onClick={() => { setPaywallPrompt({}); setPaywallOpen(true); }}
            >
              <span className="ma-sidebar-pro-icon"><Crown size={15} /></span>
              <div>
                <strong>GO MEDANAT PRO</strong>
                <small>Every system, every part</small>
              </div>
            </button>
          ) : (
            <div className="ma-sidebar-pro-card ma-sidebar-pro-owned">
              <span className="ma-sidebar-pro-icon"><Crown size={15} /></span>
              <div>
                <strong>{isAdmin ? "ADMIN · PRO PASS" : "MEDANAT PRO ACTIVE"}</strong>
                <small>{isAdmin ? "All 52 units unlocked · Ad-free" : "All 52 units unlocked"}</small>
              </div>
            </div>
          )}
        </aside>

        {/* Main Layered Anatomy Grid */}
        <section className="ma-dash-main">
          {filteredUnits.length === 0 && (
            <div className="ma-empty-state">
              <p>No 3D units matched &ldquo;{query}&rdquo;.</p>
              <button type="button" onClick={() => { setQuery(""); setSystemFilter("all"); setRegion("all"); }}>
                Reset filters
              </button>
            </div>
          )}
          {CATEGORIES.map((cat) => {
            const units = filteredUnits.filter(cat.filter);
            if (units.length === 0) return null;
            return (
              <div key={cat.key}>
                <h2 className="ma-cat-heading">
                  <span>{cat.title} Category</span>
                  <small>{units.filter((u) => (progress[u.id]?.stars ?? 0) > 0).length}/{units.length} chapters started</small>
                </h2>
                <div className="ma-dash-grid">
                  {units.map((unit) => {
                    const p = progress[unit.id] ?? {};
                    const stars = p.stars ?? 0;
                    const easyAccess = checkUnitAccess(unit.id, "easy", "type", isSignedIn, isPro);
                    return (
                      <div
                        key={unit.id}
                        className="sa-named-card ma-unit-card"
                        style={{ ["--unit-accent" as string]: unit.systemColor }}
                      >
                        <div className="ma-unit-top-bar" />
                        <div className="ma-unit-meta">
                          <span className="ma-unit-sys" style={{ color: unit.systemColor }}>
                            {unit.system} · L{unit.level}
                          </span>
                          <span className={`ma-unit-stars ${stars > 0 ? "earned" : ""}`}>
                            {"★".repeat(stars)}{"☆".repeat(3 - stars)}
                          </span>
                        </div>

                        <div>
                          <button
                            type="button"
                            className="ma-unit-title-btn"
                            onClick={() => openGatedUnit(unit.id, "easy", "type")}
                          >
                            {unit.title}
                          </button>
                          <span className="ma-unit-sub">
                            {unit.questions.length} core landmarks · {unit.tiers ? "3 Tiers" : "Standard"}
                          </span>
                        </div>

                        {unit.tiers && (
                          <div className="ma-tier-row">
                            {(["easy", "medium", "hard"] as DifficultyTier[]).map((t) => {
                              if (!unit.tiers?.[t]) return null;
                              const tp = getTierProgress(progress, unit.id, t);
                              const done = Number(Boolean(tp.typeDone)) + Number(Boolean(tp.findDone)) + Number(Boolean(tp.testDone));
                              const access = checkUnitAccess(unit.id, t, "type", isSignedIn, isPro);
                              return (
                                <button
                                  key={t}
                                  type="button"
                                  onClick={() => openGatedUnit(unit.id, t, "type")}
                                  className={`ma-tier-btn ${done === 3 ? "mastered" : ""} ${!access.allowed ? "locked" : ""}`}
                                >
                                  {!access.allowed && <Lock size={10} />}
                                  <span>{t}</span>
                                  {done === 3 && " ✓"}
                                </button>
                              );
                            })}
                          </div>
                        )}

                        <div className="ma-unit-actions">
                          <button
                            type="button"
                            onClick={() => openGatedUnit(unit.id, "easy", "type")}
                            className={`sa-cta-btn ma-unit-play ${!easyAccess.allowed ? "ma-unit-locked-play" : ""}`}
                          >
                            {!easyAccess.allowed ? <Lock size={12} /> : <Play size={12} />}
                            {!easyAccess.allowed ? "Unlock" : "Play"}
                          </button>
                          <button
                            type="button"
                            onClick={() => openGatedUnit(unit.id, "easy", "find")}
                            className="sa-chip ma-unit-sec"
                          >
                            Find
                          </button>
                          <Link
                            to={`/medanat/explore/${unit.id}`}
                            className="sa-chip ma-unit-sec"
                          >
                            3D
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </section>
      </div>
      <MedAnatAuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        title={authPrompt.title}
        subtitle={authPrompt.subtitle}
      />
      <MedAnatPaywallModal
        open={paywallOpen}
        onClose={() => setPaywallOpen(false)}
        onRequireAuth={() => setAuthOpen(true)}
        title={paywallPrompt.title}
        subtitle={paywallPrompt.subtitle}
      />
      <MedAnatBadgesGalleryModal
        open={galleryOpen}
        earnedSet={earnedBadgeSet}
        onClose={() => setGalleryOpen(false)}
        onSelectBadge={(badge) => {
          setGalleryOpen(false);
          setActiveTrophy(badge);
        }}
      />
      <MedAnatTrophyModal
        badge={activeTrophy}
        unlocked={Boolean(activeTrophy && earnedBadgeSet.has(activeTrophy.id))}
        unlockedCount={unlockedBadgesCount}
        onClose={() => setActiveTrophy(null)}
      />
      <MedAnatLeaderboardModal open={lbOpen} onClose={() => setLbOpen(false)} />
    </main>
  );
}
