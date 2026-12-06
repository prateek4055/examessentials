import { useEffect, useMemo, useState } from "react";
import {
  ChevronLeft,
  EyeOff,
  Focus,
  Layers3,
  MapPin,
  Palette,
  PanelLeft,
  RefreshCcw,
  Scan,
  Search,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import SEOHead from "@/components/SEOHead";
import AnatomyViewer, { AnatomySystem, SkeletonRegion } from "./AnatomyViewer";
import MedAnatAppShell from "./MedAnatAppShell";
import { DifficultyTier, getAnatomyUnit } from "./medanatCurriculum";

type Topic = {
  title: string;
  system: AnatomySystem;
  region?: SkeletonRegion;
  modelUrl?: string;
  venousUrl?: string;
  ghostSkeletonUrl?: string;
  quizId?: string;
  color: string;
  groups: Record<string, string[]>;
};

const SKEL = {
  full: "/models/medanat/regions/skeletal/full.glb",
  head: "/models/medanat/regions/skeletal/head-neck.glb",
  spine: "/models/medanat/regions/skeletal/spine-thorax.glb",
  upper: "/models/medanat/regions/skeletal/upper-limbs.glb",
  pelvis: "/models/medanat/regions/skeletal/pelvis.glb",
  lower: "/models/medanat/regions/skeletal/lower-limbs.glb",
};

const TOPICS: Record<string, Topic> = {
  skeleton: {
    title: "Full skeleton",
    system: "skeleton",
    region: "full",
    color: "#f7a21a",
    groups: { Regions: ["Skull", "Vertebral column", "Thoracic cage", "Upper limb bones", "Pelvis", "Lower limb bones"] },
  },
  skull: {
    title: "Skull",
    system: "skeleton",
    region: "head-neck",
    quizId: "skull",
    color: "#f7a21a",
    groups: {
      "Cranial bones": ["Parietal bone", "Temporal bone", "Frontal bone", "Occipital bone", "Sphenoid bone", "Ethmoid bone"],
      "Facial bones": ["Maxilla", "Palatine bone", "Zygomatic bone", "Nasal bone", "Lacrimal bone", "Vomer", "Mandible"],
    },
  },
  "vertebral-column": {
    title: "Vertebral column",
    system: "skeleton",
    region: "spine-thorax",
    quizId: "vertebral-column",
    color: "#f7a21a",
    groups: { Regions: ["Atlas", "Axis", "Cervical vertebrae", "Thoracic vertebrae", "Lumbar vertebrae", "Sternum", "First rib"] },
  },
  "upper-limb-bones": {
    title: "Upper limb bones",
    system: "skeleton",
    region: "upper-limbs",
    quizId: "upper-limb-bones",
    color: "#f7a21a",
    groups: { Regions: ["Clavicle", "Scapula", "Humerus", "Radius", "Ulna", "Carpals", "Metacarpals", "Phalanges"] },
  },
  pelvis: {
    title: "Pelvis",
    system: "skeleton",
    region: "pelvis",
    quizId: "pelvis",
    color: "#f7a21a",
    groups: { Regions: ["Ilium", "Ischium", "Pubis", "Sacrum", "Coccyx", "Acetabulum"] },
  },
  "lower-limb-bones": {
    title: "Lower limb bones",
    system: "skeleton",
    region: "lower-limbs",
    quizId: "lower-limb-bones",
    color: "#f7a21a",
    groups: { Regions: ["Femur", "Patella", "Tibia", "Fibula", "Calcaneus", "Talus", "Metatarsals"] },
  },

  // Muscular + Regional Splits
  muscular: {
    title: "Muscular (Full)",
    system: "muscular",
    ghostSkeletonUrl: SKEL.full,
    quizId: "muscular",
    color: "#df3a22",
    groups: { Major: ["Deltoid", "Pectoralis major", "Biceps brachii", "Rectus abdominis", "Rectus femoris", "Gastrocnemius"] },
  },
  "muscular-head-neck": {
    title: "Head & neck muscles",
    system: "muscular",
    modelUrl: "/models/medanat/regions/muscular/head-and-neck.glb",
    ghostSkeletonUrl: SKEL.head,
    quizId: "muscular",
    color: "#df3a22",
    groups: { Muscles: ["Temporalis", "Masseter", "Sternocleidomastoid", "Orbicularis oculi", "Orbicularis oris", "Platysma"] },
  },
  "muscular-upper-limb": {
    title: "Upper limb muscles",
    system: "muscular",
    modelUrl: "/models/medanat/regions/muscular/upper-limb.glb",
    ghostSkeletonUrl: SKEL.upper,
    quizId: "muscular",
    color: "#df3a22",
    groups: { Muscles: ["Deltoid", "Biceps brachii", "Triceps brachii", "Brachioradialis", "Flexor carpi radialis", "Supraspinatus"] },
  },
  "muscular-back-spine": {
    title: "Back & spine muscles",
    system: "muscular",
    modelUrl: "/models/medanat/regions/muscular/back-and-spine.glb",
    ghostSkeletonUrl: SKEL.spine,
    quizId: "muscular",
    color: "#df3a22",
    groups: { Muscles: ["Trapezius", "Latissimus dorsi", "Rhomboid major", "Erector spinae", "Levator scapulae"] },
  },
  "muscular-thorax-abdomen": {
    title: "Thorax & abdomen muscles",
    system: "muscular",
    modelUrl: "/models/medanat/regions/muscular/thorax-and-abdomen.glb",
    ghostSkeletonUrl: SKEL.spine,
    quizId: "muscular",
    color: "#df3a22",
    groups: { Muscles: ["Pectoralis major", "Pectoralis minor", "Serratus anterior", "Rectus abdominis", "External oblique"] },
  },
  "muscular-pelvic-floor": {
    title: "Pelvic floor muscles",
    system: "muscular",
    modelUrl: "/models/medanat/regions/muscular/pelvic-floor.glb",
    ghostSkeletonUrl: SKEL.pelvis,
    quizId: "muscular",
    color: "#df3a22",
    groups: { Muscles: ["Levator ani", "Coccygeus", "Piriformis", "Obturator internus"] },
  },
  "muscular-lower-limb": {
    title: "Lower limb muscles",
    system: "muscular",
    modelUrl: "/models/medanat/regions/muscular/lower-limb.glb",
    ghostSkeletonUrl: SKEL.lower,
    quizId: "muscular",
    color: "#df3a22",
    groups: { Muscles: ["Gluteus maximus", "Rectus femoris", "Sartorius", "Biceps femoris", "Gastrocnemius", "Tibialis anterior"] },
  },

  // Nervous + Regional Splits
  nervous: {
    title: "Nervous (Full)",
    system: "nervous",
    ghostSkeletonUrl: SKEL.full,
    color: "#7247f5",
    groups: { Divisions: ["Brain", "Spinal cord", "Brachial plexus", "Median nerve", "Sciatic nerve"] },
  },
  "nervous-cns": {
    title: "Central nervous system",
    system: "nervous",
    modelUrl: "/models/medanat/regions/nervous/central-nervous-system.glb",
    ghostSkeletonUrl: SKEL.head,
    color: "#7247f5",
    groups: { Structures: ["Cerebrum", "Cerebellum", "Brainstem", "Spinal cord"] },
  },
  "nervous-cranial": {
    title: "Cranial & cervical nerves",
    system: "nervous",
    modelUrl: "/models/medanat/regions/nervous/cranial-and-cervical.glb",
    ghostSkeletonUrl: SKEL.head,
    color: "#7247f5",
    groups: { Nerves: ["Trigeminal nerve", "Facial nerve", "Vagus nerve", "Phrenic nerve"] },
  },
  "nervous-thorax": {
    title: "Thorax & autonomic",
    system: "nervous",
    modelUrl: "/models/medanat/regions/nervous/thorax-and-autonomic.glb",
    ghostSkeletonUrl: SKEL.spine,
    color: "#7247f5",
    groups: { Nerves: ["Sympathetic trunk", "Vagus nerve", "Intercostal nerves"] },
  },
  "nervous-abdomen-pelvis": {
    title: "Abdomen & pelvis nerves",
    system: "nervous",
    modelUrl: "/models/medanat/regions/nervous/abdomen-and-pelvis.glb",
    ghostSkeletonUrl: SKEL.pelvis,
    color: "#7247f5",
    groups: { Nerves: ["Lumbar plexus", "Sacral plexus", "Pudendal nerve"] },
  },
  "nervous-upper-limb": {
    title: "Upper limb nerves",
    system: "nervous",
    modelUrl: "/models/medanat/regions/nervous/upper-limb.glb",
    ghostSkeletonUrl: SKEL.upper,
    color: "#7247f5",
    groups: { Nerves: ["Brachial plexus", "Median nerve", "Ulnar nerve", "Radial nerve", "Musculocutaneous nerve"] },
  },
  "nervous-lower-limb": {
    title: "Lower limb nerves",
    system: "nervous",
    modelUrl: "/models/medanat/regions/nervous/lower-limb.glb",
    ghostSkeletonUrl: SKEL.lower,
    color: "#7247f5",
    groups: { Nerves: ["Femoral nerve", "Sciatic nerve", "Tibial nerve", "Common fibular nerve"] },
  },

  // Cardiovascular (Arteries + Veins paired) + Regional Splits
  cardiovascular: {
    title: "Cardiovascular (Full)",
    system: "cardiovascular",
    ghostSkeletonUrl: SKEL.full,
    color: "#df2941",
    groups: { Vessels: ["Heart", "Aorta", "Superior vena cava", "Carotid artery", "Femoral artery"] },
  },
  "cardio-head-neck": {
    title: "Head & neck vessels",
    system: "cardiovascular",
    modelUrl: "/models/medanat/regions/arterial/head-and-neck-001.glb",
    venousUrl: "/models/medanat/regions/venous/head-and-neck-002.glb",
    ghostSkeletonUrl: SKEL.head,
    color: "#df2941",
    groups: { Vessels: ["Common carotid artery", "Internal jugular vein", "Subclavian artery"] },
  },
  "cardio-thorax": {
    title: "Thorax & heart",
    system: "cardiovascular",
    modelUrl: "/models/medanat/regions/arterial/thorax-and-heart.glb",
    venousUrl: "/models/medanat/regions/venous/thorax-and-heart-001.glb",
    ghostSkeletonUrl: SKEL.spine,
    color: "#df2941",
    groups: { Vessels: ["Heart", "Aortic arch", "Pulmonary trunk", "Superior vena cava"] },
  },
  "cardio-abdomen-pelvis": {
    title: "Abdomen & pelvis vessels",
    system: "cardiovascular",
    modelUrl: "/models/medanat/regions/arterial/abdomen-and-pelvis.glb",
    venousUrl: "/models/medanat/regions/venous/abdomen-and-pelvis-001.glb",
    ghostSkeletonUrl: SKEL.pelvis,
    color: "#df2941",
    groups: { Vessels: ["Abdominal aorta", "Inferior vena cava", "Common iliac artery", "Renal artery"] },
  },
  "cardio-upper-limb": {
    title: "Upper limb vessels",
    system: "cardiovascular",
    modelUrl: "/models/medanat/regions/arterial/upper-limb.glb",
    venousUrl: "/models/medanat/regions/venous/upper-limb-001.glb",
    ghostSkeletonUrl: SKEL.upper,
    color: "#df2941",
    groups: { Vessels: ["Brachial artery", "Radial artery", "Ulnar artery", "Cephalic vein", "Basilic vein"] },
  },
  "cardio-lower-limb": {
    title: "Lower limb vessels",
    system: "cardiovascular",
    modelUrl: "/models/medanat/regions/arterial/lower-limb.glb",
    venousUrl: "/models/medanat/regions/venous/lower-limb-001.glb",
    ghostSkeletonUrl: SKEL.lower,
    color: "#df2941",
    groups: { Vessels: ["Femoral artery", "Popliteal artery", "Great saphenous vein", "Posterior tibial artery"] },
  },

  respiratory: {
    title: "Respiratory",
    system: "respiratory",
    quizId: "respiratory",
    color: "#3199df",
    groups: {
      "Upper airway": ["Nasal cavity", "Pharynx", "Larynx"],
      "Lower airway": ["Trachea", "Superior lobe of right lung", "Superior lobe of left lung", "Left main bronchus"],
    },
  },
  digestive: {
    title: "Digestive",
    system: "digestive",
    quizId: "digestive",
    color: "#f17d27",
    groups: { Organs: ["Esophagus", "Stomach", "Small intestine", "Large intestine", "Liver", "Gallbladder", "Pancreas"] },
  },
  urinary: {
    title: "Urinary",
    system: "urogenital",
    color: "#ef8a35",
    groups: { Organs: ["Kidney", "Ureter", "Urinary bladder", "Urethra"] },
  },
  endocrine: {
    title: "Endocrine",
    system: "endocrine",
    color: "#10aaa4",
    groups: { Glands: ["Pituitary gland", "Pineal gland", "Thyroid gland", "Adrenal gland", "Pancreas"] },
  },
  lymphatic: {
    title: "Lymphatic and immune",
    system: "lymphatic",
    ghostSkeletonUrl: SKEL.full,
    color: "#15aaa4",
    groups: { Structures: ["Tonsils", "Thymus", "Spleen", "Lymph nodes", "Lymphatic vessels"] },
  },
};

export default function MedAnatSystemExplorePage() {
  const { topic = "skeleton" } = useParams();
  const current = TOPICS[topic] ?? TOPICS.skeleton;
  const parts = useMemo(() => Object.values(current.groups).flat(), [current]);
  const quizUnit = current.quizId || "skull";
  const unitData = getAnatomyUnit(quizUnit);

  const [selected, setSelected] = useState(current.title);
  const [tier, setTier] = useState<DifficultyTier>("easy");
  const [explode, setExplode] = useState(false);
  const [colored, setColored] = useState(true);
  const [showLayers, setShowLayers] = useState(true);
  const [hiddenNames, setHiddenNames] = useState<string[]>([]);
  const [isolatedName, setIsolatedName] = useState<string | null>(null);
  const [resetKey, setResetKey] = useState(0);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    setSelected(current.title);
    setExplode(false);
    setColored(true);
    setShowLayers(true);
    setHiddenNames([]);
    setIsolatedName(null);
    setFilter("");
    setResetKey((k) => k + 1);
  }, [topic, current.title]);

  const handleReset = () => {
    setSelected(current.title);
    setExplode(false);
    setColored(true);
    setShowLayers(true);
    setHiddenNames([]);
    setIsolatedName(null);
    setResetKey((k) => k + 1);
  };

  return (
    <MedAnatAppShell>
      <SEOHead title={`${current.title} in 3D — MedAnat`} description={`Explore ${current.title.toLowerCase()} in an interactive 3D anatomy atlas.`} canonical={`/medanat/explore/${topic}`} noIndex />
      <main className="ma-explore-page">
        <section className="ma-explore-viewer">
          <div className="ma-explore-grid-bg" aria-hidden="true" />

          <div className="ma-explore-crumb">
            <button className="ma-crumb-btn" aria-label="Toggle sidebar" onClick={() => window.dispatchEvent(new Event("medanat:sidebar"))}>
              <PanelLeft className="w-3.5 h-3.5" />
            </button>
            <Link className="ma-crumb-btn" to="/medanat/app" aria-label="Back to dashboard">
              <ChevronLeft className="w-3.5 h-3.5" />
            </Link>
            <div className="ma-crumb-pill">
              <strong>{current.title}</strong>
            </div>
          </div>

          <AnatomyViewer
            system={current.system}
            region={current.region}
            modelUrl={current.modelUrl}
            venousUrl={current.venousUrl}
            ghostSkeletonUrl={current.ghostSkeletonUrl}
            selectedName={selected === current.title ? "" : selected}
            explode={explode}
            colored={colored}
            showLayers={showLayers}
            hiddenNames={hiddenNames}
            isolatedName={isolatedName}
            resetKey={resetKey}
            onSelect={(name) => setSelected(name || current.title)}
          />

          <div className="ma-explore-tools">
            <button onClick={handleReset} title="Reset view">
              <RefreshCcw /><span>Reset</span>
            </button>
            <button className={explode ? "active" : ""} onClick={() => setExplode((v) => !v)} title="Pull apart">
              <Scan /><span>Pull apart</span>
            </button>
            <hr />
            <button
              onClick={() => {
                if (selected !== current.title) {
                  setHiddenNames((prev) => [...prev, selected]);
                  setSelected(current.title);
                }
              }}
              disabled={selected === current.title}
              title="Hide selected"
            >
              <EyeOff /><span>Hide</span>
            </button>
            <button
              className={isolatedName ? "active" : ""}
              onClick={() => setIsolatedName((iso) => (iso ? null : selected !== current.title ? selected : null))}
              title="Isolate selected"
            >
              <Focus /><span>Isolate</span>
            </button>
            <hr />
            <button className={colored ? "active" : ""} onClick={() => setColored((v) => !v)} title="Toggle colours">
              <Palette /><span>Colour</span>
            </button>
            <button className={showLayers ? "active" : ""} onClick={() => setShowLayers((v) => !v)} title="Toggle ghost skeleton & body shell">
              <Layers3 /><span>Layers</span>
            </button>
            <button
              onClick={() => {
                const idx = parts.findIndex((p) => p.toLowerCase() === selected.toLowerCase());
                setSelected(parts[(idx + 1) % parts.length]);
              }}
              title="Next landmark"
            >
              <MapPin /><span>Landmarks</span>
            </button>
          </div>

          <div className="ma-selected-part">
            <strong>{selected}</strong>
            <span>Click a structure to focus &amp; inspect</span>
          </div>
          <small className="ma-viewer-help">Drag to rotate · Shift+drag / right-drag to pan · Scroll / pinch to zoom</small>
        </section>

        <aside className="ma-explore-panel" style={{ "--system-color": current.color } as React.CSSProperties}>
          <p className="ma-system-label"><i style={{ background: current.color }} /> Body system <span>Free</span></p>
          <h1>{current.title}</h1>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 12, color: "var(--ma-muted)" }}>
            <span>{parts.length} core parts</span>
            {unitData.tiers && (
              <div style={{ display: "inline-flex", gap: 3, padding: 2, borderRadius: 999, border: "1px solid var(--ma-border)", background: "var(--ma-bg)" }}>
                {(["easy", "medium", "hard"] as DifficultyTier[]).map((t) => (
                  <button
                    key={t}
                    onClick={() => setTier(t)}
                    style={{
                      border: 0,
                      borderRadius: 999,
                      padding: "2px 8px",
                      fontSize: 11,
                      fontWeight: 700,
                      textTransform: "capitalize",
                      cursor: "pointer",
                      background: tier === t ? "#0f172a" : "transparent",
                      color: tier === t ? "#ffffff" : "var(--ma-muted)",
                    }}
                  >
                    {t}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="ma-learning-modes">
            <Link to={`/medanat/play/${quizUnit}/type?tier=${tier}`}><b>⚡</b><strong>Type it</strong><span>Learn spelling &amp; speed</span></Link>
            <Link to={`/medanat/play/${quizUnit}/find?tier=${tier}`}><b>🎯</b><strong>Find it</strong><span>Click the named part</span></Link>
            <Link className="primary" to={`/medanat/play/${quizUnit}/recall?tier=${tier}`}><b>🧠</b><strong>Test it</strong><span style={{ color: "#ea580c", fontWeight: 700 }}>Name from memory</span></Link>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 10px", borderRadius: 10, border: "1px solid var(--ma-border)", background: "var(--ma-bg)" }}>
            <Search className="w-3.5 h-3.5 text-slate-400" />
            <input
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder={`Filter ${parts.length} parts`}
              style={{ flex: 1, border: 0, outline: "none", background: "transparent", fontSize: 12 }}
            />
          </div>

          <div className="ma-parts-list" id="parts">
            {Object.entries(current.groups).map(([group, names]) => {
              const visible = names.filter((n) => n.toLowerCase().includes(filter.trim().toLowerCase()));
              if (!visible.length) return null;
              return (
                <section key={group}>
                  <h2>⌄ {group} <small>{visible.length}</small></h2>
                  {visible.map((name) => (
                    <button
                      className={selected.toLowerCase().includes(name.toLowerCase().replace(/ (bone|gland)$/, "")) ? "active" : ""}
                      key={name}
                      onClick={() => setSelected(name)}
                    >
                      • <span>{name}</span>
                    </button>
                  ))}
                </section>
              );
            })}
          </div>
        </aside>
      </main>
    </MedAnatAppShell>
  );
}
