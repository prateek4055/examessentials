import { useMedAnatTheme } from "./useMedAnatTheme";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Flame, Moon, Sun } from "lucide-react";
import SEOHead from "@/components/SEOHead";
import {
  ANATOMY_UNITS,
  AnatomyUnit,
  DifficultyTier,
  getProgressSummary,
  getRankFromXP,
  getTierProgress,
  loadProgress,
  loadXP,
} from "./medanatCurriculum";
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
  const [region, setRegion] = useState<RegionKey>("head");
  const { theme, toggleTheme } = useMedAnatTheme();

  const progress = loadProgress();
  const summary = getProgressSummary(progress);
  const totalXp = loadXP();
  const rank = getRankFromXP(totalXp);

  const filteredUnits = useMemo(() => ANATOMY_UNITS.filter((u) => matchesRegion(u, region)), [region]);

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
          <Link to="/medanat" className="sa-top-btn" style={{ fontWeight: 700, color: "var(--sa-text)" }}>
            MedAnat
          </Link>
          <nav className="sa-seg-nav" aria-label="Mode">
            <Link className="active" to="/medanat/app">Body</Link>
            <Link to="/medanat/play/skull/type?tier=easy">Play</Link>
            <Link to="/medanat/explore/skull">Explore</Link>
          </nav>
          <Link className="sa-top-btn" to="/medanat/play/skull/type?tier=easy">
            <Flame className="w-3.5 h-3.5 text-amber-500" /> Daily
          </Link>
        </div>

        <div className="sa-topbar-right">
          <span className="sa-xp-pill">Lv.{rank.level} · {totalXp} XP · ★ {summary.totalStars}/{summary.maxStars}</span>
          <button
            className="sa-top-btn"
            onClick={toggleTheme}
            aria-label="Toggle theme"
          >
            {theme === "dark" ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          </button>
        </div>
      </header>

      <div className="ma-dash-shell">
        {/* Left Body Regions Navigation */}
        <aside className="ma-dash-sidebar">
          {REGIONS.map((r) => {
            const count = ANATOMY_UNITS.filter((u) => matchesRegion(u, r.key)).length;
            const active = region === r.key;
            return (
              <button
                key={r.key}
                onClick={() => setRegion(r.key)}
                className={`ma-dash-region-btn ${active ? "active" : ""}`}
              >
                <span>{r.label}</span>
                <span className="ma-dash-count">{count}</span>
              </button>
            );
          })}
        </aside>

        {/* Main Layered Anatomy Grid */}
        <section className="ma-dash-main">
          {CATEGORIES.map((cat) => {
            const units = filteredUnits.filter(cat.filter);
            if (units.length === 0) return null;
            return (
              <div key={cat.key}>
                <h2 style={{ fontSize: 13, fontWeight: 700, color: "var(--sa-text)", margin: "0 0 12px", letterSpacing: "0.01em" }}>
                  {cat.title}
                </h2>
                <div className="ma-dash-grid">
                  {units.map((unit) => {
                    const p = progress[unit.id] ?? {};
                    const stars = p.stars ?? 0;
                    return (
                      <div
                        key={unit.id}
                        className="sa-named-card"
                        style={{ display: "flex", flexDirection: "column", gap: 10, padding: "14px 16px" }}
                      >
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                          <span style={{ fontSize: 10.5, fontWeight: 700, color: unit.systemColor, textTransform: "uppercase" }}>
                            {unit.system} · L{unit.level}
                          </span>
                          <span style={{ fontSize: 11, color: stars > 0 ? "#d97706" : "var(--sa-muted)", fontWeight: 700 }}>
                            {"★".repeat(stars)}{"☆".repeat(3 - stars)}
                          </span>
                        </div>

                        <div>
                          <Link
                            to={`/medanat/play/${unit.id}/type?tier=easy`}
                            style={{ textDecoration: "none", color: "var(--sa-text)", fontSize: 15, fontWeight: 700, display: "block" }}
                          >
                            {unit.title}
                          </Link>
                          <span style={{ fontSize: 11.5, color: "var(--sa-muted)" }}>
                            {unit.questions.length} core · {unit.tiers ? "Easy / Medium / Hard" : "Standard"}
                          </span>
                        </div>

                        {unit.tiers && (
                          <div style={{ display: "flex", gap: 5 }}>
                            {(["easy", "medium", "hard"] as DifficultyTier[]).map((t) => {
                              if (!unit.tiers?.[t]) return null;
                              const tp = getTierProgress(progress, unit.id, t);
                              const done = Number(Boolean(tp.typeDone)) + Number(Boolean(tp.findDone)) + Number(Boolean(tp.testDone));
                              return (
                                <Link
                                  key={t}
                                  to={`/medanat/play/${unit.id}/type?tier=${t}`}
                                  style={{
                                    flex: 1,
                                    textAlign: "center",
                                    padding: "4px 6px",
                                    borderRadius: 6,
                                    border: "1px solid var(--sa-card-border)",
                                    background: done === 3 ? "rgba(34,197,94,0.12)" : "var(--sa-pill-bg)",
                                    color: done === 3 ? "#15803d" : "var(--sa-text)",
                                    fontSize: 10.5,
                                    fontWeight: 700,
                                    textTransform: "capitalize",
                                    textDecoration: "none",
                                  }}
                                >
                                  {t}{done === 3 ? " ✓" : ""}
                                </Link>
                              );
                            })}
                          </div>
                        )}

                        <div style={{ display: "flex", gap: 6, paddingTop: 2 }}>
                          <Link
                            to={`/medanat/play/${unit.id}/type?tier=easy`}
                            className="sa-cta-btn"
                            style={{ flex: 1, justifyContent: "center", padding: "7px 10px", fontSize: 11.5, marginTop: 0, textDecoration: "none" }}
                          >
                            Play
                          </Link>
                          <Link
                            to={`/medanat/play/${unit.id}/find?tier=easy`}
                            className="sa-chip"
                            style={{ padding: "7px 10px", fontSize: 11.5, fontWeight: 600, textDecoration: "none" }}
                          >
                            Find
                          </Link>
                          <Link
                            to={`/medanat/explore/${unit.id}`}
                            className="sa-chip"
                            style={{ padding: "7px 10px", fontSize: 11.5, fontWeight: 600, textDecoration: "none" }}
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
    </main>
  );
}
