import { Suspense, useEffect, useMemo, useState } from "react";
import { Canvas, ThreeEvent } from "@react-three/fiber";
import { Bounds, Html, useBounds, useGLTF, useProgress } from "@react-three/drei";
import * as THREE from "three";
import BlenderControls from "./BlenderControls";

export type AnatomySystem =
  | "skeleton"
  | "muscular"
  | "respiratory"
  | "digestive"
  | "urogenital"
  | "endocrine"
  | "lymphatic"
  | "cardiovascular"
  | "nervous";

export type SkeletonRegion = "full" | "head-neck" | "spine-thorax" | "upper-limbs" | "pelvis" | "lower-limbs";

const MODEL_URLS: Record<AnatomySystem, string> = {
  skeleton: "/models/medanat/regions/skeletal/full.glb",
  muscular: "/models/medanat/regions/muscular/full.glb",
  respiratory: "/models/medanat/regions/respiratory/full.glb",
  digestive: "/models/medanat/regions/digestive/full.glb",
  urogenital: "/models/medanat/regions/urogenital/full.glb",
  endocrine: "/models/medanat/regions/endocrine/full.glb",
  lymphatic: "/models/medanat/regions/lymphatic/full.glb",
  cardiovascular: "/models/medanat/regions/arterial/full.glb",
  nervous: "/models/medanat/regions/nervous/full.glb",
};

const SKELETON_REGION_URLS: Record<SkeletonRegion, string> = {
  full: MODEL_URLS.skeleton,
  "head-neck": "/models/medanat/regions/skeletal/head-neck.glb",
  "spine-thorax": "/models/medanat/regions/skeletal/spine-thorax.glb",
  "upper-limbs": "/models/medanat/regions/skeletal/upper-limbs.glb",
  pelvis: "/models/medanat/regions/skeletal/pelvis.glb",
  "lower-limbs": "/models/medanat/regions/skeletal/lower-limbs.glb",
};

const ORGAN_PALETTE = [
  "#e05263", "#5db89c", "#6f8fd8", "#d89c4a", "#9c70c8",
  "#4bb3c9", "#e07a5f", "#81b29a", "#c96f8f", "#7aa0d6",
];

const SYSTEM_NEEDS_BODY_SHELL = new Set<AnatomySystem>([
  "respiratory",
  "digestive",
  "urogenital",
  "endocrine",
  "lymphatic",
  "cardiovascular",
  "nervous",
]);

const SYSTEM_NEEDS_GHOST_SKELETON = new Set<AnatomySystem>([
  "muscular",
  "cardiovascular",
  "nervous",
  "lymphatic",
]);

type AnatomyViewerProps = {
  onSelect?: (name: string) => void;
  system?: AnatomySystem;
  region?: SkeletonRegion;
  modelUrl?: string;
  venousUrl?: string;
  ghostSkeletonUrl?: string;
  targetName?: string;
  selectedName?: string;
  explode?: boolean;
  colored?: boolean;
  showLayers?: boolean;
  hiddenNames?: string[];
  isolatedName?: string | null;
  focusNames?: string[];
  contextOpacity?: number;
  cameraPosition?: [number, number, number];
  showVenousCompanion?: boolean;
  resetKey?: number;
};

const readableName = (name: string) =>
  name
    .replace(/^MedPhysio_(Bone_)?/, "")
    .replace(/_[LR]$/, "")
    .replace(/_/g, " ")
    .replace(/\s+/g, " ")
    .trim();

function LoadingModel() {
  const { progress } = useProgress();
  return (
    <Html center>
      <div className="medanat-model-loader" role="status">
        <span>{Math.round(progress)}%</span>
        <div>
          <i style={{ width: `${progress}%` }} />
        </div>
        <small>Preparing anatomy</small>
      </div>
    </Html>
  );
}

/** Frosted translucent human body silhouette for organ systems */
function BodySilhouetteLayer({ visible }: { visible: boolean }) {
  const { scene } = useGLTF("/models/medanat/regions/integumentary/full.glb", "/draco/");
  const shell = useMemo(() => scene.clone(true), [scene]);

  useEffect(() => {
    const ghostMat = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color("#9aa8ba") },
        uRim: { value: new THREE.Color("#526075") },
      },
      vertexShader: `
        varying vec3 vNormalW;
        varying vec3 vViewW;
        void main() {
          vec4 worldPos = modelMatrix * vec4(position, 1.0);
          vNormalW = normalize(mat3(modelMatrix) * normal);
          vViewW = normalize(cameraPosition - worldPos.xyz);
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform vec3 uRim;
        varying vec3 vNormalW;
        varying vec3 vViewW;
        void main() {
          float facing = abs(dot(normalize(vNormalW), normalize(vViewW)));
          float rim = pow(1.0 - facing, 2.0);
          vec3 col = mix(uColor, uRim, rim * 0.72);
          float alpha = clamp(0.065 + rim * 0.22, 0.04, 0.28);
          gl_FragColor = vec4(col, alpha);
        }
      `,
      side: THREE.DoubleSide,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });

    shell.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      const isSkin = /Hologram_Skin|Skin/i.test(child.name);
      child.visible = visible && isSkin;
      child.material = ghostMat;
      child.renderOrder = 0;
      child.castShadow = false;
      child.receiveShadow = false;
    });

    return () => {
      ghostMat.dispose();
    };
  }, [shell, visible]);

  if (!visible) return null;
  return <primitive object={shell} />;
}

/** Translucent skeleton context so vessels, nerves & muscles are anchored anatomically */
function GhostSkeletonLayer({ visible, url = "/models/medanat/regions/skeletal/full.glb" }: { visible: boolean; url?: string }) {
  const { scene } = useGLTF(url, "/draco/");
  const skeleton = useMemo(() => scene.clone(true), [scene]);

  useEffect(() => {
    const boneMat = new THREE.MeshStandardMaterial({
      color: "#8e9aaf",
      roughness: 0.7,
      metalness: 0.02,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    skeleton.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      child.visible = visible;
      child.material = boneMat;
      child.renderOrder = 1;
      child.castShadow = false;
      child.receiveShadow = false;
    });

    return () => {
      boneMat.dispose();
    };
  }, [skeleton, visible]);

  if (!visible) return null;
  return <primitive object={skeleton} />;
}

/** Venous companion layer for Cardiovascular view (arteries + veins together) */
function VenousCompanionLayer({
  visible,
  url = "/models/medanat/regions/venous/full.glb",
  onSelect,
}: {
  visible: boolean;
  url?: string;
  onSelect?: (name: string) => void;
}) {
  const { scene } = useGLTF(url, "/draco/");
  const veins = useMemo(() => scene.clone(true), [scene]);

  useEffect(() => {
    const veinMat = new THREE.MeshStandardMaterial({
      color: "#3b74d6",
      roughness: 0.48,
      metalness: 0.05,
      side: THREE.DoubleSide,
    });

    veins.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      child.visible = visible;
      child.material = veinMat;
      child.renderOrder = 2;
      child.castShadow = false;
      child.receiveShadow = false;
    });

    return () => {
      veinMat.dispose();
    };
  }, [veins, visible]);

  if (!visible) return null;
  return (
    <primitive
      object={veins}
      onPointerDown={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        if (e.object instanceof THREE.Mesh) onSelect?.(readableName(e.object.name));
      }}
    />
  );
}

function AnatomyModel({
  onSelect,
  system = "skeleton",
  region = "full",
  modelUrl: customModelUrl,
  targetName,
  selectedName,
  explode = false,
  colored = true,
  hiddenNames = [],
  isolatedName = null,
  focusNames = [],
  contextOpacity = 0.14,
  resetKey = 0,
}: AnatomyViewerProps) {
  const modelUrl = customModelUrl || (system === "skeleton" ? SKELETON_REGION_URLS[region] : MODEL_URLS[system]);
  const { scene } = useGLTF(modelUrl, "/draco/");
  const model = useMemo(() => scene.clone(true), [scene]);
  const bounds = useBounds();
  const [selected, setSelected] = useState<THREE.Mesh | null>(null);

  // Store original Blender materials (with textures!) & bounding-box explode vectors once
  useEffect(() => {
    const center = new THREE.Box3().setFromObject(model).getCenter(new THREE.Vector3());
    model.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      if (!child.userData.origMaterial) {
        child.userData.origMaterial = Array.isArray(child.material)
          ? child.material.map((m) => m.clone())
          : child.material.clone();
      }
      if (!child.userData.origPos) {
        child.userData.origPos = child.position.clone();
        const meshCenter = new THREE.Box3().setFromObject(child).getCenter(new THREE.Vector3());
        const dir = meshCenter.sub(center);
        if (dir.lengthSq() < 1e-5) dir.set(0, 1, 0);
        child.userData.explodeDir = dir.normalize();
      }
    });
  }, [model]);

  useEffect(() => {
    const query = (targetName || selectedName || "").toLowerCase().trim();
    if (!query) {
      setSelected(null);
      return;
    }
    const normalized = query.replace(/\s+/g, "_");
    let target: THREE.Mesh | null = null;
    model.traverse((child) => {
      if (!target && child instanceof THREE.Mesh && child.name.toLowerCase().includes(normalized)) {
        target = child;
      }
    });
    setSelected(target);
  }, [model, targetName, selectedName]);

  useEffect(() => {
    const disposables: THREE.Material[] = [];
    const hiddenSet = new Set(hiddenNames.map((n) => n.toLowerCase()));
    const normalizedFocus = focusNames.map((name) => name.toLowerCase().replace(/\b(bone|muscle|artery|vein|nerve|gland|the|of)\b/g, "").replace(/[^a-z0-9]+/g, " ").trim());

    model.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      const name = readableName(child.name);
      const nameLower = name.toLowerCase();
      const comparableName = nameLower.replace(/\b(bone|muscle|artery|vein|nerve|gland|the|of)\b/g, "").replace(/[^a-z0-9]+/g, " ").trim();
      const isFocus = !normalizedFocus.length || normalizedFocus.some((focus) => comparableName.includes(focus) || focus.includes(comparableName));

      const isHidden = hiddenSet.has(nameLower);
      const isNotIsolated = Boolean(isolatedName && !nameLower.includes(isolatedName.toLowerCase()));
      child.visible = !isHidden && !isNotIsolated;

      if (child.userData.origPos && child.userData.explodeDir) {
        const pos = (child.userData.origPos as THREE.Vector3).clone();
        if (explode) pos.addScaledVector(child.userData.explodeDir as THREE.Vector3, 0.45);
        child.position.copy(pos);
      }

      const isSelected = child === selected;

      // For Muscular system when Colour is on, preserve the Blender muscle textures!
      if (system === "muscular" && colored && child.userData.origMaterial) {
        const orig = child.userData.origMaterial;
        const cloned = Array.isArray(orig) ? orig.map((m) => m.clone()) : orig.clone();
        const mats = Array.isArray(cloned) ? cloned : [cloned];
        mats.forEach((m) => {
          disposables.push(m);
          if (m instanceof THREE.MeshStandardMaterial) {
            m.emissive.set(isSelected ? "#ff6b57" : "#000000");
            m.emissiveIntensity = isSelected ? 0.45 : 0;
            m.side = THREE.DoubleSide;
            m.transparent = !isFocus;
            m.opacity = isFocus ? 1 : contextOpacity;
            m.depthWrite = isFocus;
          }
        });
        child.material = cloned;
        child.renderOrder = 2;
        child.castShadow = false;
        child.receiveShadow = false;
        return;
      }

      let colorHex = "#94a3b8";

      if (colored) {
        if (system === "respiratory") {
          colorHex = /Lung|Lobe/i.test(child.name) ? "#d94862" : /Trachea|Bronch|Cartilage|Larynx/i.test(child.name) ? "#5a9bd4" : "#c97a7e";
        } else if (system === "cardiovascular") {
          colorHex = /Heart|Atrium|Ventricle/i.test(child.name) ? "#d63b3b" : "#d93848";
        } else if (system === "nervous") {
          colorHex = /Brain|Cereb|Cortex|Thalam|Hypothalam/i.test(child.name) ? "#f0a960" : "#eab308";
        } else if (system === "endocrine") {
          colorHex = "#8f2424";
        } else if (system === "urogenital") {
          colorHex = "#c77d54";
        } else if (system === "lymphatic") {
          colorHex = "#2da88e";
        } else {
          let hash = 0;
          for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) | 0;
          colorHex = ORGAN_PALETTE[Math.abs(hash) % ORGAN_PALETTE.length];
        }
      }

      const mat = new THREE.MeshStandardMaterial({
        color: colorHex,
        roughness: 0.56,
        metalness: 0.03,
        side: THREE.DoubleSide,
        emissive: isSelected ? "#ff6b57" : "#000000",
        emissiveIntensity: isSelected ? 0.5 : 0,
        transparent: !isFocus,
        opacity: isFocus ? 1 : contextOpacity,
        depthWrite: isFocus,
      });

      disposables.push(mat);
      child.material = mat;
      child.renderOrder = 2;
      child.castShadow = false;
      child.receiveShadow = false;
    });

    return () => {
      disposables.forEach((m) => m.dispose());
    };
  }, [model, selected, colored, system, explode, hiddenNames, isolatedName, focusNames, contextOpacity]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      bounds.refresh(model).clip().fit();
    }, 60);
    return () => window.clearTimeout(t);
  }, [bounds, model, resetKey, isolatedName, explode]);

  const selectStructure = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    const mesh = event.object instanceof THREE.Mesh ? event.object : null;
    setSelected(mesh);
    if (mesh) onSelect?.(readableName(mesh.name));
  };

  return <primitive object={model} onPointerDown={selectStructure} />;
}

export default function AnatomyViewer(props: AnatomyViewerProps) {
  const { system = "skeleton", region = "full", showLayers = true, modelUrl, venousUrl, ghostSkeletonUrl, cameraPosition = [0, 0.2, 7.5], showVenousCompanion = true } = props;
  const isRegionalBody = Boolean(ghostSkeletonUrl && !ghostSkeletonUrl.endsWith("full.glb"));
  const showShell = showLayers && SYSTEM_NEEDS_BODY_SHELL.has(system) && !isRegionalBody;
  const showGhostSkeleton = showLayers && SYSTEM_NEEDS_GHOST_SKELETON.has(system);
  const showVeins = system === "cardiovascular" && showVenousCompanion;

  return (
    <div className="ma-explore-canvas">
      <Canvas
        dpr={[1, 1.6]}
        camera={{ position: cameraPosition, fov: 32, near: 0.005, far: 5000 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        onPointerMissed={() => props.onSelect?.("")}
      >
        <ambientLight intensity={2.1} />
        <directionalLight position={[4, 8, 7]} intensity={2.8} />
        <directionalLight position={[-5, 2, -4]} intensity={1.4} color="#dce9ff" />
        <Suspense fallback={<LoadingModel />}>
          <Bounds fit clip observe margin={1.08}>
            <group rotation={[-Math.PI / 2, 0, 0]}>
              <AnatomyModel key={modelUrl || `${system}-${region}`} {...props} />
              {showVeins && <VenousCompanionLayer visible={showVeins} url={venousUrl} onSelect={props.onSelect} />}
              {showGhostSkeleton && <GhostSkeletonLayer visible={showGhostSkeleton} url={ghostSkeletonUrl} />}
              {showShell && <BodySilhouetteLayer visible={showShell} />}
            </group>
          </Bounds>
        </Suspense>
        <BlenderControls />
      </Canvas>
    </div>
  );
}
