import { useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { ArrowRight, Bone, Brain, Camera, CircleDot, Droplets, Eye, Play, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import SEOHead from "@/components/SEOHead";
import MedAnatAppShell from "./MedAnatAppShell";
import AnatomyViewer, { AnatomySystem } from "./AnatomyViewer";
import { SKULL_CAMERA_PRESETS, SKULL_MODULES, SkullDifficulty, skullPartCount } from "./skullRegion";

const icons = {
  bones: Bone,
  muscles: Sparkles,
  nerves: Brain,
  arteries: CircleDot,
  veins: Droplets,
  organs: Eye,
};

const difficultyMeta: Record<SkullDifficulty, { label: string; note: string }> = {
  easy: { label: "Easy", note: "Build the regional map" },
  medium: { label: "Medium", note: "Deep structures and relationships" },
  hard: { label: "Hard", note: "Clinical-detail anatomy" },
};

export default function MedAnatSkullRegionPage() {
  const [activeModuleId, setActiveModuleId] = useState("bones");
  const [difficulty, setDifficulty] = useState<SkullDifficulty>("easy");
  const activeModule = SKULL_MODULES.find((module) => module.id === activeModuleId) ?? SKULL_MODULES[0];
  const activeLevel = activeModule.levels.find((level) => level.difficulty === difficulty) ?? activeModule.levels[0];
  const cameras = useMemo(
    () => SKULL_CAMERA_PRESETS.filter((preset) => activeLevel.cameraPresetIds.includes(preset.id)),
    [activeLevel],
  );
  const focusNames = useMemo(() => activeLevel.groups.flatMap((group) => group.parts), [activeLevel]);
  const viewerSystem: AnatomySystem = activeModule.id === "bones" ? "skeleton" : activeModule.id === "muscles" ? "muscular" : activeModule.id === "nerves" || activeModule.id === "organs" ? "nervous" : "cardiovascular";
  const [selectedStructure, setSelectedStructure] = useState("");

  return (
    <MedAnatAppShell>
      <SEOHead
        title="Skull Regional Anatomy in 3D — MedAnat"
        description="Learn skull bones, head muscles, cranial nerves, arteries, veins and special-sense organs in an interactive 3D anatomy atlas with easy, medium and hard levels."
        canonical="/medanat/region/skull"
        isInternational
        skipDefaultKeywords
        keywords="skull anatomy 3D, skull bones, head muscles, cranial nerves, skull arteries, skull veins, brain eye ear nose anatomy, MedAnat"
        structuredData={[
          {
            "@context": "https://schema.org",
            "@type": "LearningResource",
            name: "Skull Regional Anatomy in 3D",
            description: "Progressive 3D study of skull bones, muscles, nerves, vessels and organs.",
            url: "https://examessentials.in/medanat/region/skull",
            learningResourceType: "Interactive anatomy atlas",
            educationalUse: "Study",
            inLanguage: "en",
            isAccessibleForFree: true,
            publisher: { "@type": "Organization", name: "Exam Essentials", url: "https://examessentials.in/" },
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: "https://examessentials.in/" },
              { "@type": "ListItem", position: 2, name: "MedAnat", item: "https://examessentials.in/medanat" },
              { "@type": "ListItem", position: 3, name: "Skull Regional Anatomy", item: "https://examessentials.in/medanat/region/skull" },
            ],
          },
        ]}
      />
      <main className="ma-region-page">
        <header className="ma-region-hero ma-region-hero-skull">
          <div>
            <p className="ma-region-kicker">REGIONAL ANATOMY · HEAD</p>
            <h1>Skull &amp; head</h1>
            <p>One region. Every system. Learn the visible framework first, then reveal deeper structures in the order clinicians use them.</p>
            <div className="ma-region-summary">
              <span><strong>6</strong> systems</span>
              <span><strong>18</strong> progressive levels</span>
              <span><strong>8</strong> camera presets</span>
            </div>
          </div>
          <div className="ma-region-hero-orbit" aria-hidden="true">
            <span className="ma-skull-glyph">◉</span>
            <i /><i /><i />
          </div>
        </header>

        <section className="ma-region-module-tabs" aria-label="Skull anatomy systems">
          {SKULL_MODULES.map((module) => {
            const Icon = icons[module.id];
            return (
              <button
                key={module.id}
                className={activeModule.id === module.id ? "active" : ""}
                style={{ "--module-color": module.color } as React.CSSProperties}
                onClick={() => setActiveModuleId(module.id)}
              >
                <span><Icon /></span>
                <strong>{module.shortTitle}</strong>
                <small>{skullPartCount(module)} targets</small>
              </button>
            );
          })}
        </section>

        <section className="ma-skull-model-stage">
          <div className="ma-skull-model-copy">
            <small>LIVE REGIONAL MODEL</small>
            <h2>{activeLevel.title}</h2>
            <p>Only the current learning targets use full anatomical colour. All other Skull structures remain as transparent spatial context.</p>
            <div><span style={{ background: activeModule.color }} /> {focusNames.length} named targets · {cameras[0]?.label ?? "Anterior"} opening view</div>
            {selectedStructure && <strong>Selected: {selectedStructure}</strong>}
          </div>
          <div className="ma-skull-model-viewer">
            <AnatomyViewer
              key={`${activeModule.id}-${difficulty}`}
              system={viewerSystem}
              modelUrl={activeModule.modelUrl}
              ghostSkeletonUrl={activeModule.id === "bones" ? undefined : activeModule.contextModelUrl}
              focusNames={focusNames}
              contextOpacity={0.12}
              cameraPosition={cameras[0]?.position ?? [0, 0.2, 7.5]}
              showVenousCompanion={false}
              colored
              showLayers
              onSelect={setSelectedStructure}
            />
          </div>
        </section>

        <div className="ma-region-workspace">
          <section className="ma-region-learning-card" style={{ "--module-color": activeModule.color } as CSSProperties}>
            <div className="ma-region-module-heading">
              <div>
                <p>{activeModule.shortTitle.toUpperCase()}</p>
                <h2>{activeModule.title}</h2>
                <span>{activeModule.description}</span>
              </div>
              <em>{skullPartCount(activeModule)} learning targets</em>
            </div>

            <div className="ma-region-difficulty-tabs">
              {(["easy", "medium", "hard"] as SkullDifficulty[]).map((level) => (
                <button key={level} className={difficulty === level ? "active" : ""} onClick={() => setDifficulty(level)}>
                  <strong>{difficultyMeta[level].label}</strong>
                  <span>{difficultyMeta[level].note}</span>
                </button>
              ))}
            </div>

            <article className="ma-region-level-detail">
              <div className="ma-region-level-title">
                <span>{difficulty === "easy" ? "01" : difficulty === "medium" ? "02" : "03"}</span>
                <div>
                  <small>{difficultyMeta[difficulty].label} · {skullPartCount(activeModule, difficulty)} targets</small>
                  <h3>{activeLevel.title}</h3>
                  <p>{activeLevel.objective}</p>
                </div>
              </div>

              <div className="ma-region-groups">
                {activeLevel.groups.map((group) => (
                  <div key={group.title}>
                    <h4>{group.title}<span>{group.parts.length}</span></h4>
                    <ul>{group.parts.map((part) => <li key={part}>{part}</li>)}</ul>
                  </div>
                ))}
              </div>

              <div className="ma-region-level-actions">
                <Link to={`${activeModule.explorePath}${activeModule.explorePath.includes("?") ? "&" : "?"}tier=${difficulty}`}>
                  Explore in 3D <ArrowRight />
                </Link>
                {activeModule.id === "bones" ? (
                  <Link className="secondary" to={`/medanat/play/skull/recall?tier=${difficulty}`}>Start recall</Link>
                ) : (
                  <Link
                    className="secondary"
                    to={`${activeModule.explorePath}${activeModule.explorePath.includes("?") ? "&" : "?"}tier=${difficulty}&mode=practice`}
                  >
                    <Play /> Practice mode
                  </Link>
                )}
              </div>
            </article>
          </section>

          <aside className="ma-region-camera-card">
            <p><Camera /> CAMERA PLAN</p>
            <h2>Views for this level</h2>
            <span>The model should open at the most useful teaching angle, not an arbitrary front view.</span>
            <div>
              {cameras.map((camera, index) => (
                <article key={camera.id}>
                  <b>{String(index + 1).padStart(2, "0")}</b>
                  <div><strong>{camera.label}</strong><small>{camera.note}</small></div>
                </article>
              ))}
            </div>
            <footer>
              <span className="ma-context-dot" />
              Non-target structures stay visible at 10–18% opacity and cannot be selected as answers.
            </footer>
          </aside>
        </div>
      </main>
    </MedAnatAppShell>
  );
}
