import { Suspense, useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import {
  MEDORTHO_TOUR_CAM,
  ORTHO_TOUR_STAGE_CONFIG,
  computeCervicalFraming,
  type FracturePatternKey,
  type KneeViewMode,
  type ShoulderLayerMode,
} from "../data/orthoTourConfig";

export interface MedOrthoTourCanvasProps {
  progressRef: MutableRefObject<number>;
  flyProgressRef?: MutableRefObject<number>;
  reducedMotion: boolean;
  activeChapter: number;
  shoulderMode: ShoulderLayerMode;
  kneeMode: KneeViewMode;
  fracturePattern: FracturePatternKey;
  onAutoStageHint?: (hint: { shoulderShowingMuscles?: boolean }) => void;
}

export function MedOrthoTourCanvas(props: MedOrthoTourCanvasProps) {
  const dragYawRef = useRef(0);
  const dragPitchRef = useRef(0);
  const isDraggingRef = useRef(false);
  const lastPtrRef = useRef({ x: 0, y: 0 });

  return (
    <div
      className="relative h-full w-full cursor-grab active:cursor-grabbing select-none"
      onPointerDown={(e) => {
        isDraggingRef.current = true;
        lastPtrRef.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerMove={(e) => {
        if (!isDraggingRef.current) return;
        const dx = e.clientX - lastPtrRef.current.x;
        const dy = e.clientY - lastPtrRef.current.y;
        lastPtrRef.current = { x: e.clientX, y: e.clientY };
        dragYawRef.current += dx * 0.008;
        dragPitchRef.current = THREE.MathUtils.clamp(
          dragPitchRef.current + dy * 0.005,
          -0.45,
          0.45
        );
      }}
      onPointerUp={() => {
        isDraggingRef.current = false;
      }}
      onPointerLeave={() => {
        isDraggingRef.current = false;
      }}
    >
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, MEDORTHO_TOUR_CAM.z], fov: MEDORTHO_TOUR_CAM.fovDeg, near: 0.05, far: 40 }}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        fallback={
          <div className="flex h-full items-center justify-center p-6 text-center text-sm text-slate-600">
            Interactive 3D orthopedic model requires WebGL. Continue reading the guided tour on the left.
          </div>
        }
      >
        <ambientLight intensity={0.50} />
        <hemisphereLight args={["#f7fbff", "#6b8dad", 0.45]} />
        <directionalLight position={[3.5, 5.5, 4.5]} intensity={2.05} color="#fff7eb" />
        <directionalLight position={[-4.5, 1.8, -2.5]} intensity={0.95} color="#7cc4ed" />
        <TourStageDirector
          {...props}
          dragYawRef={dragYawRef}
          dragPitchRef={dragPitchRef}
          isDraggingRef={isDraggingRef}
        />
      </Canvas>
    </div>
  );
}

function normalizeAndCenter(object: THREE.Object3D, targetDim: number) {
  object.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(object);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const scale = targetDim / (Math.max(size.x, size.y, size.z) || 1);
  return { scale, offset: center.clone().multiplyScalar(-scale), box, size };
}

function preserveTexturedMaterials(root: THREE.Object3D) {
  root.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return;
    node.frustumCulled = false;
    const apply = (src: THREE.Material) => {
      if (!(src instanceof THREE.MeshStandardMaterial)) return src;
      const next = src.clone();
      const nl = next.name.toLowerCase();
      if (nl.includes("enamel")) {
        next.roughness = 0.24;
        next.metalness = 0.02;
      } else if (nl.includes("cartilage") || nl.includes("menisc")) {
        next.roughness = 0.30;
        next.metalness = 0.03;
      } else if (nl.includes("fracture")) {
        next.emissive = new THREE.Color("#6b1414");
        next.emissiveIntensity = 0.22;
        next.roughness = 0.56;
      } else {
        next.roughness = Math.max(next.roughness || 0.44, 0.36);
        next.metalness = 0.03;
      }
      next.envMapIntensity = 0.9;
      return next;
    };
    node.material = Array.isArray(node.material)
      ? node.material.map(apply)
      : apply(node.material);
  });
}

function TourStageDirector({
  progressRef,
  flyProgressRef,
  reducedMotion,
  activeChapter,
  shoulderMode,
  kneeMode,
  fracturePattern,
  dragYawRef,
  dragPitchRef,
  isDraggingRef,
  onAutoStageHint,
}: MedOrthoTourCanvasProps & {
  dragYawRef: MutableRefObject<number>;
  dragPitchRef: MutableRefObject<number>;
  isDraggingRef: MutableRefObject<boolean>;
}) {
  const stageContainerRef = useRef<THREE.Group>(null);
  const stage = ORTHO_TOUR_STAGE_CONFIG.chapters[activeChapter]?.stage ?? "cervical";

  const isCervical = stage === "cervical";
  const isShoulder = stage === "shoulder";
  const isKnee = stage === "knee" || stage === "challenge";
  const isFemur = stage === "fractures" || stage === "instruments";

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);

    if (!isDraggingRef.current) {
      dragYawRef.current = THREE.MathUtils.lerp(dragYawRef.current, 0, Math.min(1, dt * 1.8));
      dragPitchRef.current = THREE.MathUtils.lerp(dragPitchRef.current, 0, Math.min(1, dt * 1.8));
    }

    const now = performance.now() * 0.001;
    const dockBlend =
      isCervical && flyProgressRef
        ? THREE.MathUtils.clamp((flyProgressRef.current - 0.94) / 0.06, 0, 1)
        : 1;
    const spinAmplitude = isFemur ? 0.04 : isCervical ? 0.10 * dockBlend : 0.14;
    const idleSpin = reducedMotion ? 0 : Math.sin(now * 0.65) * spinAmplitude;

    let baseYaw = -0.22;
    let basePitch = 0.03;
    let targetZoom = 1.0;
    if (isShoulder) {
      // Animated arm sits on -X swinging forward/up (+Z/+Y); +0.76 rad shows a clean anterior-lateral 3/4 view
      baseYaw = 0.76;
      basePitch = 0.06;
    } else if (isKnee) {
      baseYaw = stage === "challenge" ? 0.34 : 0.28;
      basePitch = 0.05;
      targetZoom = stage === "challenge" ? 1.15 : 1.05;
    } else if (isFemur) {
      baseYaw = stage === "instruments" ? -0.10 : 0.06;
      basePitch = 0.03;
    }

    if (stageContainerRef.current) {
      stageContainerRef.current.rotation.y = THREE.MathUtils.lerp(
        stageContainerRef.current.rotation.y,
        baseYaw + dragYawRef.current + idleSpin,
        Math.min(1, dt * 6)
      );
      stageContainerRef.current.rotation.x = THREE.MathUtils.lerp(
        stageContainerRef.current.rotation.x,
        basePitch + dragPitchRef.current,
        Math.min(1, dt * 6)
      );
      const nextZoom = THREE.MathUtils.lerp(stageContainerRef.current.scale.x, targetZoom, Math.min(1, dt * 6));
      stageContainerRef.current.scale.setScalar(nextZoom);
    }
  });

  return (
    <group ref={stageContainerRef}>
      <Suspense fallback={null}>
        <CervicalStage
          visible={isCervical}
          progressRef={progressRef}
          flyProgressRef={flyProgressRef}
          reducedMotion={reducedMotion}
        />
      </Suspense>
      <Suspense fallback={null}>
        <ShoulderStage
          visible={isShoulder}
          shoulderMode={shoulderMode}
          reducedMotion={reducedMotion}
          onAutoStageHint={onAutoStageHint}
        />
      </Suspense>
      <Suspense fallback={null}>
        <KneeStage
          visible={isKnee}
          isChallenge={stage === "challenge"}
          kneeMode={kneeMode}
          reducedMotion={reducedMotion}
        />
      </Suspense>
      <Suspense fallback={null}>
        <FractureStage visible={isFemur} fracturePattern={fracturePattern} reducedMotion={reducedMotion} />
      </Suspense>
    </group>
  );
}

function CervicalStage({
  visible,
  progressRef,
  flyProgressRef,
  reducedMotion,
}: {
  visible: boolean;
  progressRef: MutableRefObject<number>;
  flyProgressRef?: MutableRefObject<number>;
  reducedMotion: boolean;
}) {
  const spineGltf = useGLTF(ORTHO_TOUR_STAGE_CONFIG.models.spineThoraxUpperLimb, ORTHO_TOUR_STAGE_CONFIG.dracoPath);
  const skullGltf = useGLTF(ORTHO_TOUR_STAGE_CONFIG.models.heroSkull, ORTHO_TOUR_STAGE_CONFIG.dracoPath);
  const skullDockRef = useRef<THREE.Group>(null);
  const viewport = useThree((s) => s.viewport);

  const cervicalRig = useMemo(() => {
    const spine = spineGltf.scene.clone(true);
    preserveTexturedMaterials(spine);

    const skull = skullGltf.scene.clone(true);
    preserveTexturedMaterials(skull);

    let c1SocketPos = new THREE.Vector3(-0.0004, 0.2879, 0.0449);
    spine.traverse((n) => {
      if (n.name.includes("C1_Skull_Socket")) {
        c1SocketPos = n.position.clone();
      }
    });

    const container = new THREE.Group();
    const dockedDummy = skull.clone(true);
    dockedDummy.position.copy(c1SocketPos);
    container.add(spine);
    container.add(dockedDummy);
    container.updateMatrixWorld(true);
    const fullBox = new THREE.Box3().setFromObject(container);
    const size = fullBox.getSize(new THREE.Vector3());
    const center = fullBox.getCenter(new THREE.Vector3());

    const skullMixer = new THREE.AnimationMixer(skull);
    skullGltf.animations.forEach((clip) => {
      const act = skullMixer.clipAction(clip);
      act.timeScale = 0.9;
      act.play();
    });

    return { spine, skull, c1SocketPos, size, center, skullMixer };
  }, [spineGltf.scene, skullGltf.scene, skullGltf.animations]);

  const { scale: dynScale } = computeCervicalFraming(viewport.width / Math.max(0.1, viewport.height));
  const dynOffset: [number, number, number] = [
    -cervicalRig.center.x * dynScale,
    -cervicalRig.center.y * dynScale,
    -cervicalRig.center.z * dynScale,
  ];

  useEffect(() => {
    return () => {
      cervicalRig.skullMixer.stopAllAction();
    };
  }, [cervicalRig]);

  useFrame((_, delta) => {
    if (!visible || !skullDockRef.current) return;
    const dt = Math.min(delta, 0.05);
    if (!reducedMotion) cervicalRig.skullMixer.update(dt);

    const fly = flyProgressRef ? flyProgressRef.current : 1;
    const shouldShowDockedSkull =
      reducedMotion || fly >= 0.94 || progressRef.current > 0.25;
    skullDockRef.current.visible = shouldShowDockedSkull;
    skullDockRef.current.position.copy(cervicalRig.c1SocketPos);
    skullDockRef.current.rotation.set(0, 0, 0);
    skullDockRef.current.scale.setScalar(1.0);
  });

  return (
    <group visible={visible} scale={dynScale} position={dynOffset}>
      <primitive object={cervicalRig.spine} />
      <group ref={skullDockRef} visible={reducedMotion}>
        <primitive object={cervicalRig.skull} />
      </group>
    </group>
  );
}

function ShoulderStage({
  visible,
  shoulderMode,
  reducedMotion,
  onAutoStageHint,
}: {
  visible: boolean;
  shoulderMode: ShoulderLayerMode;
  reducedMotion: boolean;
  onAutoStageHint?: (hint: { shoulderShowingMuscles?: boolean }) => void;
}) {
  const shoulderGltf = useGLTF(ORTHO_TOUR_STAGE_CONFIG.models.shoulderFlexExt, ORTHO_TOUR_STAGE_CONFIG.dracoPath);
  const lastMuscHintRef = useRef<boolean | null>(null);
  const shoulderClockRef = useRef(0);
  const viewport = useThree((s) => s.viewport);

  const shoulderRig = useMemo(() => {
    // shoulder-flexion-extension.glb uses morph-target animation on non-skinned meshes with baked WebP textures
    const root = shoulderGltf.scene.clone(true);
    const muscleMaterials: THREE.MeshStandardMaterial[] = [];

    root.traverse((node) => {
      if (!(node instanceof THREE.Mesh)) return;
      node.frustumCulled = false;
      const isMuscleOrTendon =
        node.name.includes("Shoulder_Muscles") || node.name.includes("Shoulder_Tendons");
      const cloneMat = (src: THREE.Material) => {
        if (!(src instanceof THREE.MeshStandardMaterial)) return src;
        const next = src.clone();
        next.metalness = 0.02;
        next.roughness = Math.max(next.roughness || 0.42, 0.34);
        next.envMapIntensity = 0.9;
        if (isMuscleOrTendon) {
          next.transparent = true;
          next.opacity = 0;
          next.depthWrite = false;
          muscleMaterials.push(next);
        }
        return next;
      };
      node.material = Array.isArray(node.material)
        ? node.material.map(cloneMat)
        : cloneMat(node.material);
    });

    // Compute TRUE per-pose swept bounds cleanly without Three.js Box3 morph accumulation inflation
    root.updateMatrixWorld(true);
    const sweptBox = new THREE.Box3();
    const tmpV = new THREE.Vector3();
    root.traverse((node) => {
      if (!(node instanceof THREE.Mesh)) return;
      const geom = node.geometry as THREE.BufferGeometry;
      const posAttr = geom.getAttribute("position");
      if (!posAttr) return;
      for (let i = 0; i < posAttr.count; i += 2) {
        tmpV.fromBufferAttribute(posAttr, i).applyMatrix4(node.matrixWorld);
        sweptBox.expandByPoint(tmpV);
      }
      const targets = geom.morphAttributes?.position;
      if (!targets?.length) return;
      for (const attr of targets) {
        for (let i = 0; i < posAttr.count; i += 4) {
          tmpV
            .set(
              posAttr.getX(i) + attr.getX(i),
              posAttr.getY(i) + attr.getY(i),
              posAttr.getZ(i) + attr.getZ(i)
            )
            .applyMatrix4(node.matrixWorld);
          sweptBox.expandByPoint(tmpV);
        }
      }
    });

    const sweptSize = sweptBox.getSize(new THREE.Vector3());
    const sweptCenter = sweptBox.getCenter(new THREE.Vector3());

    const mixer = new THREE.AnimationMixer(root);
    shoulderGltf.animations.forEach((clip) => {
      const act = mixer.clipAction(clip);
      act.timeScale = 0.9;
      act.play();
    });
    return { root, muscleMaterials, mixer, size: sweptSize, center: sweptCenter };
  }, [shoulderGltf.scene, shoulderGltf.animations]);

  const horizSpan = Math.max(shoulderRig.size.x, shoulderRig.size.z * 0.72, 0.30);
  const dynScale = Math.min((viewport.width * 1.12) / horizSpan, (viewport.height * 1.15) / (shoulderRig.size.y || 1));
  const dynOffset: [number, number, number] = [
    -shoulderRig.center.x * dynScale,
    -shoulderRig.center.y * dynScale,
    -shoulderRig.center.z * dynScale,
  ];

  useEffect(() => {
    return () => {
      shoulderRig.mixer.stopAllAction();
    };
  }, [shoulderRig]);

  useFrame((_, delta) => {
    if (!visible) return;
    const dt = Math.min(delta, 0.05);
    if (!reducedMotion) {
      shoulderRig.mixer.update(dt);
      shoulderClockRef.current += dt;
    }

    let targetMuscleAlpha = 1;
    if (shoulderMode === "bones") {
      targetMuscleAlpha = 0;
    } else if (shoulderMode === "muscles") {
      targetMuscleAlpha = 0.98;
    } else {
      const cycle = (shoulderClockRef.current % 8.8) / 4.4;
      targetMuscleAlpha = cycle < 1.0 ? 0 : THREE.MathUtils.smoothstep(cycle, 1.0, 1.18) * 0.98;
    }

    const showingMuscles = targetMuscleAlpha > 0.3;
    if (lastMuscHintRef.current !== showingMuscles) {
      lastMuscHintRef.current = showingMuscles;
      queueMicrotask(() => onAutoStageHint?.({ shoulderShowingMuscles: showingMuscles }));
    }

    shoulderRig.muscleMaterials.forEach((mat) => {
      mat.opacity = THREE.MathUtils.lerp(mat.opacity, targetMuscleAlpha, Math.min(1, dt * 6));
      mat.transparent = mat.opacity < 0.97;
      mat.depthWrite = mat.opacity > 0.72;
      mat.visible = mat.opacity > 0.02;
    });
  });

  return (
    <group visible={visible} scale={dynScale} position={dynOffset}>
      <primitive object={shoulderRig.root} />
    </group>
  );
}

function KneeStage({
  visible,
  isChallenge,
  kneeMode,
  reducedMotion,
}: {
  visible: boolean;
  isChallenge: boolean;
  kneeMode: KneeViewMode;
  reducedMotion: boolean;
}) {
  const kneeGltf = useGLTF(ORTHO_TOUR_STAGE_CONFIG.models.kneeAclTear, ORTHO_TOUR_STAGE_CONFIG.dracoPath);
  const kneeClockRef = useRef(0);
  const viewport = useThree((s) => s.viewport);

  const kneeRig = useMemo(() => {
    const root = cloneSkinned(kneeGltf.scene);
    const aclMaterials: THREE.MeshStandardMaterial[] = [];

    root.traverse((node) => {
      if (!(node instanceof THREE.Mesh)) return;
      node.frustumCulled = false;
      const nm = node.name;
      const cloneMat = (src: THREE.Material) => {
        if (!(src instanceof THREE.MeshStandardMaterial)) return src;
        const next = src.clone();
        next.envMapIntensity = 0.9;
        if (nm.includes("Knee_Femur")) {
          // Real ivory femur + cartilage texture translucent so ACL stumps remain 100% unobstructed inside notch
          next.transparent = true;
          next.opacity = 0.44;
          next.depthWrite = false;
          node.renderOrder = 2;
        } else if (nm.includes("ACL_FemoralStump") || nm.includes("ACL_TibialStump")) {
          next.emissive = new THREE.Color("#991b1b");
          next.emissiveIntensity = 0.18;
          next.roughness = 0.34;
          next.side = THREE.DoubleSide;
          node.renderOrder = 1;
          aclMaterials.push(next);
        } else {
          // Keep Tibia, Fibula, Menisci, PCL, MCL, LCL solid & real-colored from GLB WebP textures
          next.transparent = false;
          next.opacity = 1.0;
          next.depthWrite = true;
        }
        return next;
      };
      node.material = Array.isArray(node.material)
        ? node.material.map(cloneMat)
        : cloneMat(node.material);
    });

    const norm = normalizeAndCenter(root, 1);
    const center = norm.box.getCenter(new THREE.Vector3());
    const mixer = new THREE.AnimationMixer(root);
    kneeGltf.animations.forEach((clip) => {
      mixer.clipAction(clip).play();
    });
    const duration = kneeGltf.animations.reduce((m, c) => Math.max(m, c.duration), 3.47);
    return { root, aclMaterials, mixer, duration, size: norm.size, center };
  }, [kneeGltf.scene, kneeGltf.animations]);

  const dynKneeScale = Math.min(
    (viewport.width * 0.80) / (kneeRig.size.x || 1),
    (viewport.height * 0.86) / (kneeRig.size.y || 1)
  );
  const dynKneeOffset: [number, number, number] = [
    -kneeRig.center.x * dynKneeScale,
    -kneeRig.center.y * dynKneeScale,
    -kneeRig.center.z * dynKneeScale,
  ];

  useEffect(() => {
    return () => {
      kneeRig.mixer.stopAllAction();
    };
  }, [kneeRig]);

  useFrame((_, delta) => {
    if (!visible) return;
    const dt = Math.min(delta, 0.05);
    const cyclePause = 1.6;
    const totalCycle = kneeRig.duration + cyclePause;
    let animTime = 0;

    if (kneeMode === "strain") {
      animTime = kneeRig.duration * 0.36;
    } else if (kneeMode === "ruptured" || isChallenge) {
      animTime = kneeRig.duration * 0.85;
    } else {
      if (!reducedMotion) {
        kneeClockRef.current = (kneeClockRef.current + dt) % totalCycle;
      }
      animTime = Math.min(kneeClockRef.current, kneeRig.duration - 0.01);
    }

    kneeRig.mixer.setTime(animTime);

    const tNorm = animTime / Math.max(0.1, kneeRig.duration);
    const isCritical = tNorm > 0.28 && tNorm < 0.45;
    const isTorn = tNorm >= 0.36;
    const targetColor = isTorn
      ? new THREE.Color("#ffd0ca")
      : isCritical
        ? new THREE.Color("#ffe0d6")
        : new THREE.Color("#ffffff");
    const targetEmissive = isTorn ? 0.34 : isCritical ? 0.44 : 0.14;

    kneeRig.aclMaterials.forEach((mat) => {
      mat.color.lerp(targetColor, Math.min(1, dt * 8));
      mat.emissiveIntensity = THREE.MathUtils.lerp(mat.emissiveIntensity, targetEmissive, Math.min(1, dt * 8));
    });
  });

  return (
    <group visible={visible} scale={dynKneeScale} position={dynKneeOffset}>
      <primitive object={kneeRig.root} />
    </group>
  );
}

function FractureStage({
  visible,
  fracturePattern,
  reducedMotion,
}: {
  visible: boolean;
  fracturePattern: FracturePatternKey;
  reducedMotion: boolean;
}) {
  const femurGltf = useGLTF(ORTHO_TOUR_STAGE_CONFIG.models.femoralFractures, ORTHO_TOUR_STAGE_CONFIG.dracoPath);
  const viewport = useThree((s) => s.viewport);

  const femurRig = useMemo(() => {
    const root = femurGltf.scene.clone(true);
    preserveTexturedMaterials(root);
    const groups = new Map<FracturePatternKey, THREE.Object3D>();
    root.traverse((n) => {
      if (
        n.name === "Fracture_Transverse" ||
        n.name === "Fracture_Oblique" ||
        n.name === "Fracture_Spiral" ||
        n.name === "Fracture_Comminuted"
      ) {
        groups.set(n.name, n);
        n.userData.restGroupPos = n.position.clone();
        n.children.forEach((child) => {
          child.userData.restPos = child.position.clone();
        });
      }
    });
    const norm = normalizeAndCenter(root, 1);
    const center = norm.box.getCenter(new THREE.Vector3());
    return { root, groups, size: norm.size, center };
  }, [femurGltf.scene]);

  const dynFemurScale = Math.min(
    (viewport.width * 0.82) / (femurRig.size.x || 1),
    (viewport.height * 0.78) / (femurRig.size.y || 1)
  );
  const dynFemurOffset: [number, number, number] = [
    -femurRig.center.x * dynFemurScale,
    -femurRig.center.y * dynFemurScale,
    -femurRig.center.z * dynFemurScale,
  ];

  useFrame((_, delta) => {
    if (!visible) return;
    const dt = Math.min(delta, 0.05);
    const now = performance.now() * 0.001;
    let idx = 0;
    femurRig.groups.forEach((grp, key) => {
      const active = key === fracturePattern;
      grp.visible = true;
      const baseGroupPos = (grp.userData.restGroupPos as THREE.Vector3) || grp.position;
      const targetZ = baseGroupPos.z + (active ? 0.022 : -0.008);
      grp.position.z = THREE.MathUtils.lerp(grp.position.z, targetZ, dt * 5);
      if (!reducedMotion) {
        const amp = active ? 1.0 : 0.35;
        const breath = (Math.sin(now * 1.45 + idx * 0.8) + 1) * 0.5 * amp;
        grp.children.forEach((child) => {
          const rest = (child.userData.restPos as THREE.Vector3) || child.position;
          if (child.name.includes("Proximal")) {
            child.position.y = THREE.MathUtils.lerp(child.position.y, rest.y + 0.011 * breath, dt * 4);
          } else if (child.name.includes("Distal")) {
            child.position.y = THREE.MathUtils.lerp(child.position.y, rest.y - 0.011 * breath, dt * 4);
          } else if (child.name.includes("Wedge")) {
            child.position.x = THREE.MathUtils.lerp(child.position.x, rest.x + 0.010 * breath, dt * 4);
          }
        });
      }
      idx += 1;
    });
  });

  return (
    <group visible={visible} scale={dynFemurScale} position={dynFemurOffset}>
      <primitive object={femurRig.root} />
    </group>
  );
}

useGLTF.preload(ORTHO_TOUR_STAGE_CONFIG.models.heroSkull, ORTHO_TOUR_STAGE_CONFIG.dracoPath);
useGLTF.preload(ORTHO_TOUR_STAGE_CONFIG.models.spineThoraxUpperLimb, ORTHO_TOUR_STAGE_CONFIG.dracoPath);
useGLTF.preload(ORTHO_TOUR_STAGE_CONFIG.models.shoulderFlexExt, ORTHO_TOUR_STAGE_CONFIG.dracoPath);
useGLTF.preload(ORTHO_TOUR_STAGE_CONFIG.models.kneeAclTear, ORTHO_TOUR_STAGE_CONFIG.dracoPath);
useGLTF.preload(ORTHO_TOUR_STAGE_CONFIG.models.femoralFractures, ORTHO_TOUR_STAGE_CONFIG.dracoPath);
