export type MedAnatMasteryTier = "Bronze" | "Silver" | "Gold" | "Diamond" | "Legendary";

export interface MedAnatMasteryBadge {
  sequence: number;
  label: string;
  tier: MedAnatMasteryTier;
  slug: string;
  assetPath: string;
}

const NAMES = [
  "First Pulse", "Cellborn", "Curiosity Ignited", "Beyond the Skin", "Bone Scout", "Tissue Tracker", "Structure Seeker", "Anatomy Explorer", "The Young Scholar", "Blueprint Initiate",
  "Skeletal Sentinel", "Muscle Vanguard", "Keeper of Motion", "Neural Navigator", "Anatomy Adept", "Pathway Pioneer", "The Focused Mind", "Layer Pathfinder", "Precision Rising", "Guardian of Form",
  "The Unwavering", "Anatomical Vision", "Mind Over Matter", "The Detail Hunter", "Keeper of Knowledge", "Master of Motion", "Anatomical Virtuoso", "Precision Perfected", "Architect of Form", "The Golden Intellect",
  "Neural Sovereign", "The Relentless Scholar", "Anatomy Prodigy", "Beyond Boundaries", "The Infinite Mind", "Grand Anatomist", "The Perfectionist", "Master of Layers", "Anatomical Luminary", "The Ascended",
  "The Limitless", "Anatomy Overlord", "The Eternal Scholar", "Sovereign of Structure", "The Omniscient", "Anatomical Titan", "The Supreme Intellect", "Beyond Mastery", "The Anatomy Legend", "The Living Blueprint",
];

const slugify = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");

export const MEDANAT_MASTERY_BADGES: MedAnatMasteryBadge[] = NAMES.map((label, index) => {
  const sequence = index + 1;
  const tier: MedAnatMasteryTier = sequence <= 10 ? "Bronze" : sequence <= 20 ? "Silver" : sequence <= 30 ? "Gold" : sequence <= 40 ? "Diamond" : "Legendary";
  const slug = `${String(sequence).padStart(2, "0")}_${slugify(label)}`;
  return { sequence, label, tier, slug, assetPath: `/medanat/badges/source/${slug}.glb` };
});

export const MASTERY_TIER_COLORS: Record<MedAnatMasteryTier, { accent: string; glow: string }> = {
  Bronze: { accent: "#d98245", glow: "#ffbf78" },
  Silver: { accent: "#b8c7d9", glow: "#f3f8ff" },
  Gold: { accent: "#e8ad3c", glow: "#ffe28a" },
  Diamond: { accent: "#4fc3f7", glow: "#b8f0ff" },
  Legendary: { accent: "#ff654d", glow: "#ffc45b" },
};

export const getMasteryBadge = (sequence: number) => MEDANAT_MASTERY_BADGES[sequence - 1];
