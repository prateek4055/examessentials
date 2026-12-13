import { Suspense, useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { ORTHO_TOUR_STAGE_CONFIG } from "../data/orthoTourConfig";

export function MedOrthoHeroSkullCanvas({
  side,
  flyProgressRef,
  reducedMotion,
  isSpeaking = true,
}: {
  side: "left" | "right";
  flyProgressRef?: MutableRefObject<number>;
  reducedMotion: boolean;
  isSpeaking?: boolean;
}) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, -0.004, 0.50], fov: 32, near: 0.05, far: 10 }}
      gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
      fallback={<div className="h-full w-full" aria-hidden="true" />}
    >
      <ambientLight intensity={0.52} />
      <hemisphereLight args={["#f7fbff", "#6f8eae", 0.45]} />
      <directionalLight position={[1.4, 2.2, 2.4]} intensity={2.05} color="#fff7ea" />
      <directionalLight position={[-1.8, 0.4, 1.0]} intensity={0.85} color="#7cc4ed" />
      <Suspense fallback={null}>
        <FacingHeroSkull
          side={side}
          flyProgressRef={flyProgressRef}
          reducedMotion={reducedMotion}
          isSpeaking={isSpeaking}
        />
      </Suspense>
    </Canvas>
  );
}

function FacingHeroSkull({
  side,
  flyProgressRef,
  reducedMotion,
  isSpeaking = true,
}: {
  side: "left" | "right";
  flyProgressRef?: MutableRefObject<number>;
  reducedMotion: boolean;
  isSpeaking?: boolean;
}) {
  const gltf = useGLTF(ORTHO_TOUR_STAGE_CONFIG.models.heroSkull, ORTHO_TOUR_STAGE_CONFIG.dracoPath);
  const rootRef = useRef<THREE.Group>(null);
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);

  const prepared = useMemo(() => {
    const clone = gltf.scene.clone(true);
    clone.traverse((node) => {
      if (!(node instanceof THREE.Mesh)) return;
      node.frustumCulled = false;
      const cloneMat = (mat: THREE.Material) => {
        if (!(mat instanceof THREE.MeshStandardMaterial)) return mat;
        const next = mat.clone();
        const isEnamel = next.name.toLowerCase().includes("enamel");
        next.roughness = isEnamel ? 0.24 : 0.48;
        next.metalness = 0.03;
        next.envMapIntensity = 0.9;
        return next;
      };
      node.material = Array.isArray(node.material)
        ? node.material.map(cloneMat)
        : cloneMat(node.material);
    });

    // Center visually on skull centroid (root origin is C1 socket slightly inferior/posterior)
    clone.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(clone);
    const center = box.getCenter(new THREE.Vector3());
    return { clone, offset: center.multiplyScalar(-1) };
  }, [gltf.scene]);

  useEffect(() => {
    return () => {
      prepared.clone.traverse((node) => {
        if (node instanceof THREE.Mesh) {
          if (Array.isArray(node.material)) node.material.forEach((m) => m.dispose());
          else node.material?.dispose();
        }
      });
    };
  }, [prepared]);

  useEffect(() => {
    const mixer = new THREE.AnimationMixer(prepared.clone);
    mixerRef.current = mixer;
    gltf.animations.forEach((clip) => {
      const action = mixer.clipAction(clip);
      action.timeScale = side === "left" ? 0.92 : 0.84;
      action.time = side === "left" ? 0.15 : 0.95;
      action.play();
    });
    return () => {
      mixer.stopAllAction();
      mixer.uncacheRoot(prepared.clone);
    };
  }, [gltf.animations, prepared.clone, side]);

  useEffect(() => {
    if (!isSpeaking && mixerRef.current) {
      mixerRef.current.setTime(0);
    }
  }, [isSpeaking]);

  useFrame((_, delta) => {
    if (!rootRef.current) return;
    if (!reducedMotion && isSpeaking && mixerRef.current) {
      mixerRef.current.update(Math.min(delta, 0.05));
    }

    const fly = reducedMotion ? 0 : (flyProgressRef?.current ?? 0);
    // Left skull faces inward right (+0.58 rad); on scroll it rotates toward front-anatomical (-0.22 rad) to dock C1
    const baseYaw = side === "left" ? 0.58 : -0.58;
    const targetYaw = side === "left" ? THREE.MathUtils.lerp(baseYaw, -0.22, fly) : baseYaw;
    const subtleFloat = reducedMotion
      ? 0
      : Math.sin(performance.now() * 0.0017 + (side === "left" ? 0 : 1.7)) *
        0.005 *
        (side === "left" ? 1 - fly : 1);
    const talkNod =
      reducedMotion || !isSpeaking
        ? 0
        : Math.sin(performance.now() * 0.0024 + (side === "left" ? 0 : 1.1)) * 0.04;
    const targetPitch = side === "left" ? THREE.MathUtils.lerp(talkNod, 0.03, fly) : talkNod;

    rootRef.current.rotation.y = targetYaw;
    rootRef.current.rotation.x = targetPitch;
    rootRef.current.position.y = subtleFloat;
  });

  return (
    <group ref={rootRef}>
      <group position={prepared.offset}>
        <primitive object={prepared.clone} />
      </group>
    </group>
  );
}

useGLTF.preload(ORTHO_TOUR_STAGE_CONFIG.models.heroSkull, ORTHO_TOUR_STAGE_CONFIG.dracoPath);
