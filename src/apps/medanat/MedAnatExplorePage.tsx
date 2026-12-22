import { useMedAnatTheme } from "./useMedAnatTheme";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Flame, ListTree, Moon, Sun, X } from "lucide-react";
import SEOHead from "@/components/SEOHead";
import CarouselQuizViewer, { getAngleLabel } from "./CarouselQuizViewer";
import { ANATOMY_UNITS, DifficultyTier, getAllowedUnitTargets, getAnatomyUnit, getUnitQuestions, QuizQuestion } from "./medanatCurriculum";
import { findTargetForMesh } from "./medanatMeshMap";
import "./fonts";
import "./medanat.css";

const REGION_LAYER_GROUPS: { label: string; layers: { id: string; label: string }[] }[] = [
  {
    label: "Head & Skull layers",
    layers: [
      { id: "skull", label: "Bones" },
      { id: "skull-muscles", label: "Face Muscles" },
      { id: "neck-pharynx-muscles", label: "Neck & Pharynx" },
      { id: "skull-nerves", label: "Nerves" },
      { id: "skull-arteries", label: "Arteries" },
      { id: "skull-veins", label: "Veins" },
      { id: "skull-organs", label: "Brain" },
      { id: "skull-eyes", label: "Eyes" },
      { id: "skull-ear", label: "Ear" },
      { id: "skull-nose", label: "Nose" },
      { id: "skull-tongue", label: "Tongue" },
      { id: "oral-salivary-pharynx", label: "Oral & Salivary" },
      { id: "larynx-vocal", label: "Larynx" },
      { id: "lymphatic-head-neck", label: "Lymphatics" },
    ],
  },
  {
    label: "Spine & Thorax layers",
    layers: [
      { id: "vertebral-column", label: "Bones" },
      { id: "spine-back-muscles", label: "Back Muscles" },
      { id: "thorax-muscles", label: "Thorax & Diaphragm" },
      { id: "thorax-nerves", label: "Nerves" },
      { id: "spinal-cord", label: "Spinal Cord" },
      { id: "thorax-arteries", label: "Arteries" },
      { id: "thorax-veins", label: "Veins & Heart" },
      { id: "heart-valves-chambers", label: "Heart Valves" },
      { id: "respiratory", label: "Lungs" },
      { id: "thorax-pleura", label: "Pleura" },
    ],
  },
  {
    label: "Upper Limb layers",
    layers: [
      { id: "upper-limb-bones", label: "Bones" },
      { id: "joints-upper-limb", label: "Joints & Ligaments" },
      { id: "upper-limb-muscles", label: "Muscles" },
      { id: "upper-limb-nerves", label: "Nerves" },
      { id: "upper-limb-arteries", label: "Arteries" },
      { id: "upper-limb-veins", label: "Veins" },
    ],
  },
  {
    label: "Pelvis & Abdomen layers",
    layers: [
      { id: "pelvis", label: "Pelvis Bones" },
      { id: "pelvis-muscles", label: "Pelvic Floor" },
      { id: "abdomen-pelvis-nerves", label: "Nerves" },
      { id: "abdomen-pelvis-arteries", label: "Arteries" },
      { id: "abdomen-pelvis-veins", label: "Veins" },
      { id: "hepatic-portal-veins", label: "Portal System" },
      { id: "digestive", label: "GI Tract" },
      { id: "abdomen-peritoneum", label: "Peritoneum" },
      { id: "abdomen-liver-pancreas", label: "Liver & Pancreas" },
      { id: "urogenital-organs", label: "Urogenital" },
      { id: "renal-calyces-ureters", label: "Renal Calyces" },
      { id: "endocrine-glands", label: "Endocrine" },
      { id: "lymphatic-spleen", label: "Lymphatics" },
    ],
  },
  {
    label: "Lower Limb layers",
    layers: [
      { id: "lower-limb-bones", label: "Bones" },
      { id: "joints-lower-limb", label: "Joints & Ligaments" },
      { id: "lower-limb-muscles", label: "Muscles" },
      { id: "lower-limb-nerves", label: "Nerves" },
      { id: "lower-limb-arteries", label: "Arteries" },
      { id: "lower-limb-veins", label: "Veins" },
    ],
  },
  {
    label: "Whole Body Connective & Skin",
    layers: [
      { id: "cartilages-discs", label: "Cartilages & Discs" },
      { id: "joints-upper-limb", label: "Upper Ligaments" },
      { id: "joints-lower-limb", label: "Lower Ligaments" },
      { id: "skin-integumentary", label: "Skin Surface" },
      { id: "muscular", label: "All Muscles" },
    ],
  },
];

export default function MedAnatExplorePage() {
  const { unitId = "skull" } = useParams();
  const navigate = useNavigate();

  // Map legacy topic slugs gracefully to real units
  const resolvedId =
    unitId === "head-muscles"
      ? "skull-muscles"
      : unitId === "cranial-nerves"
        ? "skull-nerves"
        : unitId === "cardio-head-neck"
          ? "skull-arteries"
          : unitId === "brain"
            ? "skull-organs"
            : unitId === "eyes"
              ? "skull-eyes"
              : unitId === "ear"
                ? "skull-ear"
                : unitId === "nose"
                  ? "skull-nose"
                  : unitId === "tongue"
                    ? "skull-tongue"
                    : unitId === "skeleton"
                      ? "skull"
                      : unitId;

  const unit = getAnatomyUnit(resolvedId);
  const { theme, toggleTheme } = useMedAnatTheme();
  const [viewFlip, setViewFlip] = useState(0);

  const groupedTiers = useMemo(() => {
    const groups: { tier: DifficultyTier; title: string; items: QuizQuestion[] }[] = [];
    if (unit.tiers) {
      (["easy", "medium", "hard"] as DifficultyTier[]).forEach((t, idx) => {
        const pack = unit.tiers?.[t];
        if (pack?.questions.length) {
          groups.push({ tier: t, title: `LEVEL ${idx + 1} · ${pack.label.toUpperCase()} (${pack.questions.length})`, items: pack.questions });
        }
      });
    } else {
      groups.push({ tier: "easy", title: `CORE (${unit.questions.length})`, items: unit.questions });
    }
    return groups;
  }, [unit]);

  const flatItems = useMemo(() => groupedTiers.flatMap((g) => g.items.map((item) => ({ ...item, tier: g.tier }))), [groupedTiers]);
  const allowedTargets = useMemo(() => getAllowedUnitTargets(unit), [unit]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    setSelectedIndex(0);
    setViewFlip(0);
    setDrawerOpen(false);
  }, [unit.id]);

  const currentItem = flatItems[selectedIndex] ?? flatItems[0];
  const activeRegionGroup = REGION_LAYER_GROUPS.find((g) => g.layers.some((l) => l.id === unit.id));

  const handlePickMesh = (meshName: string) => {
    const matchedTarget = findTargetForMesh(meshName, unit.id, flatItems.map((item) => item.target));
    if (!matchedTarget) return;
    const foundIdx = flatItems.findIndex((item) => item.target === matchedTarget);
    if (foundIdx >= 0) setSelectedIndex(foundIdx);
  };

  return (
    <main className={`sa-page ${theme === "dark" ? "dark" : ""}`}>
      <h1 className="sr-only">{unit.title} — 3D Anatomy Explorer</h1>
      <SEOHead
        title={`${unit.title} — 3D Anatomy Explorer | MedAnat`}
        description={`Explore ${unit.title} interactively in 3D. ${unit.tiers?.easy?.subtitle || unit.levelLabel || "Inspect labeled anatomical structures, layers, and clinical notes."}`}
        canonical={`${location.pathname === '/medanat/region/skull' ? location.pathname : '/medanat/explore/' + unit.id}`}
        isInternational
        skipDefaultKeywords
        keywords={`${unit.title}, ${unit.system} anatomy, 3D anatomy explorer, interactive human anatomy, MedAnat`}
        structuredData={[
          {
            "@context": "https://schema.org",
            "@type": "LearningResource",
            name: `${unit.title} — 3D Anatomy Explorer`,
            description: unit.tiers?.easy?.subtitle || unit.levelLabel || `Interactive 3D anatomy explorer for ${unit.title}.`,
            url: `https://examessentials.in${location.pathname === '/medanat/region/skull' ? location.pathname : '/medanat/explore/' + unit.id}`,
            educationalUse: "Interactive 3D anatomy study",
            learningResourceType: "3D Model",
            inLanguage: "en",
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: "https://examessentials.in/" },
              { "@type": "ListItem", position: 2, name: "MedAnat", item: "https://examessentials.in/medanat" },
              { "@type": "ListItem", position: 3, name: "3D Atlas", item: "https://examessentials.in/medanat/app" },
              { "@type": "ListItem", position: 4, name: unit.title, item: `https://examessentials.in${location.pathname === '/medanat/region/skull' ? location.pathname : '/medanat/explore/' + unit.id}` },
            ],
          },
        ]}
      />

      <header className="sa-topbar">
        <div className="sa-topbar-left">
          <nav className="sa-seg-nav" aria-label="Mode">
            <Link to="/medanat/app">Body</Link>
            <Link to={`/medanat/play/${unit.id}/type?tier=${currentItem.tier}`}>Play</Link>
            <Link className="active" to={`/medanat/explore/${unit.id}`}>Explore</Link>
          </nav>

          <select
            aria-label="Choose region"
            value={unit.id}
            onChange={(e) => navigate(`/medanat/explore/${e.target.value}`)}
            className="sa-region-select"
          >
            {ANATOMY_UNITS.map((u) => (
              <option key={u.id} value={u.id}>{u.title}</option>
            ))}
          </select>

          <button
            type="button"
            className="sa-top-btn sa-parts-toggle"
            onClick={() => setDrawerOpen((o) => !o)}
            aria-expanded={drawerOpen}
          >
            {drawerOpen ? <X className="w-3.5 h-3.5" /> : <ListTree className="w-3.5 h-3.5" />}
            Parts ({flatItems.length})
          </button>

          <Link className="sa-top-btn" to={`/medanat/play/${unit.id}/type?tier=${currentItem.tier}`}>
            <Flame className="w-3.5 h-3.5 text-amber-500" /> Daily
          </Link>
        </div>

        <div className="sa-topbar-right">
          <button
            className="sa-top-btn"
            onClick={toggleTheme}
            aria-label="Toggle studio theme"
            title={theme === "dark" ? "Switch to light museum theme" : "Switch to dark studio theme"}
          >
            {theme === "dark" ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          </button>
        </div>
      </header>

      {activeRegionGroup && (
        <div className="sa-layer-bar" role="navigation" aria-label={activeRegionGroup.label}>
          <nav className="sa-seg-nav">
            {activeRegionGroup.layers.map((layer) => (
              <Link key={layer.id} to={`/medanat/explore/${layer.id}`} className={unit.id === layer.id ? "active" : ""}>
                {layer.label}
              </Link>
            ))}
          </nav>
        </div>
      )}

      <div className="sa-view-caption">
        {unit.title} · {getAngleLabel(currentItem.target, viewFlip % 2 === 1 ? 3 : 1)}
      </div>

      {/* Full-Screen 3D Viewer */}
      <div className="sa-canvas-fullscreen">
        <CarouselQuizViewer
          modelUrl={unit.modelUrl}
          ghostSkeletonUrl={unit.ghostSkeletonUrl}
          unitId={unit.id}
          allowedTargets={allowedTargets}
          layout="explore"
          theme={theme}
          xrayMode="highlight"
          target={currentItem.target}
          viewFlip={viewFlip}
          onPickMesh={handlePickMesh}
        />
      </div>

      {/* Left SpeedAnatomy Hierarchy Tree (collapsible drawer on mobile) */}
      <aside className={`sa-explore-aside ${drawerOpen ? "open" : ""}`} aria-label="Structures list">
        {groupedTiers.map((grp) => (
          <div key={grp.title}>
            <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.08em", color: "var(--sa-muted)", marginBottom: 6 }}>
              {grp.title}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              {grp.items.map((item) => {
                const idx = flatItems.findIndex((f) => f.target === item.target && f.tier === grp.tier);
                const active = idx === selectedIndex;
                return (
                  <button
                    key={`${grp.tier}-${item.target}`}
                    onClick={() => {
                      setSelectedIndex(idx);
                      setDrawerOpen(false);
                    }}
                    style={{
                      textAlign: "left",
                      border: 0,
                      borderRadius: 6,
                      padding: "5px 8px",
                      fontSize: 12,
                      fontWeight: active ? 700 : 500,
                      background: active ? "var(--sa-pill-active)" : "transparent",
                      color: active ? "var(--sa-text)" : "var(--sa-muted)",
                      cursor: "pointer",
                      textTransform: "lowercase",
                    }}
                  >
                    {item.answer}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </aside>

      {/* Bottom-Center Inspector & Controls */}
      <section className="sa-word-console sa-explore-console">
        <div className="sa-round-label">
          {unit.title} · {selectedIndex + 1} / {flatItems.length} · {currentItem.tier}
        </div>
        <div className="sa-word-display" style={{ fontSize: "clamp(28px, 3.6vw, 42px)" }}>
          <span className="typed">{currentItem.answer}</span>
        </div>
        <div className="sa-word-clue" style={{ marginBottom: 8 }}>{currentItem.clue}</div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center" }}>
          <button
            className="sa-key wide"
            onClick={() => setSelectedIndex((i) => (i - 1 + flatItems.length) % flatItems.length)}
          >
            ‹ Prev
          </button>
          <button
            className="sa-key wide"
            onClick={() => setSelectedIndex((i) => (i + 1) % flatItems.length)}
          >
            Next ›
          </button>
          <button
            className="sa-key wide"
            style={{ minWidth: 96 }}
            onClick={() => setViewFlip((f) => f + 1)}
          >
            {viewFlip % 2 === 1 ? "Front view" : "Other side"}
          </button>
          <Link
            to={`/medanat/play/${unit.id}/type?tier=${currentItem.tier}`}
            className="sa-cta-btn"
            style={{ marginTop: 0, padding: "8px 16px", textDecoration: "none" }}
          >
            Practice {currentItem.tier} ({getUnitQuestions(unit, currentItem.tier).length}) →
          </Link>
        </div>
      </section>
    </main>
  );
}
