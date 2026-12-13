import { Component, ReactNode, Suspense, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { Canvas, ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import { Html, useGLTF, useProgress } from "@react-three/drei";
import * as THREE from "three";
import BlenderControls from "./BlenderControls";
import { doesMeshMatchTarget } from "./medanatMeshMap";

export type CarouselViewerProps = {
  modelUrl: string;
  ghostSkeletonUrl?: string;
  unitId?: string;
  allowedTargets?: string[];
  layout: "lesson" | "carousel" | "hero" | "explore";
  theme?: "light" | "dark";
  xrayMode?: "ghost" | "solid" | "highlight";
  highlightColor?: "gold" | "crimson" | "ember";
  target: string;
  prevTarget?: string | null;
  nextTarget?: string | null;
  round?: 1 | 2 | 3;
  viewFlip?: number;
  dissolving?: boolean;
  preloadUrl?: string;
  onPickBone?: (name: string) => void;
  onPickMesh?: (meshName: string, readable: string) => void;
};

class WebGLErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) {
      return (
        <div style={{ display: "grid", placeItems: "center", height: "100%", color: "#94a3b8", fontSize: 13 }}>
          3D WebGL context unavailable. Please enable hardware acceleration.
        </div>
      );
    }
    return this.props.children;
  }
}

// Clone rest-pose glTF scenes safely as static meshes so SkinnedMesh bindMatrixInverse never cancels parent scale/rotation/focus
const cloneRestPoseStaticNode = (src: THREE.Object3D): THREE.Object3D => {
  let copy: THREE.Object3D;
  if (src instanceof THREE.SkinnedMesh) {
    copy = new THREE.Mesh(src.geometry, src.material);
  } else if (src instanceof THREE.Mesh) {
    copy = new THREE.Mesh(src.geometry, src.material);
  } else {
    copy = new THREE.Object3D();
  }
  copy.name = src.name;
  copy.position.copy(src.position);
  copy.quaternion.copy(src.quaternion);
  copy.scale.copy(src.scale);
  copy.visible = src.visible;
  copy.castShadow = src.castShadow;
  copy.receiveShadow = src.receiveShadow;
  copy.renderOrder = src.renderOrder;
  for (const child of src.children) {
    if (child instanceof THREE.Bone && child.children.length === 0) continue;
    copy.add(cloneRestPoseStaticNode(child));
  }
  return copy;
};

const matchesTarget = (meshName: string, target: string, unitId?: string) => {
  if (!target) return false;
  if (unitId) return doesMeshMatchTarget(meshName, target, unitId);
  const escaped = target.trim().replace(/ /g, "_").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?:^|MedPhysio_(?:[A-Za-z_]*?))${escaped}(?:_(?:L|R|Left|Right))?(?:\\.\\d+|\\d{3}(?:_\\d+)?)?$`, "i").test(meshName);
};

const MEDPHYSIO_PREFIX_RE =
  /^MedPhysio_(?:Kidney_Sinus_Fat_|Kidney_Capsule_|Kidney_Cortex_|Kidney_Medulla_|Renal_Pelvis_|Bladder_Mucosa_|Testis_Lobule_|Testis_Tunica_|Large_Intestine_|Small_Intestine_|Heart_Valve_|Heart_Fibrous_|Oral_Cavity_|Lymph_Organ_|Lymph_Vessel_|Lymph_Node_|Lymph_Duct_|Salivary_Gland_|Pancreas_Duct_|Liver_Ligament_|Epididymis_Vas_|Penis_Cavernosum_|Penis_Spongiosum_|Bone_|Facet_|Tooth_|Muscle_|Tendon_|Nerve_|Ganglion_|Artery_|Vein_|Sinus_|Heart_|Lung_|Bronchus_|Pleura_|Larynx_|Cartilage_|Disc_|Ligament_|Capsule_|Retinaculum_|Respiratory_|Integumentary_|Endocrine_|Gland_|Eye_|Brain_|CNS_|Appendix_|Biliary_|Bladder_|Duodenum_|Epididymis_|Esophagus_|Gallbladder_|Kidney_|Liver_|Pancreas_|Penis_|Peritoneum_|Prostate_|Rectum_|Renal_|Salivary_|Seminal_|Stomach_|Testis_|Ureter_|Urethra_)?/;

const readableName = (name: string) =>
  name
    .replace(/(?:\.\d+|\d{3})(?:_\d+)?$/, "")
    .replace(MEDPHYSIO_PREFIX_RE, "")
    .replace(/_(L|R|Left|Right)$/i, "")
    .replace(/_/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const POSTERIOR_TARGET_RE =
  /occipital|calcaneus|scapula|sacrum|coccyx|vertebra|trapezius|latissimus|rhomboid|levator_scapulae|iliocostalis|longissimus|spinalis|multifidus|semispinalis|rotatores|serratus_posterior|thoracolumbar|azygos|hemiazygos|gluteus|skin_back|skin_gluteal|piriformis|obturator|gemellus|quadratus_femoris|biceps_femoris|semitendinosus|semimembranosus|gastrocnemius|soleus|calcaneal|supraspinatus|infraspinatus|teres_minor|teres_major|triceps_brachii|anconeus|popliteal|sural|small_saphenous|tibialis_posterior|flexor_digitorum_longus|flexor_hallucis_longus|kidney|suprarenal|renal|parathyroid|cerebell|vermis|medulla|pons|fourth_ventricle|subscapularis/;
const LATERAL_TARGET_RE =
  /parietal|temporal|zygomatic|fibula|ilium|ischium|radius|ulna|serratus_anterior|intercostal|deltoid|vastus_lateralis|tensor_fasciae_latae|iliotibial|fibularis_longus|fibularis_brevis|spleen|malleus|incus|stapes|cochlea|vestibular|semicircular|tympanic|chorda_tympani|auricul/;
const ANTERIOR_TARGET_RE =
  /nasal|maxilla|mandible|sternum|patella|clavicle|humerus|femur|tibia|pectoralis|rectus_abdominis|external_oblique|internal_oblique|transversus_abdominis|diaphragm|aorta|coronary|pulmonary|atrium|ventricle|trachea|biceps_brachii|brachialis|coracobrachialis|quadriceps|vastus_medialis|vastus_intermedius|sartorius|tibialis_anterior|stomach|esophagus|liver|gallbladder|pancreas|bladder|prostate|testis|thyroid|thymus|cephalic|basilic|great_saphenous|femoral/;
const SUPERIOR_PITCH_RE = /superior_sagittal|precentral|postcentral|paracentral|parietal_lobe|frontal_gyrus|corpus_callosum|fornix/;
const INFERIOR_PITCH_RE = /pituitary|optic_chiasm|olfactory_bulb|vomer|palatine|hard_palate|uvula|genioglossus|mylohyoid|hyoid|cribriform/;

const getTargetAngleNudge = (target: string): { yaw: number; pitch: number } => {
  if (!target) return { yaw: 0, pitch: 0 };
  let hash = 0;
  for (let i = 0; i < target.length; i += 1) {
    hash = (hash * 31 + target.charCodeAt(i)) | 0;
  }
  const yawNudge = (((Math.abs(hash) % 100) / 99) * 2 - 1) * 0.14;
  const pitchNudge = (((Math.abs(hash >> 7) % 100) / 99) * 2 - 1) * 0.06;
  return { yaw: yawNudge, pitch: pitchNudge };
};

export const getAngleLabel = (target: string, round: 1 | 2 | 3): string => {
  const t = target.toLowerCase();
  if (POSTERIOR_TARGET_RE.test(t)) {
    return round === 3 ? "back-left view" : "back view";
  }
  if (LATERAL_TARGET_RE.test(t)) {
    return round === 3 ? "left side view" : "right side view";
  }
  if (ANTERIOR_TARGET_RE.test(t)) {
    return round === 3 ? "front-right view" : "front view";
  }
  return round === 3 ? "front-right view" : "front-left view";
};

const getModelYawPitch = (target: string, round: 1 | 2 | 3, layout: string, viewFlip = 0): { yaw: number; pitch: number } => {
  const t = target.toLowerCase();
  const flip = round === 3 || viewFlip % 2 === 1 ? -1 : 1;
  const flipAdd = viewFlip % 2 === 1 ? Math.PI : 0;
  if (layout === "lesson" && !t) {
    return { yaw: -0.46, pitch: 0.04 };
  }
  const nudge = getTargetAngleNudge(t);
  if (POSTERIOR_TARGET_RE.test(t)) {
    return { yaw: Math.PI * 0.92 * flip + flipAdd + nudge.yaw * 0.5, pitch: 0.07 + nudge.pitch };
  }
  if (/parietal/.test(t)) {
    return { yaw: -1.12 * flip + flipAdd + nudge.yaw * 0.4, pitch: 0.18 + nudge.pitch };
  }
  if (LATERAL_TARGET_RE.test(t)) {
    return { yaw: 1.24 * flip + flipAdd + nudge.yaw * 0.5, pitch: 0.06 + nudge.pitch };
  }
  if (SUPERIOR_PITCH_RE.test(t)) {
    return { yaw: -0.46 * flip + flipAdd + nudge.yaw, pitch: 0.28 + nudge.pitch * 0.5 };
  }
  if (INFERIOR_PITCH_RE.test(t)) {
    return { yaw: -0.52 * flip + flipAdd + nudge.yaw, pitch: -0.14 + nudge.pitch * 0.4 };
  }
  if (/sphenoid|ethmoid|atlas|axis|concha|lacrimal|trochlear|abducens|oculomotor|ophthalmic|maxillary|mandibular/.test(t)) {
    return { yaw: -0.58 * flip + flipAdd + nudge.yaw, pitch: 0.13 + nudge.pitch };
  }
  if (ANTERIOR_TARGET_RE.test(t)) {
    return { yaw: -0.24 * flip + flipAdd + nudge.yaw * 0.7, pitch: 0.04 + nudge.pitch };
  }
  // Frontal / default front-left 3/4 view matching recording with slight per-part camera angle change
  return { yaw: -0.42 * flip + flipAdd + nudge.yaw, pitch: 0.05 + nudge.pitch };
};

const makeStriatedMuscleShader = (dimmed = false) =>
  new THREE.ShaderMaterial({
    uniforms: {
      uDim: { value: dimmed ? 0.55 : 1.0 },
    },
    vertexShader: `
      varying vec3 vLocal;
      varying vec3 vWorldNormal;
      varying vec3 vViewDir;
      void main() {
        vLocal = position;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform float uDim;
      varying vec3 vLocal;
      varying vec3 vWorldNormal;
      varying vec3 vViewDir;

      float hash(vec3 p) {
        p = fract(p * 0.3183099 + 0.1);
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }

      void main() {
        // 3D striated muscle fibers independent of UV coordinates
        float fiberA = sin(vLocal.x * 68.0 + vLocal.z * 32.0 + sin(vLocal.y * 18.0) * 1.4);
        float fiberB = sin(vLocal.x * 135.0 - vLocal.y * 42.0);
        float grain = hash(floor(vLocal * 48.0)) * 0.16;
        float striation = clamp(0.5 + 0.32 * fiberA + 0.18 * fiberB + grain, 0.0, 1.0);

        vec3 deepRed = vec3(0.42, 0.05, 0.06);
        vec3 brightRed = vec3(0.78, 0.14, 0.14);
        vec3 baseCol = mix(deepRed, brightRed, striation);

        vec3 n = normalize(vWorldNormal);
        float key = max(dot(n, normalize(vec3(0.45, 0.65, 0.75))), 0.0);
        float fill = max(dot(n, normalize(vec3(-0.6, 0.2, 0.5))), 0.0);
        float rim = pow(1.0 - abs(dot(n, normalize(vViewDir))), 2.2);
        float spec = pow(max(dot(reflect(-normalize(vec3(0.45, 0.65, 0.75)), n), normalize(vViewDir)), 0.0), 18.0);

        vec3 col = baseCol * (0.48 + key * 0.75 + fill * 0.22);
        col += vec3(0.95, 0.78, 0.74) * spec * 0.22;
        col += vec3(0.85, 0.25, 0.25) * rim * 0.18;

        gl_FragColor = vec4(col, uDim);
      }
    `,
    transparent: dimmed,
    depthWrite: !dimmed,
    side: THREE.DoubleSide,
  });

const isNerveStructure = (meshName: string, modelUrl: string) => {
  const n = meshName.toLowerCase();
  const u = modelUrl.toLowerCase();
  const nonNerveParenchyma =
    /brain|lobe|gyrus|cerebell|vermis|hippocamp|amygdal|caudate|collicul|pineal|pituitary|ventricle|callosum|fornix|thalamus|hypothalamus|peduncle|pons|medulla|pyramid|substantia|white_matter|gray_matter|central_canal|filum_terminale|sclera|cornea|iris|pupil|labyrinth|cochlear_duct|ampulla|common_membranous_limb|tensor_tympani|muscle|gland|arter|vein/.test(
      n,
    );
  if (nonNerveParenchyma) return false;
  return u.includes("nerve") || u.includes("nervous") || /nerve|plexus|ganglion|chorda_tympani|sympathetic|autonomic|ramus|rami/.test(n);
};

const getSoftTissueBaseColor = (meshName: string, modelUrl: string): { color: string; emissive: string; roughness: number } => {
  const n = meshName.toLowerCase();
  const u = modelUrl.toLowerCase();
  if (/meniscus|labrum|nucleus_pulposus|end_plate|interpubic_disc|articular_disc|cartilage/.test(n)) {
    if (/nucleus_pulposus/.test(n)) return { color: "#bae6fd", emissive: "#0c4a6e", roughness: 0.28 };
    return { color: "#cdd7e3", emissive: "#1e3a5f", roughness: 0.34 };
  }
  if (/valve|chordae|fibrous|tendon|aponeurosis|tendinous|fascia|ligament|membrane|retinaculum|capsule|conus_elasticus/.test(n)) {
    return { color: "#e6e0d4", emissive: "#1c1915", roughness: 0.42 };
  }
  if (/muscle/.test(n) && !/heart/.test(u)) {
    if (/gland/.test(n)) return { color: "#d49a6a", emissive: "#382210", roughness: 0.48 };
    return { color: "#a61c22", emissive: "#2b0406", roughness: 0.44 };
  }
  if (u.includes("muscular") || u.includes("muscle")) {
    if (/sclera/.test(n)) return { color: "#f1f5f9", emissive: "#1e293b", roughness: 0.25 };
    if (/cornea|iris/.test(n)) return { color: "#3b82f6", emissive: "#0f2952", roughness: 0.25 };
    if (/pupil/.test(n)) return { color: "#09090b", emissive: "#000000", roughness: 0.2 };
    if (/gland/.test(n)) return { color: "#d49a6a", emissive: "#382210", roughness: 0.48 };
    return { color: "#a61c22", emissive: "#2b0406", roughness: 0.44 };
  }
  if (u.includes("nerve") || u.includes("nervous") || u.includes("organ") || u.includes("central-nervous")) {
    if (/ventricle|central_canal/.test(n)) return { color: "#38bdf8", emissive: "#0c4a6e", roughness: 0.25 };
    if (/callosum|fornix|thalamus|hypothalamus|peduncle|pons|medulla|pyramid|white_matter|filum_terminale/.test(n)) {
      return { color: "#efe6d8", emissive: "#3b3226", roughness: 0.44 };
    }
    if (/lobe|gyrus|cerebell|vermis|hippocamp|amygdal|caudate|collicul|pineal|gray_matter|substantia/.test(n)) {
      return { color: "#dc9b92", emissive: "#471c19", roughness: 0.52 };
    }
    if (/bony_labyrinth/.test(n)) return { color: "#ebe1c9", emissive: "#362c1c", roughness: 0.44 };
    if (/cochlear_duct|ampulla|common_membranous_limb/.test(n)) return { color: "#d97c6e", emissive: "#3d1814", roughness: 0.4 };
    if (/tensor_tympani/.test(n)) return { color: "#a61c22", emissive: "#2b0406", roughness: 0.44 };
    if (/sclera/.test(n)) return { color: "#f1f5f9", emissive: "#1e293b", roughness: 0.28 };
    if (/cornea|iris/.test(n)) return { color: "#3b82f6", emissive: "#0f2952", roughness: 0.24 };
    if (/pupil/.test(n)) return { color: "#09090b", emissive: "#000000", roughness: 0.2 };
    return { color: "#ffd400", emissive: "#ca8a04", roughness: 0.28 };
  }
  if (u.includes("integumentary")) {
    if (/sclera/.test(n)) return { color: "#f8fafc", emissive: "#1e293b", roughness: 0.24 };
    if (/cornea/.test(n)) return { color: "#bae6fd", emissive: "#0c4a6e", roughness: 0.14 };
    if (/iris/.test(n)) return { color: "#2563eb", emissive: "#0f2952", roughness: 0.24 };
    if (/pupil/.test(n)) return { color: "#09090b", emissive: "#000000", roughness: 0.2 };
    if (/gland/.test(n)) return { color: "#d49a6a", emissive: "#382210", roughness: 0.46 };
    return { color: "#e4b29f", emissive: "#36201a", roughness: 0.5 };
  }
  if (u.includes("arter")) {
    return { color: "#c81e28", emissive: "#3d060a", roughness: 0.36 };
  }
  if (u.includes("vein") || u.includes("venous")) {
    if (/heart|atrium|ventricle|septum|pectinate|conus|papillary|trabecul/.test(n)) {
      return { color: "#b3242b", emissive: "#38070a", roughness: 0.42 };
    }
    if (/portal|splenic_vein|mesenteric_vein|gastric_vein/.test(n)) {
      return { color: "#7c3aed", emissive: "#2e1065", roughness: 0.36 };
    }
    return { color: "#2563eb", emissive: "#0a1f52", roughness: 0.36 };
  }
  if (u.includes("urogenital")) {
    if (/kidney|renal_cortex|renal_pyramid|renal_column|capsule/.test(n)) return { color: "#9d4347", emissive: "#2e0d10", roughness: 0.44 };
    if (/renal_pelvis|calices|ureter/.test(n)) return { color: "#d4a373", emissive: "#3a2512", roughness: 0.44 };
    if (/bladder|urethra|detrusor|trigone/.test(n)) return { color: "#c47a74", emissive: "#331412", roughness: 0.44 };
    if (/prostate|testis|epididymis|seminal|ductus_deferens|tunica/.test(n)) return { color: "#c89a84", emissive: "#362018", roughness: 0.46 };
    return { color: "#b86e66", emissive: "#301210", roughness: 0.45 };
  }
  if (u.includes("endocrine")) {
    return { color: "#c9856b", emissive: "#381c12", roughness: 0.45 };
  }
  if (u.includes("lymphatic")) {
    if (/spleen/.test(n)) return { color: "#7c1d2b", emissive: "#29050a", roughness: 0.44 };
    if (/thymus/.test(n)) return { color: "#d4a373", emissive: "#3a2512", roughness: 0.48 };
    if (/tonsil/.test(n)) return { color: "#d9776e", emissive: "#381412", roughness: 0.46 };
    return { color: "#65a30d", emissive: "#1a2e05", roughness: 0.38 };
  }
  if (u.includes("peritoneum")) {
    if (/omental/.test(n)) return { color: "#f3cc6c", emissive: "#4a380c", roughness: 0.44 };
    return { color: "#e8e0cc", emissive: "#383020", roughness: 0.42 };
  }
  if (u.includes("digestive")) {
    if (/salivary|parotid|submandibular|sublingual/.test(n)) return { color: "#d8a45c", emissive: "#3b260c", roughness: 0.46 };
    if (/liver|lobe_of_liver|caudate|quadrate/.test(n)) return { color: "#7d292d", emissive: "#290709", roughness: 0.44 };
    if (/gallbladder|bile|cystic|hepatic_duct/.test(n)) return { color: "#3f7d47", emissive: "#0c2610", roughness: 0.38 };
    if (/pancreas|pancreatic/.test(n)) return { color: "#d8a45c", emissive: "#3b260c", roughness: 0.48 };
    return { color: "#d4837c", emissive: "#331412", roughness: 0.46 };
  }
  if (u.includes("pleura")) {
    return { color: "#93c5fd", emissive: "#1e3a8a", roughness: 0.36 };
  }
  if (u.includes("respiratory")) {
    return { color: "#d4837c", emissive: "#331412", roughness: 0.46 };
  }
  return { color: "#ebe2ce", emissive: "#2d261a", roughness: 0.48 };
};

const makeSoftTissueMaterial = (
  origMat: THREE.Material | THREE.Material[] | undefined,
  meshName: string,
  modelUrl: string,
  opts: { mode: "active" | "context" | "ghost"; dimmed: boolean; theme: "light" | "dark"; isTarget?: boolean; accent?: "gold" | "crimson" | "ember" },
): THREE.Material => {
  const base = Array.isArray(origMat) ? origMat[0] : origMat;
  const hasTexture = Boolean(
    base && (base instanceof THREE.MeshStandardMaterial || base instanceof THREE.MeshPhysicalMaterial) && base.map,
  );
  const sys = getSoftTissueBaseColor(meshName, modelUrl);
  const isNerve = isNerveStructure(meshName, modelUrl);

  // Cornea must ALWAYS render as transparent optical dome so iris & pupil remain visible underneath
  if (/cornea/i.test(meshName)) {
    const highlighted = Boolean(opts.isTarget && opts.mode === "active" && !opts.dimmed);
    return new THREE.MeshPhysicalMaterial({
      color: highlighted ? "#bae6fd" : opts.theme === "dark" ? "#bae6fd" : "#e0f2fe",
      emissive: highlighted ? "#38bdf8" : "#000000",
      emissiveIntensity: highlighted ? 0.36 : 0,
      roughness: 0.06,
      metalness: 0.02,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
      transparent: true,
      opacity: opts.dimmed ? 0.06 : highlighted ? 0.44 : opts.mode === "ghost" ? 0.08 : 0.14,
      depthWrite: false,
      side: THREE.FrontSide,
    });
  }

  if (opts.accent === "ember") {
    if (opts.isTarget) {
      return new THREE.MeshStandardMaterial({
        color: "#ff7236",
        emissive: "#ea580c",
        emissiveIntensity: 0.72,
        roughness: 0.32,
        metalness: 0.04,
        side: THREE.DoubleSide,
      });
    }
    return new THREE.MeshPhysicalMaterial({
      color: "#4d79d6",
      emissive: "#1e3a8a",
      emissiveIntensity: 0.16,
      roughness: 0.48,
      metalness: 0.04,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
  }

  // Use embedded Z-Anatomy color + normal textures directly on active/solid soft tissues
  if (hasTexture && (base instanceof THREE.MeshStandardMaterial || base instanceof THREE.MeshPhysicalMaterial)) {
    if (opts.mode === "active") {
      const cloned = base.clone();
      cloned.side = THREE.DoubleSide;
      // Vivid golden tint for nerves; neutral white preserves striated red muscles & white tendons
      cloned.color = new THREE.Color(isNerve ? (opts.isTarget ? "#ffe61a" : "#ffd000") : "#ffffff");
      if (cloned.normalMap) {
        cloned.normalScale = new THREE.Vector2(1.55, 1.55);
      }
      cloned.roughness = isNerve ? 0.3 : 0.44;
      cloned.metalness = 0.02;
      cloned.emissive = new THREE.Color(isNerve ? "#d97706" : sys.emissive);
      cloned.emissiveIntensity = opts.dimmed ? 0.04 : opts.isTarget ? (isNerve ? 0.46 : 0.22) : isNerve ? 0.28 : 0.1;
      cloned.transparent = opts.dimmed;
      cloned.opacity = opts.dimmed ? 0.28 : 1;
      cloned.depthWrite = !opts.dimmed;
      return cloned;
    }

    // In Lesson Step 1-2 ('ghost'), keep real striated muscle & airway textures visible in translucent X-ray over ghost bones
    if (opts.mode === "ghost") {
      const cloned = base.clone();
      cloned.side = THREE.DoubleSide;
      cloned.color = new THREE.Color(isNerve ? "#facc15" : "#ffffff");
      if (cloned.normalMap) {
        cloned.normalScale = new THREE.Vector2(1.4, 1.4);
      }
      cloned.roughness = isNerve ? 0.34 : 0.48;
      cloned.metalness = 0.02;
      cloned.emissive = new THREE.Color(isNerve ? "#ca8a04" : sys.emissive);
      cloned.emissiveIntensity = isNerve ? 0.24 : 0.08;
      cloned.transparent = true;
      cloned.opacity = opts.dimmed ? 0.16 : 0.72;
      cloned.depthWrite = true;
      return cloned;
    }

    // Muted translucent context during single-structure quiz/explore so the active striated muscle pops cleanly
    const isMuscle = /muscular|muscle/i.test(modelUrl);
    const contextTint =
      opts.theme === "light"
        ? isMuscle
          ? "#cab8b3"
          : isNerve
            ? "#dfd18c"
            : "#c7c1b8"
        : isMuscle
          ? "#8b7070"
          : isNerve
            ? "#8c7d42"
            : "#7a8290";
    return new THREE.MeshPhysicalMaterial({
      color: contextTint,
      roughness: 0.65,
      metalness: 0.02,
      transparent: true,
      opacity: opts.dimmed ? 0.03 : opts.theme === "light" ? 0.13 : 0.08,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
  }

  const isMuscleBelly =
    /muscular|muscle/i.test(modelUrl) && !/aponeurosis|tendinous|tendon|fascia|ligament|gland|sclera|iris|pupil/i.test(meshName);
  if (isMuscleBelly && opts.mode === "active") {
    return makeStriatedMuscleShader(opts.dimmed);
  }

  const mutedContextColor =
    opts.theme === "light"
      ? isMuscleBelly
        ? "#cab8b3"
        : isNerve
          ? "#dfd18c"
          : "#c9c4bc"
      : isMuscleBelly
        ? "#8b7070"
        : isNerve
          ? "#8c7d42"
          : "#7e8591";

  const activeColor = isNerve
    ? opts.isTarget
      ? "#ffe21a"
      : opts.theme === "light"
        ? "#facc15"
        : "#fde047"
    : sys.color;
  const activeEmissive = isNerve ? (opts.isTarget ? "#eab308" : "#b45309") : sys.emissive;
  const activeEmissiveIntensity = opts.dimmed
    ? 0.08
    : isNerve
      ? opts.isTarget
        ? 0.56
        : 0.34
      : opts.isTarget
        ? 0.34
        : 0.22;

  return new THREE.MeshStandardMaterial({
    color: opts.mode === "active" ? activeColor : mutedContextColor,
    emissive: opts.mode === "active" ? activeEmissive : isNerve && opts.mode === "ghost" ? "#a16207" : "#000000",
    emissiveIntensity: opts.mode === "active" ? activeEmissiveIntensity : isNerve && opts.mode === "ghost" ? 0.16 : 0,
    roughness: opts.mode === "active" ? sys.roughness : 0.68,
    metalness: 0.03,
    transparent: opts.mode !== "active" || opts.dimmed,
    opacity:
      opts.mode === "active"
        ? opts.dimmed
          ? 0.28
          : 1
        : opts.mode === "ghost"
          ? opts.dimmed
            ? 0.04
            : opts.theme === "light"
              ? isNerve
                ? 0.34
                : 0.22
              : isNerve
                ? 0.22
                : 0.14
          : opts.dimmed
            ? 0.03
            : opts.theme === "light"
              ? 0.14
              : 0.09,
    depthWrite: opts.mode === "active" && !opts.dimmed,
    side: THREE.DoubleSide,
  });
};

const makeIvoryMaterial = (dimmed = false, theme: "light" | "dark" = "light", accent: "gold" | "crimson" | "ember" = "gold") =>
  new THREE.MeshStandardMaterial({
    color:
      accent === "ember"
        ? "#ff6b2b"
        : accent === "crimson"
          ? "#c92a35"
          : theme === "light"
            ? dimmed
              ? "#dfd2a6"
              : "#f6c954"
            : dimmed
              ? "#8f8878"
              : "#fde08d",
    roughness: accent === "ember" ? 0.34 : accent === "crimson" ? 0.42 : 0.44,
    metalness: 0.03,
    emissive:
      accent === "ember"
        ? "#ea580c"
        : accent === "crimson"
          ? "#5c0b12"
          : theme === "light"
            ? dimmed
              ? "#6b5514"
              : "#a16207"
            : dimmed
              ? "#1f1c16"
              : "#854d0e",
    emissiveIntensity: accent === "ember" ? 0.68 : accent === "crimson" ? 0.25 : dimmed ? 0.14 : 0.32,
    transparent: dimmed,
    opacity: dimmed ? 0.48 : 1,
    side: THREE.DoubleSide,
  });

const makeSolidClayMaterial = (theme: "light" | "dark" = "light") =>
  new THREE.MeshStandardMaterial({
    color: theme === "light" ? "#d6d3cb" : "#646973",
    roughness: 0.58,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

const makeGhostMaterial = (dimmed = false, ultraFaint = false, theme: "light" | "dark" = "light", accent: "gold" | "crimson" | "ember" = "gold") =>
  new THREE.MeshPhysicalMaterial({
    color: accent === "ember" ? "#4d79d6" : theme === "light" ? "#d6d3cb" : "#9aa3b2",
    emissive: accent === "ember" ? "#1e3a8a" : "#000000",
    emissiveIntensity: accent === "ember" ? 0.14 : 0,
    roughness: 0.5,
    metalness: 0.02,
    transparent: true,
    opacity:
      accent === "ember"
        ? ultraFaint
          ? 0.09
          : 0.17
        : theme === "light"
          ? ultraFaint
            ? 0.06
            : dimmed
              ? 0.12
              : 0.22
          : ultraFaint
            ? 0.03
            : dimmed
              ? 0.06
              : 0.14,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

let cachedShadowTex: THREE.CanvasTexture | null = null;
const getGroundShadowTexture = () => {
  if (cachedShadowTex) return cachedShadowTex;
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 124);
  grad.addColorStop(0, "rgba(0, 0, 0, 0.22)");
  grad.addColorStop(0.55, "rgba(0, 0, 0, 0.08)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  cachedShadowTex = new THREE.CanvasTexture(c);
  return cachedShadowTex;
};

function GroundShadow({ position = [0, -1.25, 0], scale = 2.4 }: { position?: [number, number, number]; scale?: number }) {
  const tex = useMemo(() => getGroundShadowTexture(), []);
  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, 0]} scale={[scale, scale * 0.65, 1]}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial map={tex} transparent depthWrite={false} opacity={0.85} />
    </mesh>
  );
}

function ViewerLoader({ theme = "light" }: { theme?: "light" | "dark" }) {
  const { progress } = useProgress();
  const isDark = theme === "dark";
  return (
    <Html center>
      <div
        role="status"
        aria-live="polite"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 10,
          padding: "10px 16px",
          borderRadius: 999,
          background: isDark ? "rgba(15, 23, 42, 0.88)" : "rgba(255, 255, 255, 0.94)",
          color: isDark ? "#f8fafc" : "#0f172a",
          border: `1px solid ${isDark ? "rgba(148,163,184,0.28)" : "rgba(15,23,42,0.12)"}`,
          boxShadow: "0 10px 30px rgba(0,0,0,0.16)",
          fontSize: 12,
          fontWeight: 600,
          letterSpacing: "0.04em",
          whiteSpace: "nowrap",
        }}
      >
        <span
          style={{
            width: 14,
            height: 14,
            borderRadius: "50%",
            border: `2px solid ${isDark ? "rgba(255,255,255,0.22)" : "rgba(15,23,42,0.18)"}`,
            borderTopColor: "#0d9488",
            display: "inline-block",
            animation: "spin 0.8s linear infinite",
          }}
        />
        <span>{Math.round(progress)}% · Loading 3D anatomy</span>
      </div>
    </Html>
  );
}

function CameraLockedPreview({ children }: { children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  const { camera } = useThree();
  useFrame(() => {
    if (!ref.current) return;
    ref.current.position.copy(camera.position);
    ref.current.quaternion.copy(camera.quaternion);
  });
  return <group ref={ref}>{children}</group>;
}

function DustBurst({ active, sourceWrapper, target, unitId }: { active: boolean; sourceWrapper?: THREE.Group; target?: string; unitId?: string }) {
  const pointsRef = useRef<THREE.Points>(null);
  const ageRef = useRef(0);
  const COUNT = 1600;

  const { positions, velocities } = useMemo(() => {
    const pos = new Float32Array(COUNT * 3);
    const vel = new Float32Array(COUNT * 3);
    if (!active || !sourceWrapper || !target) return { positions: pos, velocities: vel };

    sourceWrapper.updateMatrixWorld(true);
    const invWrapper = new THREE.Matrix4().copy(sourceWrapper.matrixWorld).invert();
    const collected: THREE.Vector3[] = [];
    const tmp = new THREE.Vector3();

    sourceWrapper.traverse((child) => {
      if (!(child instanceof THREE.Mesh) || !child.visible) return;
      if (!matchesTarget(child.name, target, unitId)) return;
      const geom = child.geometry as THREE.BufferGeometry | undefined;
      const attr = geom?.getAttribute("position");
      if (!attr || attr.count === 0) return;
      const step = Math.max(1, Math.floor(attr.count / 450));
      for (let i = 0; i < attr.count; i += step) {
        tmp.fromBufferAttribute(attr, i).applyMatrix4(child.matrixWorld).applyMatrix4(invWrapper);
        collected.push(tmp.clone());
      }
    });

    const center = new THREE.Vector3();
    if (collected.length > 0) {
      for (const v of collected) center.add(v);
      center.divideScalar(collected.length);
    }

    for (let i = 0; i < COUNT; i++) {
      if (collected.length > 0) {
        const p = collected[i % collected.length];
        const jx = (Math.random() - 0.5) * 0.03;
        const jy = (Math.random() - 0.5) * 0.03;
        const jz = (Math.random() - 0.5) * 0.03;
        pos[i * 3] = p.x + jx;
        pos[i * 3 + 1] = p.y + jy;
        pos[i * 3 + 2] = p.z + jz;

        const dx = p.x - center.x + (Math.random() - 0.5) * 0.25;
        const dy = p.y - center.y + 0.35 + Math.random() * 0.65;
        const dz = p.z - center.z + (Math.random() - 0.5) * 0.25;
        const speed = 1.1 + Math.random() * 1.9;
        vel[i * 3] = dx * speed + (Math.random() - 0.5) * 0.45;
        vel[i * 3 + 1] = dy * speed * 0.75;
        vel[i * 3 + 2] = dz * speed + (Math.random() - 0.5) * 0.45;
      } else {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const r = 0.2 + Math.random() * 0.35;
        pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        pos[i * 3 + 1] = r * Math.cos(phi);
        pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
        vel[i * 3] = pos[i * 3] * (1.2 + Math.random() * 1.4);
        vel[i * 3 + 1] = pos[i * 3 + 1] * 1.1 + 0.8 + Math.random() * 0.9;
        vel[i * 3 + 2] = pos[i * 3 + 2] * (1.2 + Math.random() * 1.4);
      }
    }
    return { positions: pos, velocities: vel };
  }, [active, sourceWrapper, target, unitId]);

  useEffect(() => {
    if (!active || !pointsRef.current) return;
    ageRef.current = 0;
    const attr = pointsRef.current.geometry.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < positions.length; i++) attr.array[i] = positions[i];
    attr.needsUpdate = true;
  }, [active, positions]);

  useFrame((_, delta) => {
    if (!active || !pointsRef.current) return;
    ageRef.current += delta;
    const attr = pointsRef.current.geometry.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < attr.count; i++) {
      attr.array[i * 3] += velocities[i * 3] * delta;
      attr.array[i * 3 + 1] += velocities[i * 3 + 1] * delta;
      attr.array[i * 3 + 2] += velocities[i * 3 + 2] * delta;
      velocities[i * 3 + 1] -= 0.25 * delta; // gentle sand drift
    }
    attr.needsUpdate = true;
    const mat = pointsRef.current.material as THREE.PointsMaterial;
    mat.opacity = Math.max(0, 0.95 - ageRef.current * 1.35);
  });

  if (!active) return null;
  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={COUNT} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.028} color="#fde68a" transparent opacity={0.95} depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}

function SkullInstance({
  scene,
  ghostScene,
  modelUrl,
  unitId,
  allowedTargets,
  target,
  xrayMode = "highlight",
  theme = "light",
  highlightColor = "gold",
  layout,
  round = 1,
  viewFlip = 0,
  position,
  scale,
  dimmed = false,
  dissolving = false,
  userInteractingRef,
  onPickBone,
  onPickMesh,
}: {
  scene: THREE.Group;
  ghostScene?: THREE.Group | null;
  modelUrl: string;
  unitId?: string;
  allowedTargets?: string[];
  target: string;
  xrayMode?: "ghost" | "solid" | "highlight";
  theme?: "light" | "dark";
  highlightColor?: "gold" | "crimson" | "ember";
  layout: "lesson" | "carousel" | "hero" | "explore";
  round?: 1 | 2 | 3;
  viewFlip?: number;
  position: [number, number, number];
  scale: number;
  dimmed?: boolean;
  dissolving?: boolean;
  userInteractingRef?: React.MutableRefObject<boolean>;
  onPickBone?: (name: string) => void;
  onPickMesh?: (meshName: string, readable: string) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const focusPivotRef = useRef<THREE.Group>(null);
  const hasNeckOrBodyTargets = Boolean(
    allowedTargets?.some((t) =>
      /Sternocleidomastoid|Omohyoid|Sternohyoid|Thyrohyoid|Platysma|Scalene|Digastric|Mylohyoid|Cricothyroid|Pharyngeal|Laryng|Parotid|Submandibular|Vocal|Thyroid_Cartilage|Cervical|Spinal_Cord|Skin_Thorax|Skin_Arm|Skin_Leg/i.test(
        t,
      ),
    ),
  );
  const isSkullModel =
    !hasNeckOrBodyTargets &&
    (/\/skull\/|skeleton-head-neck|muscular\/head-and-neck|central-nervous-system|male-integumentary|male-digestive/i.test(modelUrl) ||
      Boolean(allowedTargets?.some((t) => /Nasal|Sinus|Ethmoidal|Agger/i.test(t))));
  const isBoneLayer = /\/skull\/bones\.glb|\/skeleton-|\/skeletal\//i.test(modelUrl);
  const isRegionalMuscular = /regions\/muscular\//i.test(modelUrl);
  const isHeadNeckMuscular = /muscular\/head-and-neck/i.test(modelUrl);

  const isWholeBodyLayer = /male-integumentary|category-01-cartilages|category-02-ligaments/i.test(modelUrl);

  // Auto-detect whether glTF loader already converted Z-up -> Y-up; filter out rigging helpers & stray limbs
  const { wrapper, ghostWrapper } = useMemo(() => {
    const root = new THREE.Group();
    const cloned = cloneRestPoseStaticNode(scene);
    cloned.rotation.set(0, 0, 0);
    root.add(cloned);
    root.updateMatrixWorld(true);

    let hasMedPhysio = false;
    cloned.traverse((child) => {
      if (child instanceof THREE.Mesh && child.name.startsWith("MedPhysio_")) {
        hasMedPhysio = true;
      }
    });

    const isSkullNervesModel = /\/skull\/nerves\.glb/i.test(modelUrl);
    const isSkullMusclesModel = /\/skull\/muscles\.glb/i.test(modelUrl);
    const isIntegumentaryModel = /male-integumentary\.glb/i.test(modelUrl);

    // 1. Hide raw non-MedPhysio duplicate body exports, foreign regional layers, duplicate eyes, unwanted cervical bones on Skull, and enforce allowedTargets whitelist
    cloned.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      if (!child.userData.origMaterial) {
        child.userData.origMaterial = child.material;
      }
      child.userData.isForeignOrDebris = false;
      child.visible = true;
      if (hasMedPhysio && !child.name.startsWith("MedPhysio_")) {
        child.userData.isForeignOrDebris = true;
        child.visible = false;
        return;
      }
      if (isSkullNervesModel && /Arachnoid|Labyrinth|Falx_|Dura_|Tentorium|Cochlear_Duct|Semicircular_Duct|MedPhysio_Eye_|Lacrimal_Gland/i.test(child.name)) {
        child.userData.isForeignOrDebris = true;
        child.visible = false;
        return;
      }
      if ((isRegionalMuscular || isSkullMusclesModel) && /MedPhysio_(Eye|Integumentary)_|Lacrimal_Gland/i.test(child.name)) {
        child.userData.isForeignOrDebris = true;
        child.visible = false;
        return;
      }
      if (!isIntegumentaryModel && /MedPhysio_Integumentary_(Cornea|Iris|Pupil|Sclera|Lacrimal_Gland)/i.test(child.name)) {
        child.userData.isForeignOrDebris = true;
        child.visible = false;
        return;
      }
      if (isBoneLayer && isSkullModel && /Cervical|Atlas|Axis/i.test(child.name)) {
        child.userData.isForeignOrDebris = true;
        child.visible = false;
        return;
      }
      if (allowedTargets && allowedTargets.length > 0) {
        const isAllowed = allowedTargets.some((t) => matchesTarget(child.name, t, unitId));
        if (!isAllowed) {
          child.visible = false;
          return;
        }
      }
      if (isHeadNeckMuscular && /femoris|quadriceps|abdominal_oblique/i.test(child.name)) {
        child.userData.isForeignOrDebris = true;
        child.visible = false;
      }
      if (/muscular\/upper-limb/i.test(modelUrl) && /Extensor_Digitorum_(Brevis|Longus)/i.test(child.name)) {
        child.userData.isForeignOrDebris = true;
        child.visible = false;
      }
    });

    // 2. Determine model-level Y-up orientation excluding foreign/debris nodes so stray full-body nodes don't skew bounds
    const rawBox = new THREE.Box3();
    cloned.traverse((child) => {
      if (child instanceof THREE.Mesh && !child.userData.isForeignOrDebris) {
        rawBox.expandByObject(child);
      }
    });
    const rawSize = rawBox.getSize(new THREE.Vector3());
    const needsRot = !rawBox.isEmpty() && rawSize.z > rawSize.y * 1.15;
    if (needsRot) {
      cloned.rotation.set(-Math.PI / 2, 0, 0);
      root.updateMatrixWorld(true);
    }

    // 3. Filter remaining out-of-region outliers using true Y-up world vertical coordinates (c.y)
    if (isHeadNeckMuscular || /arterial\/thorax-and-heart/i.test(modelUrl)) {
      cloned.traverse((child) => {
        if (!(child instanceof THREE.Mesh) || !child.visible) return;
        const b = new THREE.Box3().setFromObject(child);
        const c = b.getCenter(new THREE.Vector3());
        // Head & neck muscles live at world y > +7.0; any stray inverted/lower-body mesh (y < 7.0) is hidden
        if (isHeadNeckMuscular && c.y < 7.0) {
          child.visible = false;
        }
        // Distal pelvic arterial twigs sit below world y = -4.5
        if (/arterial\/thorax-and-heart/i.test(modelUrl) && c.y < -4.5 && /ductus_deferens|coccygeal|sacral|interlobar_artery_of_kidney|ureteric/i.test(child.name)) {
          child.visible = false;
        }
      });
    }

    // 4. Frame cranium/face cleanly for skull models (excluding cervical spine & lower neck muscles so skull fills viewport cleanly)
    const box = new THREE.Box3();
    cloned.traverse((child) => {
      if (!(child instanceof THREE.Mesh) || !child.visible) return;
      if (isSkullModel && /Cervical|Atlas|Axis|Hyoid|Sternocleidomastoid|Omohyoid|Sternohyoid|Thyrohyoid|Platysma|Scalene|Longus|Intertransversarii|Semispinalis|Splenius|Longissimus|Iliocostalis/i.test(child.name)) {
        return;
      }
      box.expandByObject(child);
    });
    if (box.isEmpty()) {
      cloned.traverse((child) => {
        if (child instanceof THREE.Mesh && child.visible) box.expandByObject(child);
      });
    }
    if (box.isEmpty() && !rawBox.isEmpty()) {
      box.copy(rawBox);
    }

    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    let ghostMaxDim = 0;
    if (ghostScene && !dimmed) {
      const gBox = new THREE.Box3();
      ghostScene.traverse((child) => {
        if (!(child instanceof THREE.Mesh)) return;
        if (isSkullModel && /Cervical|Atlas|Axis|Hyoid/i.test(child.name)) return;
        gBox.expandByObject(child);
      });
      const gSize = gBox.getSize(new THREE.Vector3());
      ghostMaxDim = Math.max(gSize.x, gSize.y, gSize.z) || 0;
    }
    const rawNorm = 2.05 / maxDim;
    const ghostCap = ghostMaxDim > 0 && maxDim < ghostMaxDim * 0.85 ? 2.25 / ghostMaxDim : Infinity;
    // Cap zoom on compact sub-organs so the ghost skeleton stays cleanly bounded inside the viewport
    const normScale = ghostScene && isSkullModel && maxDim < 5.0 ? Math.min(0.58, rawNorm) : Math.min(rawNorm, ghostCap);

    cloned.scale.setScalar(normScale);
    cloned.position.set(-center.x * normScale, -center.y * normScale, -center.z * normScale);
    root.updateMatrixWorld(true);
    cloned.traverse((child) => {
      if (!(child instanceof THREE.Mesh) || !child.visible) return;
      child.userData.wrapperBox = new THREE.Box3().setFromObject(child);
    });

    let gRoot: THREE.Group | null = null;
    if (ghostScene && !dimmed) {
      gRoot = new THREE.Group();
      const gCloned = cloneRestPoseStaticNode(ghostScene);
      gCloned.rotation.set(needsRot ? -Math.PI / 2 : 0, 0, 0);
      gCloned.scale.setScalar(normScale);
      gCloned.position.set(-center.x * normScale, -center.y * normScale, -center.z * normScale);
      const ultra = makeGhostMaterial(dimmed, true, theme, highlightColor);
      gCloned.traverse((child) => {
        if (!(child instanceof THREE.Mesh)) return;
        if (isSkullModel && /Cervical|Atlas|Axis|Hyoid/i.test(child.name)) {
          child.visible = false;
          return;
        }
        child.renderOrder = 0;
        child.material = ultra;
      });
      gRoot.add(gCloned);
    }
    return { wrapper: root, ghostWrapper: gRoot };
  }, [allowedTargets, dimmed, ghostScene, highlightColor, isBoneLayer, isHeadNeckMuscular, isRegionalMuscular, isSkullModel, modelUrl, scene, theme, unitId]);

  const focusFrame = useMemo(() => {
    const base = getModelYawPitch(target, round, layout, viewFlip);
    const neutral = { offsetX: 0, offsetY: 0, offsetZ: 0, zoom: 1, yaw: base.yaw, pitch: base.pitch };
    if (dimmed || !target || xrayMode !== "highlight") return neutral;

    const entries: { box: THREE.Box3; center: THREE.Vector3; maxDim: number }[] = [];
    wrapper.traverse((child) => {
      if (!(child instanceof THREE.Mesh) || !child.visible) return;
      if (!matchesTarget(child.name, target, unitId)) return;
      const wb = child.userData.wrapperBox as THREE.Box3 | undefined;
      if (!wb || wb.isEmpty()) return;
      const s = wb.getSize(new THREE.Vector3());
      entries.push({ box: wb, center: wb.getCenter(new THREE.Vector3()), maxDim: Math.max(s.x, s.y, s.z) });
    });
    if (entries.length === 0) return neutral;

    const combined = new THREE.Box3();
    let singleMax = 0;
    for (const e of entries) {
      combined.union(e.box);
      if (e.maxDim > singleMax) singleMax = e.maxDim;
    }
    const combSize = combined.getSize(new THREE.Vector3());
    const combMax = Math.max(combSize.x, combSize.y, combSize.z);

    // If matched meshes span Left & Right far apart (e.g. bilateral limb or ear structures), lock onto the camera-facing side cluster
    let focusBox = combined.clone();
    if (combMax > Math.max(0.14, singleMax * 1.95)) {
      let best = entries[0];
      let bestScore = -Infinity;
      for (const e of entries) {
        const zCam = -e.center.x * Math.sin(base.yaw) + e.center.z * Math.cos(base.yaw);
        const score = zCam + (e.center.x >= 0 ? 0.01 : 0);
        if (score > bestScore) {
          bestScore = score;
          best = e;
        }
      }
      const clusterRadius = Math.max(0.42, singleMax * 1.65);
      focusBox = new THREE.Box3();
      for (const e of entries) {
        if (e.center.distanceTo(best.center) <= clusterRadius) {
          focusBox.union(e.box);
        }
      }
      if (focusBox.isEmpty()) focusBox.copy(best.box);
    }

    const fCenter = focusBox.getCenter(new THREE.Vector3());
    const fSize = focusBox.getSize(new THREE.Vector3());
    const fDim = Math.max(fSize.x, fSize.y, fSize.z) || 1;
    const maxZoom = layout === "carousel" ? 2.25 : isWholeBodyLayer ? 3.4 : 2.65;
    const targetFill = isWholeBodyLayer ? 0.96 : 0.68;
    const zoom = THREE.MathUtils.clamp(targetFill / Math.max(fDim, 0.12), 1, maxZoom);
    const blend = zoom > 1.05 ? THREE.MathUtils.clamp((zoom - 1) / 0.45, 0.35, 1) : 0.15;

    // Slight automatic azimuth turn if the structure sits off-center or posterior inside the model
    let extraYaw = 0;
    const tLower = target.toLowerCase();
    if (!POSTERIOR_TARGET_RE.test(tLower) && !LATERAL_TARGET_RE.test(tLower)) {
      if (fCenter.z < -0.14) {
        extraYaw = (fCenter.x >= 0 ? 1 : -1) * 0.42;
      } else if (Math.abs(fCenter.x) > 0.22 && !ANTERIOR_TARGET_RE.test(tLower)) {
        extraYaw = fCenter.x > 0 ? -0.18 : 0.18;
      }
    }
    const flipSign = round === 3 || viewFlip % 2 === 1 ? -1 : 1;
    return {
      offsetX: -fCenter.x * blend,
      offsetY: -fCenter.y * blend,
      offsetZ: -fCenter.z * blend,
      zoom,
      yaw: base.yaw + extraYaw * flipSign,
      pitch: base.pitch,
    };
  }, [dimmed, isWholeBodyLayer, layout, round, target, unitId, viewFlip, wrapper, xrayMode]);

  const dissolveRef = useRef(0);
  const timeRef = useRef(0);
  const slideOffsetRef = useRef(layout === "carousel" && !dimmed ? 0.65 : 0);
  const zoomSmoothRef = useRef(1);

  useLayoutEffect(() => {
    dissolveRef.current = 0;
    if (layout === "carousel" && !dimmed) {
      slideOffsetRef.current = 0.65;
    }
  }, [target, dissolving, layout, dimmed]);

  useLayoutEffect(() => {
    const ivory = makeIvoryMaterial(dimmed, theme, highlightColor);
    const solidClay = makeSolidClayMaterial(theme);
    const ghost = makeGhostMaterial(dimmed, false, theme, highlightColor);
    const neckGhost = makeGhostMaterial(dimmed, true, theme, highlightColor);
    const created: THREE.Material[] = [ivory, solidClay, ghost, neckGhost];
    const isDeepInternalBone =
      /ethmoid|sphenoid|vomer|palatine|inferior_nasal_concha|lacrimal|malleus|incus|stapes|hyoid/i.test(target);
    const tLow = target.toLowerCase();
    const isSolidQuiz = xrayMode === "solid";

    wrapper.traverse((child) => {
      if (!(child instanceof THREE.Mesh) || !child.visible) return;
      child.frustumCulled = true;
      child.userData.rayPassThrough = false;
      const isNeck = isSkullModel && /Cervical|Atlas|Axis/i.test(child.name);
      const origMat = child.userData.origMaterial as THREE.Material | THREE.Material[] | undefined;

      if (!isBoneLayer) {
        const isTarget = matchesTarget(child.name, target, unitId);
        // Pass pointer clicks through transparent cornea unless Cornea itself is the target
        if (/cornea/i.test(child.name) && !isTarget) {
          child.userData.rayPassThrough = true;
        }
        // Make enclosing outer shells translucent in Find it (solid) mode when target lies inside them
        let isEnclosingShell = false;
        if (!isTarget && (isSolidQuiz || xrayMode === "highlight")) {
          const cn = child.name;
          if (/renal_cortex/i.test(tLow) && /Fibrous_Capsule_of_Kidney/i.test(cn)) isEnclosingShell = true;
          else if (
            /pyramid|columns|papilla|minor_calices|major_calices|renal_pelvis|sinus_fat/i.test(tLow) &&
            /(Fibrous_Capsule_of_Kidney|Renal_Cortex)/i.test(cn)
          ) {
            isEnclosingShell = true;
          } else if (/trigone|detrusor/i.test(tLow) && /Urinary_Bladder/i.test(cn)) {
            isEnclosingShell = true;
          } else if (/testis_lobul/i.test(tLow) && /Tunica_Albuginea|Tunica_Vaginalis/i.test(cn)) {
            isEnclosingShell = true;
          } else if (/fibrous_pericardium/i.test(cn) && !/fibrous_pericardium/i.test(tLow)) {
            isEnclosingShell = true;
          } else if (
            /leaflet|chordae|papillary|fossa_ovalis|pectinate|trabecula|septum|conus_arteriosus|valve/i.test(tLow) &&
            /(Right_Atrium|Left_Atrium|Wall_of_Left_Ventricle|Wall_of_Right_Ventricle)/i.test(cn)
          ) {
            isEnclosingShell = true;
          } else if (
            /cochlear_duct|cochlear_nerve|vestibular_nerve|vestibular_ganglion|ampulla|semicircular/i.test(tLow) &&
            /Bony_Labyrinth/i.test(cn)
          ) {
            isEnclosingShell = true;
          } else if (/major_duodenal_papilla/i.test(tLow) && /Duodenum.*Anterior/i.test(cn)) {
            isEnclosingShell = true;
          }
        }

        if (isEnclosingShell) {
          const shellMat = new THREE.MeshPhysicalMaterial({
            color: theme === "light" ? "#cbd5e1" : "#64748b",
            roughness: 0.55,
            metalness: 0.02,
            transparent: true,
            opacity: isSolidQuiz ? 0.16 : 0.11,
            depthWrite: false,
            side: THREE.DoubleSide,
          });
          created.push(shellMat);
          child.userData.rayPassThrough = true;
          child.renderOrder = 1;
          child.material = shellMat;
          return;
        }

        if (xrayMode === "ghost") {
          const mat = makeSoftTissueMaterial(origMat, child.name, modelUrl, { mode: "ghost", dimmed, theme, isTarget, accent: highlightColor });
          created.push(mat);
          child.renderOrder = /cornea/i.test(child.name) ? 4 : 1;
          child.material = mat;
        } else if (xrayMode === "solid" || isTarget) {
          const mat = makeSoftTissueMaterial(origMat, child.name, modelUrl, { mode: "active", dimmed, theme, isTarget, accent: highlightColor });
          created.push(mat);
          child.renderOrder = /cornea/i.test(child.name) ? 4 : isTarget ? 3 : 2;
          child.material = mat;
        } else {
          const mat = makeSoftTissueMaterial(origMat, child.name, modelUrl, { mode: "context", dimmed, theme, isTarget: false, accent: highlightColor });
          created.push(mat);
          child.renderOrder = /cornea/i.test(child.name) ? 4 : 1;
          child.material = mat;
        }
        return;
      }

      const base = Array.isArray(origMat) ? origMat[0] : origMat;
      const hasBoneTexture = Boolean(
        base && (base instanceof THREE.MeshStandardMaterial || base instanceof THREE.MeshPhysicalMaterial) && base.map,
      );

      if (xrayMode === "ghost") {
        child.renderOrder = 1;
        child.material = isNeck ? neckGhost : ghost;
      } else if (xrayMode === "solid") {
        const isTarget = matchesTarget(child.name, target, unitId);
        const isSuperficialSkullCover =
          isSkullModel &&
          isDeepInternalBone &&
          !isTarget &&
          /Frontal_Bone|Parietal_Bone|Temporal_Bone|Occipital_Bone|Zygomatic_Bone|Maxilla|Mandible|Nasal_Bone/i.test(child.name);
        if (isNeck || isSuperficialSkullCover) {
          const coverGhost = makeGhostMaterial(false, false, theme, highlightColor);
          coverGhost.opacity = isNeck ? 0.08 : 0.16;
          created.push(coverGhost);
          child.userData.rayPassThrough = isSuperficialSkullCover;
          child.renderOrder = 1;
          child.material = coverGhost;
        } else if (hasBoneTexture && (base instanceof THREE.MeshStandardMaterial || base instanceof THREE.MeshPhysicalMaterial)) {
          const cloned = base.clone();
          cloned.side = THREE.DoubleSide;
          cloned.color = new THREE.Color("#ece5d5");
          if (cloned.normalMap) cloned.normalScale = new THREE.Vector2(1.25, 1.25);
          cloned.emissive = new THREE.Color("#362b16");
          cloned.emissiveIntensity = 0.12;
          cloned.transparent = dimmed;
          cloned.opacity = dimmed ? 0.32 : 1;
          created.push(cloned);
          child.renderOrder = 2;
          child.material = cloned;
        } else {
          child.renderOrder = 2;
          child.material = ivory;
        }
      } else {
        const isTarget = matchesTarget(child.name, target, unitId);
        child.renderOrder = isTarget ? 3 : 2;
        if (isTarget) {
          if (hasBoneTexture && (base instanceof THREE.MeshStandardMaterial || base instanceof THREE.MeshPhysicalMaterial)) {
            const cloned = base.clone();
            cloned.side = THREE.DoubleSide;
            cloned.color = new THREE.Color(highlightColor === "ember" ? "#ff7236" : highlightColor === "crimson" ? "#de454e" : theme === "dark" ? "#fde047" : "#fae08c");
            if (cloned.normalMap) cloned.normalScale = new THREE.Vector2(1.3, 1.3);
            cloned.emissive = new THREE.Color(highlightColor === "ember" ? "#ea580c" : highlightColor === "crimson" ? "#5c0b12" : theme === "dark" ? "#ca8a04" : "#926008");
            cloned.emissiveIntensity = dimmed ? 0.1 : highlightColor === "ember" ? 0.65 : theme === "dark" ? 0.45 : 0.34;
            cloned.transparent = dimmed;
            cloned.opacity = dimmed ? 0.32 : 1;
            created.push(cloned);
            child.material = cloned;
          } else {
            child.material = ivory.clone();
          }
        } else {
          const inactiveMat =
            (layout === "explore" || layout === "hero") && !isDeepInternalBone && highlightColor !== "ember"
              ? solidClay
              : isNeck
                ? neckGhost
                : ghost;
          child.material = inactiveMat;
        }
      }
    });

    return () => {
      created.forEach((m) => m.dispose());
    };
  }, [dimmed, dissolving, highlightColor, isBoneLayer, isSkullModel, layout, modelUrl, round, target, theme, unitId, wrapper, xrayMode]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    if (!dissolving && dissolveRef.current !== 0) {
      dissolveRef.current = 0;
    }
    timeRef.current += delta;
    const t = Math.min(1, delta * 6.5);
    zoomSmoothRef.current = THREE.MathUtils.lerp(zoomSmoothRef.current, focusFrame.zoom, t);

    if (focusPivotRef.current) {
      focusPivotRef.current.position.x = THREE.MathUtils.lerp(focusPivotRef.current.position.x, focusFrame.offsetX, t);
      focusPivotRef.current.position.y = THREE.MathUtils.lerp(focusPivotRef.current.position.y, focusFrame.offsetY, t);
      focusPivotRef.current.position.z = THREE.MathUtils.lerp(focusPivotRef.current.position.z, focusFrame.offsetZ, t);
    }

    const activeScale = scale * zoomSmoothRef.current;
    if (slideOffsetRef.current > 0.001) {
      slideOffsetRef.current = THREE.MathUtils.lerp(slideOffsetRef.current, 0, Math.min(1, delta * 9));
      groupRef.current.position.x = position[0] + slideOffsetRef.current;
      const enterScale = activeScale * (1 - slideOffsetRef.current * 0.25);
      groupRef.current.scale.setScalar(enterScale);
    } else {
      groupRef.current.position.x = position[0];
      groupRef.current.scale.setScalar(activeScale);
    }
    if (!userInteractingRef?.current) {
      const heroIdle = layout === "hero" ? Math.sin(timeRef.current * 0.45) * (xrayMode === "solid" ? 0.32 : 0.14) : 0;
      const targetRotY = xrayMode === "ghost" ? -0.46 + Math.sin(timeRef.current * 0.55) * 0.14 : focusFrame.yaw + heroIdle;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetRotY, Math.min(1, delta * 7));
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, focusFrame.pitch, Math.min(1, delta * 7));
    }

    if (dissolving && !dimmed) {
      dissolveRef.current = Math.min(1, dissolveRef.current + delta * 2.5);
      wrapper.traverse((child) => {
        if (!(child instanceof THREE.Mesh)) return;
        if (!matchesTarget(child.name, target, unitId)) return;
        const mat = child.material;
        if (mat instanceof THREE.MeshStandardMaterial) {
          mat.transparent = true;
          mat.opacity = Math.max(0.04, 1 - dissolveRef.current * 0.94);
          mat.emissive.set("#fff7ed");
          mat.emissiveIntensity = 0.25 + dissolveRef.current * 1.4;
        }
      });
    }
  });

  const handlePointerDown = (event: ThreeEvent<PointerEvent>) => {
    if (!onPickBone && !onPickMesh) return;
    event.stopPropagation();
    const visibleHits = event.intersections.filter(
      (hit): hit is typeof hit & { object: THREE.Mesh } => hit.object instanceof THREE.Mesh && hit.object.visible,
    );
    const chosenMesh =
      visibleHits.find((h) => !h.object.userData.rayPassThrough)?.object ??
      visibleHits[0]?.object ??
      (event.object instanceof THREE.Mesh ? event.object : null);
    if (chosenMesh) {
      const readable = readableName(chosenMesh.name);
      onPickMesh?.(chosenMesh.name, readable);
      onPickBone?.(readable);
    }
  };

  return (
    <group ref={groupRef} position={position} scale={scale}>
      <group ref={focusPivotRef}>
        {ghostWrapper && <primitive object={ghostWrapper} />}
        <primitive object={wrapper} onPointerDown={handlePointerDown} />
        <DustBurst active={Boolean(dissolving && !dimmed)} sourceWrapper={wrapper} target={target} unitId={unitId} />
      </group>
    </group>
  );
}

function GhostLayer({ url, onLoaded }: { url: string; onLoaded: (g: THREE.Group) => void }) {
  const { scene } = useGLTF(url, "/draco/");
  useEffect(() => {
    onLoaded(scene);
  }, [onLoaded, scene]);
  return null;
}

function CarouselScene(props: CarouselViewerProps & { userInteractingRef: React.MutableRefObject<boolean> }) {
  const { scene } = useGLTF(props.modelUrl, "/draco/");
  const ghostGltf = props.ghostSkeletonUrl ? useGLTF(props.ghostSkeletonUrl, "/draco/") : null;
  const ghostScene = ghostGltf?.scene ?? null;
  const { camera, controls, size } = useThree();
  const aspect = size.width / Math.max(1, size.height);
  const isNarrow = size.width < 900;
  const portraitScale = aspect < 1.05 ? Math.min(1.62, 1.08 / Math.max(aspect, 0.58)) : 1;
  void GhostLayer;

  useEffect(() => {
    props.userInteractingRef.current = false;
    const baseZ = (props.layout === "carousel" ? 6.2 : 5.4) * portraitScale;
    camera.position.set(0, 0, baseZ);
    camera.lookAt(0, 0, 0);
    if (controls && "target" in controls) {
      const orbit = controls as unknown as { target: THREE.Vector3; update: () => void };
      orbit.target.set(0, 0, 0);
      orbit.update();
    }
  }, [camera, controls, portraitScale, props.layout, props.modelUrl, props.round, props.target, props.userInteractingRef, props.viewFlip]);

  const theme = props.theme ?? "light";

  if (props.layout === "hero" || props.layout === "explore") {
    return (
      <>
        <SkullInstance
          scene={scene}
          ghostScene={ghostScene}
          modelUrl={props.modelUrl}
          unitId={props.unitId}
          allowedTargets={props.allowedTargets}
          target={props.target}
          xrayMode={props.xrayMode ?? "highlight"}
          highlightColor={props.highlightColor ?? "gold"}
          theme={theme}
          layout={props.layout}
          round={props.round ?? 1}
          viewFlip={props.viewFlip ?? 0}
          position={[0, props.layout === "explore" ? (isNarrow ? 0.24 : 0.15) : 0.05, 0]}
          scale={props.layout === "explore" ? (isNarrow ? 0.84 : 0.92) : 1.04}
          dissolving={props.dissolving}
          userInteractingRef={props.userInteractingRef}
          onPickBone={props.onPickBone}
          onPickMesh={props.onPickMesh}
        />
        {theme === "light" && <GroundShadow position={[0, -1.1, 0]} scale={2.1} />}
      </>
    );
  }

  if (props.layout === "lesson") {
    const lessonPos: [number, number, number] = isNarrow ? [0, 0.56, 0] : [-1.05, 0.04, 0];
    const lessonScale = isNarrow ? 0.72 : 0.86;
    return (
      <>
        <SkullInstance
          scene={scene}
          ghostScene={ghostScene}
          modelUrl={props.modelUrl}
          unitId={props.unitId}
          allowedTargets={props.allowedTargets}
          target={props.target}
          xrayMode={props.xrayMode ?? "highlight"}
          theme={theme}
          layout="lesson"
          round={1}
          position={lessonPos}
          scale={lessonScale}
          userInteractingRef={props.userInteractingRef}
          onPickBone={props.onPickBone}
          onPickMesh={props.onPickMesh}
        />
        {theme === "light" && <GroundShadow position={[lessonPos[0], -1.08, 0]} scale={2.1} />}
      </>
    );
  }

  const sideOffset = isNarrow ? 2.5 : 3.6;
  const sideScale = isNarrow ? 0.24 : 0.34;
  const activeY = isNarrow ? 0.72 : 0.56;
  return (
    <group position={[0, activeY, 0]}>
      {props.prevTarget && !isNarrow && (
        <CameraLockedPreview>
          <SkullInstance
            scene={scene}
            ghostScene={ghostScene}
            modelUrl={props.modelUrl}
            unitId={props.unitId}
            allowedTargets={props.allowedTargets}
            target={props.prevTarget}
            xrayMode="highlight"
            theme={theme}
            layout="carousel"
            round={props.round ?? 1}
            position={[-1.45, -0.52, -4.35]}
            scale={0.34}
            dimmed
          />
        </CameraLockedPreview>
      )}
      <SkullInstance
        scene={scene}
        ghostScene={ghostScene}
        modelUrl={props.modelUrl}
        unitId={props.unitId}
        allowedTargets={props.allowedTargets}
        target={props.target}
        xrayMode="highlight"
        theme={theme}
        layout="carousel"
        round={props.round ?? 1}
        position={[0, 0, 0]}
        scale={isNarrow ? 0.68 : 0.72}
        dissolving={props.dissolving}
        userInteractingRef={props.userInteractingRef}
        onPickBone={props.onPickBone}
        onPickMesh={props.onPickMesh}
      />
      {theme === "light" && <GroundShadow position={[0, -0.98, 0]} scale={1.9} />}
      {props.nextTarget && !isNarrow && (
        <CameraLockedPreview>
          <SkullInstance
            scene={scene}
            ghostScene={ghostScene}
            modelUrl={props.modelUrl}
            unitId={props.unitId}
            allowedTargets={props.allowedTargets}
            target={props.nextTarget}
            xrayMode="highlight"
            theme={theme}
            layout="carousel"
            round={props.round ?? 1}
            position={[1.45, -0.52, -4.35]}
            scale={0.34}
            dimmed
          />
        </CameraLockedPreview>
      )}
    </group>
  );
}

export default function CarouselQuizViewer(props: CarouselViewerProps) {
  const userInteractingRef = useRef(false);

  useEffect(() => {
    if (props.modelUrl) useGLTF.preload(props.modelUrl, "/draco/");
    if (props.ghostSkeletonUrl) useGLTF.preload(props.ghostSkeletonUrl, "/draco/");
    if (props.preloadUrl) useGLTF.preload(props.preloadUrl, "/draco/");
  }, [props.ghostSkeletonUrl, props.modelUrl, props.preloadUrl]);

  return (
    <div
      style={{ width: "100%", height: "100%", position: "relative" }}
      aria-label={`3D anatomy viewer for ${props.target}`}
      onPointerDown={() => {
        userInteractingRef.current = true;
      }}
      onWheel={() => {
        if (props.layout !== "hero") userInteractingRef.current = true;
      }}
    >
      <WebGLErrorBoundary>
        <Canvas
          dpr={[1, 1.75]}
          camera={{ position: [0, 0, props.layout === "lesson" ? 5.4 : 6.2], fov: 32, near: 0.05, far: 1000 }}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        >
          <ambientLight intensity={props.theme === "dark" ? 0.92 : 1.35} />
          <directionalLight position={[4, 6, 5]} intensity={props.theme === "dark" ? 2.2 : 1.9} color="#fffaf0" />
          <directionalLight position={[-5, 2, -4]} intensity={props.theme === "dark" ? 1.15 : 1.0} color={props.theme === "dark" ? "#8ab4f8" : "#e2e8f0"} />
          <pointLight position={[0, -2, 4]} intensity={props.theme === "dark" ? 0.75 : 0.45} color="#f5e6cc" />
          <Suspense fallback={<ViewerLoader theme={props.theme ?? "light"} />}>
            <CarouselScene {...props} userInteractingRef={userInteractingRef} />
          </Suspense>
          <BlenderControls enableZoom={props.layout !== "hero"} />
        </Canvas>
      </WebGLErrorBoundary>
    </div>
  );
}
