import { Suspense, useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Html, useGLTF } from "@react-three/drei";
import { Link } from "react-router-dom";
import * as T from "three";
import medanatLogo from "@/assets/apps/medanat.png";

export const CINEMA_SCENES = [
  [0, "Discover Human Anatomy", "Anatomy is meant to be explored."],
  [0.12, "Every Bone Has a Story", "The frontal bone forms the forehead and orbital roofs. The paired parietal bones meet at the crown."],
  [0.27, "Anatomy From Every Perspective", "Follow the temporal bones around the sides of the skull to the occipital bone at the back."],
  [0.42, "Discover the Architecture of the Skull", "Eight cranial bones and fourteen facial bones separate to reveal the deeper sphenoid and ethmoid."],
  [0.62, "Anatomy in Motion", "The temporomandibular joint combines rotation and translation to produce jaw opening."],
  [0.76, "Explore Anatomy Your Way", "Continue into the atlas to rotate the specimen, select a bone and study it in isolation."],
  [0.89, "Your Anatomy. Your Perspective.", "Take control of the skull in the MedAnat viewer."],
] as const;

const BONE_PATHS: Record<string, [number, number, number]> = {
  Frontal: [0, 0.16, 0.13],
  Parietal: [0.17, 0.15, -0.03],
  Temporal: [0.22, 0, 0],
  Occipital: [0, 0.04, -0.2],
  Sphenoid: [0, 0.06, 0.02],
  Ethmoid: [0, 0.08, 0.1],
  Nasal: [0.05, 0.03, 0.19],
  Maxilla: [0.13, -0.05, 0.15],
  Zygomatic: [0.22, 0.02, 0.11],
  Lacrimal: [0.09, 0.04, 0.13],
  Palatine: [0.08, -0.11, -0.04],
  Inferior: [0.09, -0.04, 0.14],
  Vomer: [0, -0.12, 0.09],
  Mandible: [0, -0.2, 0.05],
};

const TOUR_LAYERS = [
  ["bones", /_(Bone|Facet)_/, "#f5cf98"],
  ["muscles", /_(Muscle|Tendon)_/, "#c64d46"],
  ["nerves", /_(Nerve|Ganglion)_/, "#ffba29"],
  ["arteries", /_Artery_/, "#ef293c"],
  ["veins", /_(Vein|Sinus)_/, "#397be2"],
  ["organs", /_(Brain|CNS|Eye|Oral|Respiratory|Salivary|Integumentary)_/, "#ef9990"],
] as const;

const SKULL_URLS = TOUR_LAYERS.map(([file]) => `/models/medanat/skull/${file}.glb`);
const TEXTURE_SOURCE = "/models/medanat/regions/muscular/head-and-neck.glb";
const IVORY_HEX = new T.Color("#e6ddcf");
const HIGHLIGHT_HEX = new T.Color("#ff6b4a");
const JAW_AXIS = new T.Vector3(1, 0, 0);

const ramp = (p: number, a: number, b: number) => T.MathUtils.smoothstep(p, a, b);

export interface UnifiedScrollState {
  cinemaP: number;
  blendP: number; // 0 during top cinema -> 1 as skull settles down into right-column colorful tour
  tourP: number;  // 0..6 across colorful bones -> muscles -> nerves -> arteries -> veins -> organs
}

function StageLoader() {
  return (
    <Html center>
      <div className="ma-scroll-skull-loader">
        <strong>MedAnat</strong>
        <span>Preparing 3D skull</span>
      </div>
    </Html>
  );
}

interface BonePart {
  mesh: T.Mesh;
  mat: T.MeshStandardMaterial;
  tourColor: T.Color;
  name: string;
  side: number;
  rest: T.Vector3;
  rotation: T.Quaternion;
  offset: T.Vector3;
  point: T.Vector3;
  delay: number;
}

function UnifiedSpecimen({
  scrollRef,
  reduced,
}: {
  scrollRef: MutableRefObject<UnifiedScrollState>;
  reduced: boolean;
}) {
  const models = useGLTF(SKULL_URLS, "/draco/");
  const atlas = useGLTF(TEXTURE_SOURCE, "/draco/");

  const rigRoot = useRef<T.Group>(null);
  const anchor = useRef<T.Group>(null);
  const label = useRef<HTMLSpanElement>(null);
  const keyLight = useRef<T.DirectionalLight>(null);

  const prepared = useMemo(() => {
    const bonesScene = models[0].scene;
    bonesScene.updateMatrixWorld(true);
    const bounds = new T.Box3().setFromObject(bonesScene);
    const center = bounds.getCenter(new T.Vector3());
    const size = bounds.getSize(new T.Vector3());
    const unit = Math.max(size.x, size.y, size.z) || 1;

    // 1. Prepare Bone Parts for both Cinema choreography AND smooth color morph into Tour
    const boneParts: BonePart[] = [];
    const jawPivot = new T.Vector3();

    bonesScene.traverse((node) => {
      if (!(node instanceof T.Mesh)) return;
      if (/_Integumentary_(Cornea|Iris|Pupil|Sclera|Lacrimal_Gland)/i.test(node.name)) return;
      if (/Cervical|Atlas|Axis|Hyoid/i.test(node.name)) return;

      const raw = node.name.replace(/^MedPhysio_Bone_/, "").split("_")[0];
      const name =
        ({
          Mandibular: "Mandible",
          Maxillary: "Maxilla",
          Stapes: "Temporal",
          Incus: "Temporal",
          Malleus: "Temporal",
          MedPhysio: "Occipital",
        } as Record<string, string>)[raw] ?? raw;

      let tourHex = "#f5cf98";
      if (/mandib|maxilla|zygom|nasal|lacrimal|palatine|vomer/i.test(node.name)) tourHex = "#f18b6d";
      if (/temporal|sphenoid|ethmoid/i.test(node.name)) tourHex = "#d47c93";

      const mat = new T.MeshStandardMaterial({
        color: IVORY_HEX.clone(),
        roughness: 0.72,
        transparent: true,
        opacity: 1,
      });

      const mesh = new T.Mesh(node.geometry, mat);
      node.matrixWorld.decompose(mesh.position, mesh.quaternion, mesh.scale);
      mesh.position.sub(center).divideScalar(unit);
      mesh.scale.divideScalar(unit);
      mesh.updateMatrixWorld();

      const box = new T.Box3().setFromObject(mesh);
      const point = box.getCenter(new T.Vector3());
      const side = node.name.endsWith("_L") ? 1 : -1;
      const offset = new T.Vector3(...(BONE_PATHS[name] ?? ([0, 0, 0] as const)));
      offset.x *= side;

      if (raw === "Mandible") {
        const vertices = mesh.geometry.attributes.position;
        for (const sign of [-1, 1]) {
          let best = -Infinity;
          const candidate = new T.Vector3();
          const head = new T.Vector3();
          for (let i = 0; i < vertices.count; i++) {
            candidate.fromBufferAttribute(vertices, i).applyMatrix4(mesh.matrixWorld);
            if (sign * candidate.x < (box.max.x - box.min.x) * 0.34) continue;
            const score = candidate.y - 0.8 * candidate.z;
            if (score > best) {
              best = score;
              head.copy(candidate);
            }
          }
          jawPivot.addScaledVector(head, 0.5);
        }
      }

      const delay = /Frontal|Temporal|Parietal|Occipital/.test(name) ? 0 : /Ethmoid|Sphenoid/.test(name) ? 0.027 : 0.05;
      boneParts.push({
        mesh,
        mat,
        tourColor: new T.Color(tourHex),
        name,
        side,
        rest: mesh.position.clone(),
        rotation: mesh.quaternion.clone(),
        offset,
        point,
        delay,
      });
    });

    // 2. Prepare Upper Anatomical Layers (Muscles, Nerves, Arteries, Veins, Organs) scaled identically to `bones`
    const textures = new Map<string, T.MeshStandardMaterial>();
    const sourceId = (material: T.Material) => material.name.split("/").pop()?.trim();
    atlas.scene.traverse((node) => {
      if (!(node instanceof T.Mesh) || !node.material?.map) return;
      const id = sourceId(node.material);
      if (id) textures.set(id, node.material);
    });

    const upperLayers = models.slice(1).map(({ scene }, idx) => {
      const layerIdx = idx + 1; // 1..5
      const clone = scene.clone(true);
      const [, include, base] = TOUR_LAYERS[layerIdx];
      const materials = new Map<string, T.MeshStandardMaterial>();

      clone.traverse((node) => {
        if (!(node instanceof T.Mesh)) return;
        const eye = /_Eye_/.test(node.name);
        if (/_Integumentary_(Cornea|Iris|Pupil|Sclera|Lacrimal_Gland)/i.test(node.name)) {
          node.visible = false;
          return;
        }
        if (layerIdx !== 5 && (eye || /Lacrimal_Gland/i.test(node.name))) {
          node.visible = false;
          return;
        }
        node.visible = include.test(node.name) && !/Cervical|Atlas|Axis|Hyoid/i.test(node.name);
        if (
          layerIdx === 2 &&
          /Arachnoid|Labyrinth|Falx_|Dura_|Tentorium|Cochlea|Cochlear_Duct|Semicircular|Tympanic|Vestibule|Pia_Mater/i.test(node.name)
        ) {
          node.visible = false;
        }
        if (!node.visible) return;

        if (layerIdx === 1 || eye) {
          const id = sourceId(node.material) ?? "";
          const source = textures.get(id);
          const cornea = /_Cornea/.test(node.name);
          if (source || cornea) {
            if (!materials.has(id)) {
              const material = cornea
                ? new T.MeshPhysicalMaterial({
                    color: "#e0f2fe",
                    roughness: 0.06,
                    metalness: 0.02,
                    clearcoat: 1,
                    clearcoatRoughness: 0.05,
                    transparent: true,
                    depthWrite: false,
                    side: T.FrontSide,
                  })
                : source?.clone() ?? new T.MeshStandardMaterial();
              if (!cornea) {
                material.color.set("#ffffff");
                material.normalScale?.setScalar(eye ? 1 : 1.55);
                material.roughness = eye ? 0.28 : 0.44;
                material.metalness = 0.02;
                material.transparent = true;
                material.side = T.DoubleSide;
              }
              material.userData.alpha = cornea ? 0.14 : 1;
              materials.set(id, material);
            }
            node.material = materials.get(id)!;
            if (cornea) node.renderOrder = 3;
            return;
          }
        }

        let color: string = base;
        if (/_Tendon_/.test(node.name)) color = "#efd6bb";
        if (/_Eye_/.test(node.name)) color = /iris|pupil/i.test(node.name) ? "#39616f" : "#fff6ea";
        if (/_Salivary_|_Respiratory_/.test(node.name)) color = "#e8ad65";
        if (!materials.has(color)) {
          materials.set(color, new T.MeshStandardMaterial({ color, roughness: 0.56, transparent: true }));
        }
        node.material = materials.get(color)!;
      });

      return { clone, materials };
    });

    const tourOffset = center.clone().multiplyScalar(-1 / unit);
    const tourScale = 1 / unit;

    return { boneParts, jawPivot, upperLayers, tourOffset, tourScale };
  }, [models, atlas]);

  useEffect(() => {
    return () => {
      prepared.boneParts.forEach((b) => b.mat.dispose());
      prepared.upperLayers.forEach((l) => l.materials.forEach((m) => m.dispose()));
    };
  }, [prepared]);

  const jawQuat = useMemo(() => new T.Quaternion(), []);
  const tmpColor = useMemo(() => new T.Color(), []);

  useFrame(({ camera, size }) => {
    if (!rigRoot.current) return;
    const { cinemaP, blendP, tourP } = scrollRef.current;
    const narrow = size.width < 760;

    // 1. Cinema motion parameters (top white skull right <-> left)
    const cp = reduced ? 0.92 : cinemaP;
    const cinemaTurn =
      0.58 -
      0.45 * ramp(cp, 0, 0.12) +
      1.09 * ramp(cp, 0.15, 0.29) +
      1.8 * ramp(cp, 0.31, 0.405) -
      2.55 * ramp(cp, 0.42, 0.52) +
      0.9 * ramp(cp, 0.6, 0.66) -
      0.95 * ramp(cp, 0.75, 0.89);
    const travel =
      ramp(cp, 0.075, 0.16) -
      2 * ramp(cp, 0.265, 0.33) +
      ramp(cp, 0.4, 0.46) -
      ramp(cp, 0.57, 0.65) +
      2 * ramp(cp, 0.745, 0.82);
    const cinemaDist =
      (2.6 - 0.54 * ramp(cp, 0, 0.115) + 0.52 * ramp(cp, 0.4, 0.49) - 0.66 * ramp(cp, 0.58, 0.66) + 0.52 * ramp(cp, 0.84, 1)) *
      (narrow ? 1.13 : 1);
    const cinemaCamY = 0.13 + 0.38 * ramp(cp, 0.42, 0.5) - 0.42 * ramp(cp, 0.58, 0.67);
    const cinemaHoriz = travel * (narrow ? 0.045 : 0.155) * cinemaDist * (size.width / Math.max(1, size.height));
    const cinemaX = Math.cos(cinemaTurn) * cinemaHoriz;
    const cinemaZ = -Math.sin(cinemaTurn) * cinemaHoriz;

    // 2. Tour motion parameters (shifted smoothly into right-hand stage below!)
    const tp = Math.min(6, reduced ? Math.round(tourP) : tourP);
    const step = Math.floor(tp);
    const mix = T.MathUtils.smoothstep(tp - step, 0.22, 0.78);
    const angles = [-0.15, 0.54, 1.2, 0.55, -1.13, -0.24, 0.8, 0.8];
    const tourTurn = T.MathUtils.lerp(angles[step], angles[step + 1], mix);
    const framing = [1, 0.93, 0.96, 0.86, 0.86, 1, 1, 1];
    const tourZoom = T.MathUtils.lerp(framing[step], framing[step + 1], mix);
    const tourDist = narrow ? 3.25 : 2.38;
    const tourScreenShiftX = narrow ? 0 : 0.66 * Math.min(1.2, size.width / Math.max(1, size.height) / 1.45);
    const tourShiftY = narrow ? 0.2 : -0.05 + (1 - tourZoom) * 0.42;

    // 3. Smooth unified interpolation across `blendP` (0 -> 1)
    const b = T.MathUtils.smoothstep(blendP, 0, 1);
    const turn = T.MathUtils.lerp(cinemaTurn, tourTurn, b);
    const dist = T.MathUtils.lerp(cinemaDist, tourDist, b);
    const camY = T.MathUtils.lerp(cinemaCamY, 0.04, b);

    camera.position.set(Math.sin(turn) * dist, camY, Math.cos(turn) * dist);
    camera.lookAt(0, 0, 0);

    // Position the specimen smoothly from cinema track into right-side Tour column
    const worldTourX = Math.cos(turn) * tourScreenShiftX;
    const worldTourZ = -Math.sin(turn) * tourScreenShiftX;
    rigRoot.current.position.set(
      T.MathUtils.lerp(cinemaX, worldTourX, b),
      T.MathUtils.lerp(narrow ? 0.14 : 0, tourShiftY, b),
      T.MathUtils.lerp(cinemaZ, worldTourZ, b)
    );
    const tourScale = narrow ? 0.76 * tourZoom : Math.min(1.02, (size.width / Math.max(1, size.height)) * 0.62) * tourZoom;
    rigRoot.current.scale.setScalar(T.MathUtils.lerp(1, tourScale, b));

    if (keyLight.current) keyLight.current.intensity = 1.2 + 1.9 * ramp(cp, 0, 0.1);

    // 4. Bone Explosion / TMJ / Ivory -> Colorful Morph
    const opening = (1 - b) * ramp(cp, 0.648, 0.7) * (1 - ramp(cp, 0.711, 0.755));
    jawQuat.setFromAxisAngle(JAW_AXIS, opening * 0.34);
    const selected =
      b > 0.2
        ? ""
        : cp < 0.12
          ? ""
          : cp < 0.18
            ? "Frontal"
            : cp < 0.27
              ? "Parietal"
              : cp < 0.345
                ? "Temporal"
                : cp < 0.42
                  ? "Occipital"
                  : cp < 0.49
                    ? ""
                    : cp < 0.55
                      ? "Sphenoid"
                      : cp < 0.61
                        ? "Ethmoid"
                        : cp < 0.645
                          ? ""
                          : cp < 0.76
                            ? "Mandible"
                            : "";

    // Layer 0 (bones) weight in Tour: full on Bones chapter, fades to 0.065 ghost context when Muscles..Organs take over
    const boneTourWeight = step === 0 ? 1 - mix : step === 5 ? mix : 0;
    const boneTourOpacity = 0.065 + boneTourWeight * 0.935;
    const finalBoneOpacity = T.MathUtils.lerp(1, boneTourOpacity, b);

    let attached = false;
    for (const part of prepared.boneParts) {
      const spread = (1 - b) * ramp(cp, 0.42 + part.delay, 0.5 + part.delay) * (1 - ramp(cp, 0.605, 0.645));
      part.mesh.position.copy(part.rest).addScaledVector(part.offset, spread);
      part.mesh.quaternion.copy(part.rotation);
      if (part.name === "Mandible" && opening > 0) {
        part.mesh.position.sub(prepared.jawPivot).applyQuaternion(jawQuat).add(prepared.jawPivot);
        part.mesh.position.z += 0.038 * opening * opening;
        part.mesh.position.y -= 0.018 * opening * opening;
        part.mesh.quaternion.premultiply(jawQuat);
      }

      if (part.name === selected) {
        part.mat.color.copy(HIGHLIGHT_HEX);
        part.mat.emissive.set("#991b1b");
        part.mat.emissiveIntensity = 0.35;
      } else {
        tmpColor.copy(IVORY_HEX).lerp(part.tourColor, b);
        part.mat.color.copy(tmpColor);
        part.mat.emissive.set("#000000");
        part.mat.emissiveIntensity = 0;
      }
      part.mat.roughness = T.MathUtils.lerp(0.75, 0.56, b);
      part.mat.opacity = finalBoneOpacity;
      part.mat.depthWrite = finalBoneOpacity > 0.45;

      if (!attached && part.name === selected && ((selected !== "Parietal" && selected !== "Temporal") || part.side === 1) && anchor.current) {
        anchor.current.position.copy(part.point).addScaledVector(part.offset, spread);
        if (selected === "Mandible") anchor.current.position.sub(prepared.jawPivot).applyQuaternion(jawQuat).add(prepared.jawPivot);
        attached = true;
      }
    }
    if (label.current) {
      label.current.hidden = !attached;
      label.current.textContent = selected;
    }

    // 5. Fade in Upper Layers (Muscles -> Nerves -> Arteries -> Veins -> Organs) only during Tour phase (`b > 0.35`)
    prepared.upperLayers.forEach(({ clone, materials }, idx) => {
      const layerIdx = idx + 1;
      const weight = (step % TOUR_LAYERS.length === layerIdx ? 1 - mix : 0) + ((step + 1) % TOUR_LAYERS.length === layerIdx ? mix : 0);
      const layerOpacity = b * weight;
      clone.visible = layerOpacity > 0.015;
      if (!clone.visible) return;
      materials.forEach((mat) => {
        const baseAlpha = mat.userData.alpha ?? 1;
        mat.opacity = layerOpacity * baseAlpha;
        mat.depthWrite = mat.opacity > 0.65 && baseAlpha === 1;
      });
    });
  });

  return (
    <>
      <hemisphereLight args={["#fffbef", "#525872", 1.3]} />
      <directionalLight ref={keyLight} position={[3, 4, 4]} intensity={2.1} color="#fff2dd" />
      <directionalLight position={[-3, 2, -3]} intensity={1.8} color="#a4ccdc" />
      <group ref={rigRoot}>
        {prepared.boneParts.map((b, i) => (
          <primitive key={i} object={b.mesh} />
        ))}
        <group position={prepared.tourOffset} scale={prepared.tourScale}>
          {prepared.upperLayers.map(({ clone }, idx) => (
            <primitive key={idx} object={clone} />
          ))}
        </group>
        <group ref={anchor}>
          <Html center style={{ pointerEvents: "none" }}>
            <span ref={label} hidden className="sc-label" />
          </Html>
        </group>
      </group>
    </>
  );
}

export function UnifiedLandingSkullCanvas({
  scrollRef,
  reduced,
}: {
  scrollRef: MutableRefObject<UnifiedScrollState>;
  reduced: boolean;
}) {
  return (
    <div className="ma-unified-canvas-wrap" aria-hidden="true">
      <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 2.6], fov: 37 }} fallback={<div />}>
        <Suspense fallback={<StageLoader />}>
          <UnifiedSpecimen scrollRef={scrollRef} reduced={reduced} />
        </Suspense>
      </Canvas>
    </div>
  );
}

export function CinemaOverlaySection({
  sectionRef,
  sceneIndex,
}: {
  sectionRef: React.RefObject<HTMLElement>;
  sceneIndex: number;
}) {
  return (
    <section className="sc-track ma-unified-cinema" id="cinematic-tour" ref={sectionRef}>
      <div className="sc-screen ma-transparent-screen" data-scene={sceneIndex}>
        <div className="sc-copy" key={sceneIndex}>
          {sceneIndex === 0 ? (
            <div className="sc-brand-reveal">
              <img src={medanatLogo} alt="" />
              <strong>MedAnat</strong>
            </div>
          ) : (
            <small>MedAnat / Skull atlas</small>
          )}
          <h2>{CINEMA_SCENES[sceneIndex][1]}</h2>
          <p>{CINEMA_SCENES[sceneIndex][2]}</p>
          {sceneIndex >= 5 && <Link to="/medanat/explore/skull">Explore 3D Anatomy →</Link>}
        </div>
      </div>
    </section>
  );
}
