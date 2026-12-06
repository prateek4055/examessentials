import { Component, ReactNode, Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import { Bounds, Html, useBounds, useGLTF, useProgress } from "@react-three/drei";
import * as THREE from "three";
import BlenderControls from "./BlenderControls";
import { QuizMode } from "./medanatCurriculum";

const SKELETAL_PRELOAD_URLS = [
  "/models/medanat/regions/skeletal/head-neck.glb",
  "/models/medanat/regions/skeletal/spine-thorax.glb",
  "/models/medanat/regions/skeletal/upper-limbs.glb",
  "/models/medanat/regions/skeletal/pelvis.glb",
  "/models/medanat/regions/skeletal/lower-limbs.glb",
];

type RegionQuizViewerProps = {
  modelUrl: string;
  target: string;
  palette: "coral" | "gold" | "blue";
  mode?: QuizMode;
  revealed?: boolean;
  dissolving?: boolean;
  preloadUrl?: string;
  wrongPick?: string | null;
  onPickBone?: (name: string) => void;
};

class WebGLErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) {
      return (
        <div className="medanat-webgl-fallback">
          <strong>3D could not start</strong>
          <span>Turn on graphics acceleration in your browser and reload this page.</span>
        </div>
      );
    }
    return this.props.children;
  }
}

const TARGET_COLORS = {
  coral: { low: "#b90d69", mid: "#ff3d2e", high: "#ffbd3e", edge: "#4a168c" },
  gold: { low: "#9b5e17", mid: "#e4ad45", high: "#fff0b2", edge: "#714719" },
  blue: { low: "#143dc8", mid: "#1689ed", high: "#62ddff", edge: "#32248e" },
};

const targetMaterial = (mesh: THREE.Mesh, palette: RegionQuizViewerProps["palette"]) => {
  mesh.geometry.computeBoundingBox();
  const box = mesh.geometry.boundingBox;
  const colors = TARGET_COLORS[palette];
  return new THREE.ShaderMaterial({
    uniforms: {
      uLow: { value: new THREE.Color(colors.low) },
      uMid: { value: new THREE.Color(colors.mid) },
      uHigh: { value: new THREE.Color(colors.high) },
      uEdge: { value: new THREE.Color(colors.edge) },
      uMin: { value: box?.min.clone() ?? new THREE.Vector3(-1, -1, -1) },
      uMax: { value: box?.max.clone() ?? new THREE.Vector3(1, 1, 1) },
    },
    vertexShader: `
      varying vec3 vLocal;
      varying vec3 vWorldNormal;
      varying vec3 vViewDirection;
      void main() {
        vLocal = position;
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        vViewDirection = normalize(cameraPosition - worldPosition.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPosition;
      }
    `,
    fragmentShader: `
      uniform vec3 uLow;
      uniform vec3 uMid;
      uniform vec3 uHigh;
      uniform vec3 uEdge;
      uniform vec3 uMin;
      uniform vec3 uMax;
      varying vec3 vLocal;
      varying vec3 vWorldNormal;
      varying vec3 vViewDirection;
      void main() {
        vec3 span = max(uMax - uMin, vec3(.0001));
        vec3 unit = clamp((vLocal - uMin) / span, 0.0, 1.0);
        float sweep = clamp(unit.z * .62 + unit.y * .28 + unit.x * .10, 0.0, 1.0);
        vec3 gradient = sweep < .54
          ? mix(uLow, uMid, smoothstep(0.0, .54, sweep))
          : mix(uMid, uHigh, smoothstep(.54, 1.0, sweep));
        vec3 normal = normalize(vWorldNormal);
        float key = max(dot(normal, normalize(vec3(.45, -.35, .82))), 0.0);
        float fill = max(dot(normal, normalize(vec3(-.7, .15, .45))), 0.0);
        float rim = pow(1.0 - abs(dot(normal, normalize(vViewDirection))), 2.25);
        float cavity = smoothstep(.05, .82, key * .82 + fill * .28);
        vec3 colour = gradient * (.62 + cavity * .64);
        colour = mix(colour, uEdge, rim * .48);
        colour += uHigh * pow(key, 8.0) * .22;
        gl_FragColor = vec4(colour, 1.0);
      }
    `,
    side: THREE.DoubleSide,
    transparent: false,
    depthWrite: true,
    depthTest: true,
    toneMapped: true,
  });
};

const contextTier = (name: string) => {
  if (/Cervical|Atlas|Axis/.test(name)) return { alpha: 0.31, tint: "#727987" };
  if (/Tooth|Malleus|Incus|Stapes/.test(name)) return { alpha: 0.23, tint: "#8a8f99" };
  if (/Hyoid/.test(name)) return { alpha: 0.38, tint: "#6f7785" };
  if (/Mandible|Maxilla|Zygomatic|Nasal|Lacrimal|Palatine|Vomer|Concha/.test(name)) return { alpha: 0.16, tint: "#7c838e" };
  return { alpha: 0.13, tint: "#858b94" };
};

const contextMaterial = (name: string) => {
  const tier = contextTier(name);
  return new THREE.ShaderMaterial({
    uniforms: {
      uTint: { value: new THREE.Color(tier.tint) },
      uAlpha: { value: tier.alpha },
    },
    vertexShader: `
      varying vec3 vNormalW;
      varying vec3 vViewW;
      varying float vHeight;
      void main() {
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vNormalW = normalize(mat3(modelMatrix) * normal);
        vViewW = normalize(cameraPosition - worldPosition.xyz);
        vHeight = worldPosition.z;
        gl_Position = projectionMatrix * viewMatrix * worldPosition;
      }
    `,
    fragmentShader: `
      uniform vec3 uTint;
      uniform float uAlpha;
      varying vec3 vNormalW;
      varying vec3 vViewW;
      varying float vHeight;
      void main() {
        float facing = abs(dot(normalize(vNormalW), normalize(vViewW)));
        float rim = pow(1.0 - facing, 1.75);
        float surface = pow(facing, 2.4) * .18;
        float band = .92 + .08 * sin(vHeight * .025);
        vec3 colour = mix(uTint * 1.12, vec3(.26, .30, .37), rim * .55);
        float alpha = clamp((uAlpha * (.40 + surface) + rim * .20) * band, .025, .48);
        gl_FragColor = vec4(colour, alpha);
      }
    `,
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: THREE.NormalBlending,
    toneMapped: true,
  });
};

const solidFindMaterial = (name: string, status: "neutral" | "wrong") => {
  const isSecondary = /Cervical|Atlas|Axis|Tooth|Malleus|Incus|Stapes|Facet/.test(name);
  if (status === "wrong") {
    return new THREE.MeshStandardMaterial({
      color: "#ef4444",
      roughness: 0.55,
      metalness: 0.05,
      emissive: "#b91c1c",
      emissiveIntensity: 0.35,
      side: THREE.DoubleSide,
    });
  }
  if (isSecondary) return contextMaterial(name);
  return new THREE.MeshStandardMaterial({
    color: "#7e8691",
    roughness: 0.62,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });
};

function Loader() {
  const { progress } = useProgress();
  return (
    <Html center>
      <div className="medanat-recall-loader" role="status">
        <span>{Math.round(progress)}%</span>
        <small>Preparing 3D anatomy</small>
      </div>
    </Html>
  );
}

const readableName = (name: string) =>
  name
    .replace(/^MedPhysio_(Bone_)?/, "")
    .replace(/_[LR]$/, "")
    .replace(/_/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const matchesTarget = (meshName: string, target: string) =>
  meshName.toLowerCase().includes(target.toLowerCase().replaceAll(" ", "_"));

const getIdealAngles = (target: string, mode: QuizMode): { azimuth: number; polar: number } => {
  const t = target.toLowerCase();
  const flip = mode === "test" ? -1 : 1;
  if (/occipital|calcaneus|scapula|sacrum|coccyx|vertebra|latissimus|trapezius|gluteus|triceps/.test(t)) {
    return { azimuth: Math.PI * 0.92 * flip, polar: Math.PI * 0.46 };
  }
  if (/parietal|temporal|zygomatic|fibula|ilium|ischium|radius|ulna|cuboid/.test(t)) {
    return { azimuth: Math.PI * 0.36 * flip, polar: Math.PI * 0.44 };
  }
  if (/sphenoid|ethmoid|atlas|axis|hyoid|vomer|palatine|lacrimal|concha/.test(t)) {
    return { azimuth: 0.42 * flip, polar: Math.PI * 0.4 };
  }
  if (/scaphoid|lunate|triquetrum|pisiform|trapezium|trapezoid|capitate|hamate|talus|navicular|cuneiform/.test(t)) {
    return { azimuth: -0.35 * flip, polar: Math.PI * 0.42 };
  }
  return { azimuth: 0.24 * flip, polar: Math.PI * 0.48 };
};

function CameraAutoAngle({ target, mode, userInteractingRef }: { target: string; mode: QuizMode; userInteractingRef: React.MutableRefObject<boolean> }) {
  const { camera } = useThree();
  const animRef = useRef<{ active: boolean; elapsed: number; targetAz: number; targetPol: number }>({
    active: false,
    elapsed: 0,
    targetAz: 0.24,
    targetPol: Math.PI * 0.48,
  });

  useEffect(() => {
    const { azimuth, polar } = getIdealAngles(target, mode);
    userInteractingRef.current = false;
    animRef.current = { active: true, elapsed: 0, targetAz: azimuth, targetPol: polar };
  }, [target, mode, userInteractingRef]);

  useFrame((_, delta) => {
    const anim = animRef.current;
    if (!anim.active || userInteractingRef.current) {
      anim.active = false;
      return;
    }
    anim.elapsed += delta;
    if (anim.elapsed > 0.75) {
      anim.active = false;
      return;
    }
    const radius = camera.position.length() || 7.5;
    const desired = new THREE.Vector3(
      radius * Math.sin(anim.targetPol) * Math.sin(anim.targetAz),
      radius * Math.cos(anim.targetPol),
      radius * Math.sin(anim.targetPol) * Math.cos(anim.targetAz),
    );
    camera.position.lerp(desired, Math.min(1, delta * 7));
    camera.lookAt(0, 0, 0);
  });

  return null;
}

function FocusedModel({
  modelUrl,
  target,
  palette,
  mode = "test",
  revealed = false,
  dissolving = false,
  wrongPick = null,
  onPickBone,
}: RegionQuizViewerProps) {
  const { scene } = useGLTF(modelUrl, "/draco/");
  const model = useMemo(() => scene.clone(true), [scene]);
  const bounds = useBounds();
  const dissolveRef = useRef(0);

  useEffect(() => {
    dissolveRef.current = 0;
  }, [target, dissolving]);

  useFrame((_, delta) => {
    if (!dissolving) return;
    dissolveRef.current = Math.min(1, dissolveRef.current + delta * 2.4);
    model.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      if (!matchesTarget(child.name, target)) return;
      const mat = child.material;
      if (mat instanceof THREE.ShaderMaterial && mat.uniforms?.uHigh) {
        mat.transparent = true;
        mat.opacity = Math.max(0.05, 1 - dissolveRef.current * 0.9);
        mat.uniforms.uMid.value.lerp(new THREE.Color("#fffbeb"), Math.min(1, delta * 8));
      }
    });
  });

  useEffect(() => {
    model.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      const previous = child.userData.medAnatMaterial as THREE.Material | undefined;
      previous?.dispose();
      const highlighted = matchesTarget(child.name, target);
      const isWrong = Boolean(wrongPick && matchesTarget(child.name, wrongPick));
      child.frustumCulled = true;

      if (mode === "find") {
        if (highlighted && revealed) {
          child.renderOrder = 3;
          child.material = targetMaterial(child, palette);
        } else {
          child.renderOrder = /Cervical|Atlas|Axis|Tooth/.test(child.name) ? 1 : 2;
          child.material = solidFindMaterial(child.name, isWrong ? "wrong" : "neutral");
        }
        child.userData.medAnatMaterial = child.material;
      } else {
        child.renderOrder = highlighted ? 3 : 1;
        child.material = highlighted ? targetMaterial(child, palette) : contextMaterial(child.name);
        child.userData.medAnatMaterial = child.material;
      }
    });
  }, [mode, model, palette, revealed, target, wrongPick]);

  useEffect(() => {
    const focusTimer = window.setTimeout(() => {
      bounds.refresh(model).clip().fit();
    }, 80);
    return () => window.clearTimeout(focusTimer);
  }, [bounds, model]);

  useEffect(
    () => () => {
      model.traverse((child) => {
        if (child instanceof THREE.Mesh) (child.userData.medAnatMaterial as THREE.Material | undefined)?.dispose();
      });
    },
    [model],
  );

  const handlePointerDown = (event: ThreeEvent<PointerEvent>) => {
    if (mode !== "find" || !onPickBone) return;
    event.stopPropagation();
    if (event.object instanceof THREE.Mesh) {
      onPickBone(readableName(event.object.name));
    }
  };

  return <primitive object={model} rotation={[-Math.PI / 2, 0, 0]} onPointerDown={handlePointerDown} />;
}

export default function RegionQuizViewer(props: RegionQuizViewerProps) {
  const userInteractingRef = useRef(false);

  useEffect(() => {
    SKELETAL_PRELOAD_URLS.forEach((url) => useGLTF.preload(url, "/draco/"));
    if (props.preloadUrl) useGLTF.preload(props.preloadUrl, "/draco/");
  }, [props.preloadUrl]);

  return (
    <div
      className="medanat-recall-canvas"
      aria-label={`Interactive 3D anatomy highlighting ${props.target}`}
      onPointerDown={() => {
        userInteractingRef.current = true;
      }}
      onWheel={() => {
        userInteractingRef.current = true;
      }}
    >
      <WebGLErrorBoundary>
        <Canvas
          dpr={[1, 1.7]}
          camera={{ position: [0, 0.15, 7.5], fov: 30, near: 0.005, far: 5000 }}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        >
          <ambientLight intensity={1.65} />
          <directionalLight position={[6, 8, 6]} intensity={3.4} color="#fff3dc" />
          <directionalLight position={[-7, 3, -4]} intensity={2.1} color="#99c2ff" />
          <pointLight position={[0, 0, 5]} intensity={1.6} color="#ff8a4d" />
          <Suspense fallback={<Loader />}>
            <Bounds fit clip observe margin={1.15}>
              <FocusedModel key={props.modelUrl} {...props} />
            </Bounds>
          </Suspense>
          <CameraAutoAngle target={props.target} mode={props.mode ?? "test"} userInteractingRef={userInteractingRef} />
          <BlenderControls />
        </Canvas>
      </WebGLErrorBoundary>
    </div>
  );
}
