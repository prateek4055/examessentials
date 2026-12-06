import { Component, ReactNode, Suspense, useEffect, useMemo, useState } from "react";
import { Canvas, ThreeEvent } from "@react-three/fiber";
import { Bounds, Html, useBounds, useGLTF, useProgress } from "@react-three/drei";
import * as THREE from "three";
import BlenderControls from "./BlenderControls";

const BONE_COLORS: Array<[RegExp, string]> = [
  [/Frontal/i, "#6a8ed8"],
  [/Parietal/i, "#dfb860"],
  [/Temporal/i, "#6eb286"],
  [/Zygomatic/i, "#5ec0c0"],
  [/Maxilla/i, "#cf74a5"],
  [/Mandible/i, "#a5c863"],
  [/Nasal/i, "#e2915f"],
  [/Sphenoid/i, "#8f6bb8"],
  [/Occipital/i, "#da6d79"],
  [/Ethmoid/i, "#63a9d1"],
  [/Lacrimal/i, "#f0a978"],
  [/Palatine/i, "#80b8c9"],
  [/Vomer/i, "#9f82cc"],
  [/Concha/i, "#d88ab8"],
];

const FALLBACK_COLORS = [
  "#79a4df", "#e5bf70", "#79b18e", "#8b70b0", "#74c0c1", "#d184b2",
  "#df9466", "#9eaf61", "#a97ee0", "#df7892", "#6bb0d1", "#edaa7f",
];

const readable = (name: string) =>
  name
    .replace(/^MedPhysio_(Bone_)?/, "")
    .replace(/_[LR]$/, "")
    .replaceAll("_", " ")
    .replace(/\s+/g, " ")
    .trim();

function Loader() {
  const { progress } = useProgress();
  return (
    <Html center>
      <div className="medanat-recall-loader">
        <span>{Math.round(progress)}%</span>
        <small>Loading skull</small>
      </div>
    </Html>
  );
}

class ViewerBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <div className="medanat-webgl-fallback">
        <strong>3D viewer unavailable</strong>
        <span>Try a browser or device with hardware acceleration enabled.</span>
      </div>
    ) : (
      this.props.children
    );
  }
}

export type SkullExploreViewerProps = {
  selectedName?: string;
  onSelect: (name: string) => void;
  explode?: boolean;
  colored?: boolean;
  showLayers?: boolean;
  hiddenNames?: string[];
  isolatedName?: string | null;
  resetKey?: number;
};

function Skull({
  selectedName,
  onSelect,
  explode = false,
  colored = true,
  showLayers = true,
  hiddenNames = [],
  isolatedName = null,
  resetKey = 0,
}: SkullExploreViewerProps) {
  const { scene } = useGLTF("/models/medanat/regions/skeletal/head-neck.glb", "/draco/");
  const model = useMemo(() => scene.clone(true), [scene]);
  const bounds = useBounds();
  const [hovered, setHovered] = useState<string>("");

  // Store original positions and radial directions once
  useEffect(() => {
    const center = new THREE.Box3().setFromObject(model).getCenter(new THREE.Vector3());
    model.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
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
    const materials: THREE.Material[] = [];
    const hiddenSet = new Set(hiddenNames.map((n) => n.toLowerCase()));
    const selLower = selectedName && selectedName !== "Skull" ? selectedName.toLowerCase() : "";

    model.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      const name = readable(child.name);
      const nameLower = name.toLowerCase();
      const isContext = /Cervical|Atlas|Axis|Facet|Tooth|Hyoid/i.test(child.name);

      // Visibility rules
      const isHidden = hiddenSet.has(nameLower) || (!showLayers && isContext);
      const isNotIsolated = Boolean(isolatedName && !nameLower.includes(isolatedName.toLowerCase()));
      child.visible = !isHidden && !isNotIsolated;

      // Explode offset
      if (child.userData.origPos && child.userData.explodeDir) {
        const targetPos = (child.userData.origPos as THREE.Vector3).clone();
        if (explode) {
          targetPos.addScaledVector(child.userData.explodeDir as THREE.Vector3, 0.45);
        }
        child.position.copy(targetPos);
      }

      // Color assignment
      let colorHex = "#94a3b8";
      if (colored) {
        const matched = BONE_COLORS.find(([re]) => re.test(name));
        if (matched) {
          colorHex = matched[1];
        } else {
          const base = name.replace(/ tooth/i, "");
          let hash = 0;
          for (const char of base) hash = (hash * 31 + char.charCodeAt(0)) | 0;
          colorHex = FALLBACK_COLORS[Math.abs(hash) % FALLBACK_COLORS.length];
        }
      }

      const isSelected = Boolean(selLower && nameLower.includes(selLower.replace(/ bone$/i, "")));
      const isHovered = hovered === name;

      const material = new THREE.MeshStandardMaterial({
        color: isContext && !isSelected ? "#cbd5e1" : colorHex,
        roughness: 0.58,
        metalness: 0.02,
        transparent: isContext && !isSelected,
        opacity: isContext && !isSelected ? 0.25 : 1,
        emissive: isSelected ? "#f59e0b" : isHovered ? "#ffffff" : "#000000",
        emissiveIntensity: isSelected ? 0.35 : isHovered ? 0.14 : 0,
      });

      materials.push(material);
      child.material = material;
      child.castShadow = false;
      child.receiveShadow = false;
    });

    return () => {
      materials.forEach((m) => m.dispose());
    };
  }, [model, selectedName, hovered, explode, colored, showLayers, hiddenNames, isolatedName]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      bounds.refresh(model).clip().fit();
    }, 60);
    return () => window.clearTimeout(t);
  }, [bounds, model, resetKey, isolatedName, explode]);

  const pick = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    if (event.object instanceof THREE.Mesh) onSelect(readable(event.object.name));
  };

  return (
    <primitive
      object={model}
      rotation={[-Math.PI / 2, 0, 0]}
      onPointerDown={pick}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        if (e.object instanceof THREE.Mesh) setHovered(readable(e.object.name));
      }}
      onPointerOut={() => setHovered("")}
    />
  );
}

export default function SkullExploreViewer(props: SkullExploreViewerProps) {
  return (
    <div className="ma-explore-canvas">
      <ViewerBoundary>
        <Canvas
          dpr={[1, 1.6]}
          camera={{ position: [0, 0.2, 7.2], fov: 30, near: 0.005, far: 5000 }}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          onPointerMissed={() => props.onSelect("Skull")}
        >
          <ambientLight intensity={2.1} />
          <directionalLight position={[5, 8, 6]} intensity={2.8} />
          <directionalLight position={[-5, 2, -4]} intensity={1.2} color="#b9d6ff" />
          <Suspense fallback={<Loader />}>
            <Bounds fit clip observe margin={1.08}>
              <Skull {...props} />
            </Bounds>
          </Suspense>
          <BlenderControls />
        </Canvas>
      </ViewerBoundary>
    </div>
  );
}
