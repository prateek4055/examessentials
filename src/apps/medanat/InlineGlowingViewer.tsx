import { Component, ReactNode, Suspense, useEffect, useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { Bounds, Html, OrbitControls, useGLTF, useProgress } from "@react-three/drei";
import * as THREE from "three";

export type InlineBoneChallenge = {
  modelUrl: string;
  targetPattern: string;
  cameraPosition: [number, number, number];
};

class InlineWebGLBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) {
      return (
        <div className="medanat-webgl-fallback">
          <strong>3D preview unavailable</strong>
          <span>Enable hardware acceleration to view the 3D bone challenge.</span>
        </div>
      );
    }
    return this.props.children;
  }
}

function InlineLoader() {
  const { progress } = useProgress();
  return (
    <Html center>
      <div className="medanat-recall-loader" style={{ background: "rgba(15,18,28,0.92)", color: "#fff", borderColor: "rgba(255,255,255,0.14)" }}>
        <span style={{ color: "#ff8a2b" }}>{Math.round(progress)}%</span>
        <small style={{ color: "#9aa4bf" }}>Loading 3D bone</small>
      </div>
    </Html>
  );
}

const makeGlowingTargetMaterial = (mesh: THREE.Mesh) => {
  mesh.geometry.computeBoundingBox();
  const box = mesh.geometry.boundingBox;
  return new THREE.ShaderMaterial({
    uniforms: {
      uLow: { value: new THREE.Color("#c92a0e") },
      uMid: { value: new THREE.Color("#ff5a1f") },
      uHigh: { value: new THREE.Color("#ff9a2e") },
      uMin: { value: box?.min.clone() ?? new THREE.Vector3(-1, -1, -1) },
      uMax: { value: box?.max.clone() ?? new THREE.Vector3(1, 1, 1) },
    },
    vertexShader: `
      varying vec3 vLocal;
      varying vec3 vNormalW;
      varying vec3 vViewW;
      void main() {
        vLocal = position;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vNormalW = normalize(mat3(modelMatrix) * normal);
        vViewW = normalize(cameraPosition - worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uLow;
      uniform vec3 uMid;
      uniform vec3 uHigh;
      uniform vec3 uMin;
      uniform vec3 uMax;
      varying vec3 vLocal;
      varying vec3 vNormalW;
      varying vec3 vViewW;
      void main() {
        vec3 span = max(uMax - uMin, vec3(0.0001));
        vec3 unit = clamp((vLocal - uMin) / span, 0.0, 1.0);
        float sweep = clamp(unit.z * 0.65 + unit.y * 0.25 + unit.x * 0.10, 0.0, 1.0);
        vec3 base = sweep < 0.5
          ? mix(uLow, uMid, smoothstep(0.0, 0.5, sweep))
          : mix(uMid, uHigh, smoothstep(0.5, 1.0, sweep));
        vec3 n = normalize(vNormalW);
        float key = max(dot(n, normalize(vec3(0.4, 0.3, 0.85))), 0.0);
        float rim = pow(1.0 - abs(dot(n, normalize(vViewW))), 2.0);
        vec3 col = base * (0.72 + key * 0.52) + uHigh * rim * 0.32;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
    side: THREE.DoubleSide,
    transparent: false,
    depthWrite: true,
    toneMapped: false,
  });
};

const makeGhostDarkMaterial = () =>
  new THREE.ShaderMaterial({
    uniforms: {
      uRim: { value: new THREE.Color("#3b5998") },
      uCore: { value: new THREE.Color("#141c33") },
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
      uniform vec3 uRim;
      uniform vec3 uCore;
      varying vec3 vNormalW;
      varying vec3 vViewW;
      void main() {
        float facing = abs(dot(normalize(vNormalW), normalize(vViewW)));
        float rim = pow(1.0 - facing, 1.85);
        vec3 col = mix(uCore, uRim, rim * 0.85);
        float alpha = clamp(0.06 + rim * 0.24, 0.04, 0.30);
        gl_FragColor = vec4(col, alpha);
      }
    `,
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
  });

function GlowingBoneScene({ modelUrl, targetPattern }: { modelUrl: string; targetPattern: string }) {
  const { scene } = useGLTF(modelUrl, "/draco/");
  const model = useMemo(() => scene.clone(true), [scene]);

  useEffect(() => {
    const disposables: THREE.Material[] = [];
    const regex = new RegExp(targetPattern, "i");
    const ghostMat = makeGhostDarkMaterial();
    disposables.push(ghostMat);

    model.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      child.castShadow = false;
      child.receiveShadow = false;
      const isTarget = regex.test(child.name);
      if (isTarget) {
        const mat = makeGlowingTargetMaterial(child);
        disposables.push(mat);
        child.material = mat;
        child.renderOrder = 2;
      } else {
        child.material = ghostMat;
        child.renderOrder = 1;
      }
    });

    return () => {
      disposables.forEach((m) => m.dispose());
    };
  }, [model, targetPattern]);

  return <primitive object={model} rotation={[-Math.PI / 2, 0, 0]} />;
}

export default function InlineGlowingViewer({ modelUrl, targetPattern, cameraPosition }: InlineBoneChallenge) {
  return (
    <div className="medanat-inline-canvas-wrap">
      <InlineWebGLBoundary>
        <Canvas
          dpr={[1, 1.6]}
          camera={{ position: cameraPosition, fov: 30, near: 0.005, far: 5000 }}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        >
          <ambientLight intensity={1.8} />
          <directionalLight position={[4, 6, 8]} intensity={2.4} />
          <Suspense fallback={<InlineLoader />}>
            <Bounds fit clip observe margin={1.15}>
              <GlowingBoneScene key={`${modelUrl}-${targetPattern}`} modelUrl={modelUrl} targetPattern={targetPattern} />
            </Bounds>
          </Suspense>
          <OrbitControls
            makeDefault
            enableDamping
            dampingFactor={0.08}
            enablePan={false}
            enableZoom={false}
            autoRotate
            autoRotateSpeed={0.5}
          />
        </Canvas>
      </InlineWebGLBoundary>
    </div>
  );
}
