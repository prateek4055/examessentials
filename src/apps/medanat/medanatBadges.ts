import type { AnatomyUnit, DifficultyTier, MedAnatProgressMap } from "./medanatCurriculum";
import { getMasteryBadge, type MedAnatMasteryTier } from "./medanatAchievementCatalog";

export type BadgeShape = "coin" | "hex" | "shield" | "arch";
export type BadgePalette = "gold" | "emerald" | "crimson" | "violet" | "ruby" | "bronze" | "slate" | "amber" | "royal";
export type BadgeRarity = "Common" | "Rare" | "Epic" | "Mythic";

export interface MedAnatBadge {
  id: string;
  label: string;
  desc: string;
  quote: string;
  icon: string;
  shape: BadgeShape;
  palette: BadgePalette;
  rarity: BadgeRarity;
  masterySequence?: number;
  masteryTier?: MedAnatMasteryTier;
  assetPath?: string;
}

export const MEDANAT_BADGES: MedAnatBadge[] = [
  // 1-6: First Milestones
  { id: "first_stepper", label: "First Stepper", desc: "Complete your first Skull Easy Learn it session", quote: "Every master of anatomy starts with a single cranial landmark.", icon: "🥾", shape: "coin", palette: "gold", rarity: "Common" },
  { id: "dawn_finder", label: "The First Pin", desc: "Complete your first 3D Find it session", quote: "You traced structure straight onto living form.", icon: "📍", shape: "hex", palette: "emerald", rarity: "Common" },
  { id: "memory_forge", label: "Unassisted Recall", desc: "Complete a Test it session from pure memory", quote: "No hints, no scaffolds — only recall under pressure.", icon: "🔥", shape: "shield", palette: "amber", rarity: "Rare" },
  { id: "second_chapter", label: "Momentum Builder", desc: "Complete 2 distinct anatomy chapters", quote: "One bone is curiosity; two chapters is a habit.", icon: "⚡", shape: "coin", palette: "bronze", rarity: "Common" },
  { id: "triple_crown_unit", label: "Tri-Modal Mastery", desc: "Earn all 3 stars on any single chapter", quote: "Typed, located, and recalled from memory.", icon: "⭐", shape: "hex", palette: "gold", rarity: "Rare" },
  { id: "five_chapters", label: "Atlas Wayfinder", desc: "Earn stars across 5 different chapters", quote: "Regions are beginning to connect in three dimensions.", icon: "🧭", shape: "arch", palette: "slate", rarity: "Rare" },

  // 7-13: Skeletal
  { id: "skeletal_skull", label: "Warden of the Vault", desc: "Complete the Skull Bones chapter", quote: "Sutures, fossae, and foramina bow to your memory.", icon: "💀", shape: "hex", palette: "emerald", rarity: "Common" },
  { id: "skeletal_spine", label: "Pillar of Axis", desc: "Complete Vertebral Column", quote: "From atlas to sacrum, every curve mapped.", icon: "🦴", shape: "shield", palette: "gold", rarity: "Rare" },
  { id: "skeletal_upper", label: "Keeper of the Wing", desc: "Complete Upper Limb Bones", quote: "Clavicle to phalanges locked in spatial recall.", icon: "🦾", shape: "coin", palette: "bronze", rarity: "Common" },
  { id: "skeletal_pelvis", label: "Girdle Architect", desc: "Complete Pelvis Bones", quote: "The keystone ring of weight and locomotion.", icon: "⛩️", shape: "arch", palette: "amber", rarity: "Rare" },
  { id: "skeletal_lower", label: "Stride Sovereign", desc: "Complete Lower Limb Bones", quote: "Femur, tibia, and tarsus mastered cleanly.", icon: "🦵", shape: "coin", palette: "emerald", rarity: "Rare" },
  { id: "skeletal_joints", label: "Joint Sentinel", desc: "Complete a Ligaments & Joints chapter", quote: "Stabilizers of every hinge and socket.", icon: "🔗", shape: "hex", palette: "slate", rarity: "Rare" },
  { id: "skeletal_all", label: "Architect of Bone", desc: "Complete all 8 Skeletal chapters", quote: "The entire human scaffold stands clear in your mind.", icon: "🏛️", shape: "hex", palette: "royal", rarity: "Mythic" },

  // 14-20: Muscular
  { id: "muscle_skull", label: "Sculptor of Expression", desc: "Complete Skull Facial Muscles", quote: "Every smile, blink, and clench traced to its belly.", icon: "🎭", shape: "shield", palette: "crimson", rarity: "Common" },
  { id: "muscle_neck", label: "Pharyngeal Guardian", desc: "Complete Neck & Pharynx Muscles", quote: "Triangles, straps, and constrictors aligned.", icon: "🧣", shape: "arch", palette: "crimson", rarity: "Rare" },
  { id: "muscle_spine", label: "Titan of the Back", desc: "Complete Spine & Back Muscles", quote: "Superficial movers down to the deep erectors.", icon: "🪽", shape: "shield", palette: "bronze", rarity: "Rare" },
  { id: "muscle_thorax", label: "Thoracic Engine", desc: "Complete Thorax Muscles", quote: "Mechanics of every breath revealed.", icon: "🫁", shape: "coin", palette: "crimson", rarity: "Rare" },
  { id: "muscle_upper", label: "Grip Master", desc: "Complete Upper Limb Muscles", quote: "Flexors, extensors, and rotators under command.", icon: "💪", shape: "hex", palette: "crimson", rarity: "Rare" },
  { id: "muscle_lower", label: "Kinetic Engine", desc: "Complete Lower Limb Muscles", quote: "Powerhouses of stride, balance, and sprint.", icon: "🏃", shape: "shield", palette: "amber", rarity: "Rare" },
  { id: "muscle_all", label: "Sovereign of Myology", desc: "Complete all 8 Muscular chapters", quote: "Origin, insertion, and action across every layer.", icon: "⚔️", shape: "hex", palette: "royal", rarity: "Mythic" },

  // 21-24: Nervous
  { id: "neuro_cranial", label: "Twelve Pathways", desc: "Complete Cranial Nerves", quote: "From olfactory filaments to hypoglossal roots.", icon: "⚡", shape: "hex", palette: "violet", rarity: "Rare" },
  { id: "neuro_brain", label: "Cortex Cartographer", desc: "Complete Brain Lobes, Nuclei & Stem", quote: "Gyri, sulci, and deep nuclei mapped.", icon: "🧠", shape: "coin", palette: "violet", rarity: "Epic" },
  { id: "neuro_spine", label: "Signal Conduit", desc: "Complete Spinal Cord & Tracts", quote: "Ascending pathways and motor horns illuminated.", icon: "🧬", shape: "arch", palette: "violet", rarity: "Rare" },
  { id: "neuro_all", label: "Master of Synapse", desc: "Complete all 7 Nervous chapters", quote: "Central and peripheral circuits wired cleanly.", icon: "✨", shape: "hex", palette: "royal", rarity: "Mythic" },

  // 25-28: Cardiovascular
  { id: "vasc_heart", label: "Pulse Eternal", desc: "Complete Heart Valves & Chambers", quote: "Chambers, cusps, and conduction pathways mastered.", icon: "❤️", shape: "shield", palette: "ruby", rarity: "Rare" },
  { id: "vasc_skull", label: "Circle of Light", desc: "Complete Skull Arteries or Veins", quote: "Dural sinuses and cranial vessels traced.", icon: "🩸", shape: "coin", palette: "ruby", rarity: "Rare" },
  { id: "vasc_portal", label: "Portal Navigator", desc: "Complete Hepatic Portal Veins", quote: "Anastomoses and splanchnic drainage clarified.", icon: "🌊", shape: "arch", palette: "ruby", rarity: "Epic" },
  { id: "vasc_all", label: "Commander of Flow", desc: "Complete all 12 Cardiovascular chapters", quote: "Every vessel from aorta to capillary bed mastered.", icon: "🔱", shape: "shield", palette: "royal", rarity: "Mythic" },

  // 29-34: Organs & Special Senses
  { id: "viscera_eye", label: "Orbital Lens", desc: "Complete Eyes 3D chapter", quote: "Cornea, iris, and sclera in crystal focus.", icon: "👁️", shape: "arch", palette: "slate", rarity: "Rare" },
  { id: "viscera_ear", label: "Echo Chamber", desc: "Complete Ear 3D chapter", quote: "Ossicles, cochlea, and semicircular canals clear.", icon: "👂", shape: "coin", palette: "amber", rarity: "Rare" },
  { id: "viscera_resp", label: "Breath Alchemist", desc: "Complete a Respiratory or Larynx chapter", quote: "Cartilages, bronchi, and pleural reflections mapped.", icon: "🌬️", shape: "hex", palette: "emerald", rarity: "Rare" },
  { id: "viscera_gi", label: "Alimentary Sage", desc: "Complete Digestive or Liver & Pancreas", quote: "Foregut to hindgut dissected layer by layer.", icon: "🩺", shape: "shield", palette: "amber", rarity: "Rare" },
  { id: "viscera_uro", label: "Renal Arbiter", desc: "Complete Urogenital or Renal Pelvis", quote: "Cortex, calyces, and pelvic architecture clear.", icon: "💎", shape: "hex", palette: "emerald", rarity: "Epic" },
  { id: "viscera_all", label: "Keeper of the Viscera", desc: "Earn stars on 10+ Sensory & Visceral chapters", quote: "Every cavity, sense organ, and gland within reach.", icon: "🏆", shape: "arch", palette: "royal", rarity: "Mythic" },

  // 35-44: Skill, Speed & Precision
  { id: "wpm_25", label: "Steady Cadence", desc: "Reach 25+ WPM in a typing run", quote: "Clinical fluency takes rhythm.", icon: "⌨️", shape: "coin", palette: "bronze", rarity: "Common" },
  { id: "wpm_40", label: "Quickstep Scholar", desc: "Reach 40+ WPM in a typing run", quote: "Nomenclature flows without hesitation.", icon: "⚡", shape: "coin", palette: "amber", rarity: "Rare" },
  { id: "wpm_60", label: "Mercurial Hands", desc: "Reach 60+ WPM in a typing run", quote: "Reflex-speed recall on demand.", icon: "🚀", shape: "hex", palette: "royal", rarity: "Epic" },
  { id: "acc_90", label: "Clean Dissector", desc: "Finish a chapter with 90%+ accuracy", quote: "Minimal hesitation, crisp anatomical aim.", icon: "🔬", shape: "shield", palette: "emerald", rarity: "Common" },
  { id: "acc_95", label: "Microsurgeon's Touch", desc: "Finish a chapter with 95%+ accuracy", quote: "Precision worthy of the operating room.", icon: "🎯", shape: "arch", palette: "gold", rarity: "Rare" },
  { id: "flawless_100", label: "Zero-Incision Flawless", desc: "Finish any chapter with 100% accuracy", quote: "Not a single misstep from start to finish.", icon: "💯", shape: "coin", palette: "gold", rarity: "Epic" },
  { id: "flawless_hard", label: "Crucible Perfection", desc: "Finish a Hard level with 100% accuracy", quote: "Total command under peak difficulty.", icon: "🌋", shape: "hex", palette: "ruby", rarity: "Mythic" },
  { id: "night_owl", label: "Midnight Rounds", desc: "Complete a study run after 10 PM", quote: "Quiet hours build unshakeable mastery.", icon: "🌙", shape: "arch", palette: "violet", rarity: "Rare" },
  { id: "early_bird", label: "Grand Rounds Dawn", desc: "Complete a study run before 8 AM", quote: "First to scrub in before the day begins.", icon: "🌅", shape: "coin", palette: "amber", rarity: "Rare" },
  { id: "chapter_ten", label: "Decathlon of Form", desc: "Earn stars on 10 different chapters", quote: "Double-digit mastery across human systems.", icon: "🔟", shape: "shield", palette: "gold", rarity: "Epic" },

  // 45-50: Difficulty, XP & Prestige
  { id: "tier_medium", label: "Ascendant Clinician", desc: "Complete any Medium difficulty level", quote: "Stepping beyond fundamentals into true detail.", icon: "📈", shape: "shield", palette: "bronze", rarity: "Rare" },
  { id: "tier_hard", label: "Grand Gauntlet", desc: "Complete any Hard difficulty level", quote: "The deepest foramina and branches conquered.", icon: "🏔️", shape: "hex", palette: "crimson", rarity: "Epic" },
  { id: "xp_500", label: "Sparks of Mastery", desc: "Reach 500 total XP", quote: "Your anatomical foundation is glowing bright.", icon: "✨", shape: "coin", palette: "bronze", rarity: "Common" },
  { id: "xp_1000", label: "Millennial Scholar", desc: "Reach 1,000 total XP", quote: "One thousand points of disciplined 3D recall.", icon: "🌟", shape: "coin", palette: "gold", rarity: "Rare" },
  { id: "xp_5000", label: "Chief of Anatomy", desc: "Reach 5,000 total XP", quote: "A benchmark few students ever reach.", icon: "🏅", shape: "hex", palette: "royal", rarity: "Mythic" },
  { id: "pro_member", label: "Founding Fellow", desc: "Unlock MedAnat Pro Pass", quote: "Every system, every difficulty, unlimited mastery.", icon: "👑", shape: "hex", palette: "royal", rarity: "Mythic" },
];

// Keep the existing stable IDs and unlock conditions, while presenting the premium
// 50-badge Hall of Mastery catalog and its shipped GLB assets.
MEDANAT_BADGES.forEach((badge, index) => {
  const mastery = getMasteryBadge(index + 1);
  if (!mastery) return;
  badge.label = mastery.label;
  badge.masterySequence = mastery.sequence;
  badge.masteryTier = mastery.tier;
  badge.assetPath = mastery.assetPath;
  badge.rarity = mastery.tier === "Bronze" ? "Common" : mastery.tier === "Silver" ? "Rare" : mastery.tier === "Gold" ? "Epic" : "Mythic";
});

/** Keep legacy/local/cloud badge state from jumping over the ordered mastery path. */
export function normalizeEarnedBadgeIds(ids: Iterable<string>): string[] {
  const source = new Set(ids);
  const normalized: string[] = [];
  for (const badge of MEDANAT_BADGES) {
    if (!source.has(badge.id)) break;
    normalized.push(badge.id);
  }
  return normalized;
}

export function evaluateUnlockedBadges(params: {
  unit: AnatomyUnit;
  tier: DifficultyTier;
  mode: string;
  accuracy: number;
  wpm: number;
  newTotalXp: number;
  progressMap: MedAnatProgressMap;
  allUnits: AnatomyUnit[];
  existing: Set<string>;
}): string[] {
  const { unit, tier, mode, accuracy, wpm, newTotalXp, progressMap, allUnits, existing } = params;
  const newlyUnlocked: string[] = [];
  const normalizedExisting = normalizeEarnedBadgeIds(existing);
  existing.clear();
  normalizedExisting.forEach((id) => existing.add(id));
  const grant = (id: string) => {
    const badgeIndex = MEDANAT_BADGES.findIndex((badge) => badge.id === id);
    const previousBadge = badgeIndex > 0 ? MEDANAT_BADGES[badgeIndex - 1] : undefined;
    // Mastery is deliberately sequential: a later tier cannot appear before
    // the learner has earned the preceding badge in the Hall of Mastery.
    const progressionReady = !previousBadge || existing.has(previousBadge.id) || newlyUnlocked.includes(previousBadge.id);
    if (progressionReady && !existing.has(id)) {
      existing.add(id);
      newlyUnlocked.push(id);
    }
  };

  const hasCompletedUnit = (id: string) => (progressMap[id]?.stars ?? 0) >= 3;
  const completedUnitsCount = allUnits.filter((u) => hasCompletedUnit(u.id)).length;
  const bySystemAll = (sys: AnatomyUnit["system"]) =>
    allUnits.filter((u) => u.system === sys).every((u) => hasCompletedUnit(u.id));

  // Milestones
  if (unit.id === "skull" && tier === "easy" && mode === "type") grant("first_stepper");
  if (mode === "find") grant("dawn_finder");
  if (mode === "test" || mode === "recall") grant("memory_forge");
  if (completedUnitsCount >= 2) grant("second_chapter");
  if (completedUnitsCount >= 5) grant("five_chapters");
  if (completedUnitsCount >= 10) grant("chapter_ten");
  if ((progressMap[unit.id]?.stars ?? 0) >= 3) grant("triple_crown_unit");

  // Skeletal
  if (hasCompletedUnit("skull")) grant("skeletal_skull");
  if (hasCompletedUnit("vertebral-column")) grant("skeletal_spine");
  if (hasCompletedUnit("upper-limb-bones")) grant("skeletal_upper");
  if (hasCompletedUnit("pelvis")) grant("skeletal_pelvis");
  if (hasCompletedUnit("lower-limb-bones")) grant("skeletal_lower");
  if (allUnits.some((u) => u.id.startsWith("joints-") && hasCompletedUnit(u.id))) grant("skeletal_joints");
  if (unit.system === "Skeletal" && bySystemAll("Skeletal")) grant("skeletal_all");

  // Muscular
  if (hasCompletedUnit("skull-muscles")) grant("muscle_skull");
  if (hasCompletedUnit("neck-pharynx-muscles")) grant("muscle_neck");
  if (hasCompletedUnit("spine-back-muscles")) grant("muscle_spine");
  if (hasCompletedUnit("thorax-muscles")) grant("muscle_thorax");
  if (hasCompletedUnit("upper-limb-muscles")) grant("muscle_upper");
  if (hasCompletedUnit("lower-limb-muscles")) grant("muscle_lower");
  if (unit.system === "Muscular" && bySystemAll("Muscular")) grant("muscle_all");

  // Nervous
  if (hasCompletedUnit("skull-nerves")) grant("neuro_cranial");
  if (hasCompletedUnit("skull-organs")) grant("neuro_brain");
  if (hasCompletedUnit("spinal-cord")) grant("neuro_spine");
  if (unit.system === "Nervous" && bySystemAll("Nervous")) grant("neuro_all");

  // Cardiovascular
  if (hasCompletedUnit("heart-valves-chambers")) grant("vasc_heart");
  if (hasCompletedUnit("skull-arteries") || hasCompletedUnit("skull-veins")) grant("vasc_skull");
  if (hasCompletedUnit("hepatic-portal-veins")) grant("vasc_portal");
  if (unit.system === "Cardiovascular" && bySystemAll("Cardiovascular")) grant("vasc_all");

  // Organs & Special Senses
  if (hasCompletedUnit("skull-eyes")) grant("viscera_eye");
  if (hasCompletedUnit("skull-ear")) grant("viscera_ear");
  if (allUnits.some((u) => u.system === "Respiratory" && hasCompletedUnit(u.id))) grant("viscera_resp");
  if (allUnits.some((u) => u.system === "Digestive" && hasCompletedUnit(u.id))) grant("viscera_gi");
  if (hasCompletedUnit("urogenital-organs") || hasCompletedUnit("renal-calyces-ureters")) grant("viscera_uro");
  const visceraCount = allUnits.filter(
    (u) => (u.system === "Digestive" || u.system === "Respiratory" || u.system === "Sensory") && hasCompletedUnit(u.id)
  ).length;
  if (visceraCount >= 10) grant("viscera_all");

  // Speed & Precision
  if (wpm >= 25) grant("wpm_25");
  if (wpm >= 40) grant("wpm_40");
  if (wpm >= 60) grant("wpm_60");
  if (accuracy >= 90) grant("acc_90");
  if (accuracy >= 95) grant("acc_95");
  if (accuracy === 100) grant("flawless_100");
  if (accuracy === 100 && tier === "hard") grant("flawless_hard");

  const hr = new Date().getHours();
  if (hr >= 22 || hr < 4) grant("night_owl");
  if (hr >= 4 && hr < 8) grant("early_bird");

  // Difficulty & XP
  if (tier === "medium") grant("tier_medium");
  if (tier === "hard") grant("tier_hard");
  if (newTotalXp >= 500) grant("xp_500");
  if (newTotalXp >= 1000) grant("xp_1000");
  if (newTotalXp >= 5000) grant("xp_5000");

  return newlyUnlocked;
}

/** Synthesizes the dramatic 3D Trophy reveal fanfare (shimmer sweep + deep gong + crystalline chime) via Web Audio API */
export function playTrophyFanfare() {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    // 1. Rising crystalline shimmer sweep (0.0s -> 0.55s)
    const sweep = ctx.createOscillator();
    const sweepGain = ctx.createGain();
    sweep.type = "sine";
    sweep.frequency.setValueAtTime(220, now);
    sweep.frequency.exponentialRampToValueAtTime(880, now + 0.52);
    sweepGain.gain.setValueAtTime(0.001, now);
    sweepGain.gain.exponentialRampToValueAtTime(0.09, now + 0.35);
    sweepGain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
    sweep.connect(sweepGain).connect(ctx.destination);
    sweep.start(now);
    sweep.stop(now + 0.66);

    // 2. Deep cinematic impact / sub gong at reveal (0.48s)
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = "triangle";
    sub.frequency.setValueAtTime(110, now + 0.48);
    sub.frequency.exponentialRampToValueAtTime(55, now + 1.8);
    subGain.gain.setValueAtTime(0.001, now + 0.48);
    subGain.gain.linearRampToValueAtTime(0.24, now + 0.52);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 2.2);
    sub.connect(subGain).connect(ctx.destination);
    sub.start(now + 0.48);
    sub.stop(now + 2.25);

    // 3. Ethereal fifth chord + sparkling overtones (D4 - A4 - F#5 - A5)
    [293.66, 440, 739.99, 880, 1174.66].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i % 2 === 0 ? "sine" : "triangle";
      const t0 = now + 0.48 + i * 0.045;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.075 / (1 + i * 0.2), t0 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0008, t0 + 2.1);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 2.15);
    });
  } catch {
    // Ignore autoplay / audio context restrictions
  }
}
