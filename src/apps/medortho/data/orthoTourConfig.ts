export type ShoulderLayerMode = "auto" | "bones" | "muscles";
export type KneeViewMode = "auto" | "strain" | "ruptured";
export type FracturePatternKey =
  | "Fracture_Transverse"
  | "Fracture_Oblique"
  | "Fracture_Spiral"
  | "Fracture_Comminuted";

export interface FracturePatternSpec {
  id: FracturePatternKey;
  aoCode: string;
  label: string;
  angleNote: string;
  summary: string;
}

export const FEMORAL_FRACTURE_PATTERNS: readonly FracturePatternSpec[] = [
  {
    id: "Fracture_Transverse",
    aoCode: "AO 32-A3",
    label: "Transverse (~6°)",
    angleNote: "High-energy direct bending impact",
    summary:
      "Horizontal mid-diaphyseal break (< 30°) with proximal abduction/flexion and lateral bayonet shift.",
  },
  {
    id: "Fracture_Oblique",
    aoCode: "AO 32-A2",
    label: "Oblique (~42°)",
    angleNote: "Axial compression + bending shear",
    summary:
      "Steep ~42° bevel across the femoral shaft leading to quadriceps/hamstring overriding shortening.",
  },
  {
    id: "Fracture_Spiral",
    aoCode: "AO 32-A1",
    label: "Spiral (Torsional)",
    angleNote: "High-torque twisting injury",
    summary:
      "Helical multi-planar fracture line spiraling down the diaphysis with distal external malrotation.",
  },
  {
    id: "Fracture_Comminuted",
    aoCode: "AO 32-B2 / C2",
    label: "Butterfly / Comminuted",
    angleNote: "Severe multi-fragment trauma (Winquist III)",
    summary:
      "Opposing fracture planes isolating a displaced lateral butterfly wedge fragment and varus deformity.",
  },
] as const;

export const ORTHO_TOUR_STAGE_CONFIG = {
  dracoPath: "/draco/",
  models: {
    heroSkull: "/models/medortho/hero-skull.glb",
    spineThoraxUpperLimb: "/models/medortho/spine-thorax-upperlimb.glb",
    shoulderFlexExt: "/models/medortho/shoulder-flexion-extension.glb",
    kneeAclTear: "/models/medortho/knee-acl-tear.glb",
    femoralFractures: "/models/medortho/femoral-shaft-fractures.glb",
  },
  chapters: [
    {
      id: "ortho-story",
      label: "Cervical Spine, Thorax & Upper Limb",
      stage: "cervical" as const,
      highlightHex: "#25add0",
    },
    {
      id: "shoulder-tour",
      label: "Shoulder Flexion & Extension",
      stage: "shoulder" as const,
      highlightHex: "#38bdf8",
    },
    {
      id: "tests-tour",
      label: "Knee ACL Tear Physics & Stability",
      stage: "knee" as const,
      highlightHex: "#f97316",
    },
    {
      id: "fractures-tour",
      label: "Femoral Shaft Fractures (AO/OTA 32)",
      stage: "fractures" as const,
      highlightHex: "#ef4444",
    },
    {
      id: "instruments-tour",
      label: "Trauma Fixation & OT Readiness",
      stage: "instruments" as const,
      highlightHex: "#10b981",
    },
    {
      id: "challenge-tour",
      label: "Clinical Stability Check",
      stage: "challenge" as const,
      highlightHex: "#38bdf8",
    },
  ],
} as const;

export const MEDORTHO_TOUR_CAM = {
  z: 3.85,
  fovDeg: 36,
  heroSkullHeightRatio: 0.73166,
} as const;

// Measured GLB world bounds for spine-thorax-upperlimb.glb + C1-docked hero-skull.glb
const CERVICAL_SPAN_X = 0.5807;
const CERVICAL_SPAN_Y = 1.0161;
const CERVICAL_SKULL_H = 0.2098;
const CERVICAL_CENTER = { x: 0.09305, y: -0.07355, z: 0.05265 };
const C1_SKULL_CENTER = { x: -0.0004, y: 0.3296, z: 0.0623 };

export function computeCervicalFraming(aspect: number) {
  const safeAspect = Math.max(0.45, aspect);
  const tanHalfFov = Math.tan((MEDORTHO_TOUR_CAM.fovDeg * Math.PI) / 360);
  const vh = 2 * MEDORTHO_TOUR_CAM.z * tanHalfFov;
  const vw = vh * safeAspect;
  const scale = Math.min((vw * 0.90) / CERVICAL_SPAN_X, (vh * 0.92) / CERVICAL_SPAN_Y);

  // Match TourStageDirector baseYaw = -0.22 rad, basePitch = 0.03 rad
  const lx = (C1_SKULL_CENTER.x - CERVICAL_CENTER.x) * scale;
  const ly = (C1_SKULL_CENTER.y - CERVICAL_CENTER.y) * scale;
  const lz = (C1_SKULL_CENTER.z - CERVICAL_CENTER.z) * scale;

  const yaw = -0.22;
  const pitch = 0.03;
  const x1 = lx * Math.cos(yaw) + lz * Math.sin(yaw);
  const z1 = -lx * Math.sin(yaw) + lz * Math.cos(yaw);
  const y2 = ly * Math.cos(pitch) - z1 * Math.sin(pitch);
  const z2 = ly * Math.sin(pitch) + z1 * Math.cos(pitch);

  const visHAtZ = 2 * (MEDORTHO_TOUR_CAM.z - z2) * tanHalfFov;
  const normX = 0.5 + x1 / (visHAtZ * safeAspect);
  const normY = 0.5 - y2 / visHAtZ;
  const dockedSkullHeightRatio = (CERVICAL_SKULL_H * scale) / visHAtZ;

  return { scale, normX, normY, dockedSkullHeightRatio };
}
