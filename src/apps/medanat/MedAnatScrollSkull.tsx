import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Html, useGLTF, useProgress } from "@react-three/drei";
import * as THREE from "three";

const layers = [
  ["bones", /_(Bone|Facet)_/, "#f5cf98"],
  ["muscles", /_(Muscle|Tendon)_/, "#c64d46"],
  ["nerves", /_(Nerve|Ganglion)_/, "#ffba29"],
  ["arteries", /_Artery_/, "#ef293c"],
  ["veins", /_(Vein|Sinus)_/, "#397be2"],
  ["organs", /_(Brain|CNS|Eye|Oral|Respiratory|Salivary|Integumentary)_/, "#ef9990"],
] as const;
const textureSource = "/models/medanat/regions/muscular/head-and-neck.glb";
const urls = layers.map(([file]) => `/models/medanat/skull/${file}.glb`);

export function SkullTourCanvas({ progressRef, reducedMotion }: {
  progressRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
}) {
  return (
    <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 8.7], fov: 36 }}
      fallback={<p>Explore the skull in the atlas.</p>}>
      <ambientLight intensity={0.85} />
      <directionalLight position={[4, 5, 6]} intensity={2.3} color="#fff2dd" />
      <directionalLight position={[-5, 0, 2]} intensity={1.2} color="#ffd4cb" />
      <Suspense fallback={<Loader />}>
        <ScrollSkullModel progressRef={progressRef} reducedMotion={reducedMotion} />
      </Suspense>
    </Canvas>
  );
}

function Loader() {
  const { progress } = useProgress();
  return (
    <Html center>
      <div className="ma-scroll-skull-loader">
        <strong>{Math.round(progress)}%</strong>
        <span>Preparing the skull</span>
      </div>
    </Html>
  );
}

function ScrollSkullModel({ progressRef, reducedMotion }: { progressRef: React.MutableRefObject<number>; reducedMotion: boolean }) {
  const models = useGLTF(urls, "/draco/");
  const atlas = useGLTF(textureSource, "/draco/");
  const group = useRef<THREE.Group>(null);
  const prepared = useMemo(() => {
    // Regional exports retain the source material IDs and UVs, but omit the images.
    const textures = new Map<string, THREE.MeshStandardMaterial>();
    const sourceId = (material: THREE.Material) => material.name.split("/").pop()?.trim();
    atlas.scene.traverse(node => {
      if (!(node instanceof THREE.Mesh) || !node.material.map) return;
      const id = sourceId(node.material);
      if (id) textures.set(id, node.material);
    });

    // All exports share Blender coordinates. Center and scale the entire stack once.
    const stack = models.map(({ scene }, index) => {
      const clone = scene.clone(true);
      const [, include, base] = layers[index];
      const materials = new Map<string, THREE.MeshStandardMaterial>();
      clone.traverse(node => {
        if (!(node instanceof THREE.Mesh)) return;
        const eye = /_Eye_/.test(node.name);
        if (/_Integumentary_(Cornea|Iris|Pupil|Sclera|Lacrimal_Gland)/i.test(node.name)) {
          node.visible = false;
          return;
        }
        if (index !== 5 && (eye || /Lacrimal_Gland/i.test(node.name))) {
          node.visible = false;
          return;
        }
        node.visible = include.test(node.name) && !/Cervical|Atlas|Axis|Hyoid/i.test(node.name);
        // The export also tags meninges and inner-ear structures as nerves.
        if (index === 2 && /Arachnoid|Labyrinth|Falx_|Dura_|Tentorium|Cochlea|Cochlear_Duct|Semicircular|Tympanic|Vestibule|Pia_Mater/i.test(node.name)) {
          node.visible = false;
        }
        if (!node.visible) return;
        if (index === 1 || eye) {
          const id = sourceId(node.material) ?? "";
          const source = textures.get(id);
          const cornea = /_Cornea/.test(node.name);
          if (source || cornea) {
            if (!materials.has(id)) {
              const material = cornea
                ? new THREE.MeshPhysicalMaterial({
                    color: "#e0f2fe",
                    roughness: 0.06,
                    metalness: 0.02,
                    clearcoat: 1,
                    clearcoatRoughness: 0.05,
                    transparent: true,
                    depthWrite: false,
                    side: THREE.FrontSide,
                  })
                : (source?.clone() ?? new THREE.MeshStandardMaterial());
              if (!cornea) {
                material.color.set("#ffffff");
                material.normalScale.setScalar(eye ? 1 : 1.55);
                material.roughness = eye ? 0.28 : 0.44;
                material.metalness = 0.02;
                material.transparent = true;
                material.side = THREE.DoubleSide;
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
        if (index === 0) {
          if (/mandib|maxilla|zygom|nasal|lacrimal|palatine|vomer/i.test(node.name)) color = "#f18b6d";
          if (/temporal|sphenoid|ethmoid/i.test(node.name)) color = "#d47c93";
        }
        if (/_Tendon_/.test(node.name)) color = "#efd6bb";
        if (/_Eye_/.test(node.name)) color = /iris|pupil/i.test(node.name) ? "#39616f" : "#fff6ea";
        if (/_Salivary_|_Respiratory_/.test(node.name)) color = "#e8ad65";
        if (!materials.has(color)) materials.set(color, new THREE.MeshStandardMaterial({
          color, roughness: 0.56, transparent: true,
        }));
        node.material = materials.get(color)!;
      });
      return { clone, materials };
    });
    const box = new THREE.Box3();
    stack[0].clone.updateMatrixWorld(true);
    stack[0].clone.traverseVisible(node => {
      if (node instanceof THREE.Mesh) box.expandByObject(node);
    });
    const size = box.getSize(new THREE.Vector3());
    const scale = 3.85 / Math.max(size.x, size.y, size.z);
    const offset = box.getCenter(new THREE.Vector3()).multiplyScalar(-scale);
    return { stack, scale, offset };
  }, [models, atlas]);

  useEffect(() => () => {
    prepared.stack.forEach(layer => layer.materials.forEach(material => material.dispose()));
  }, [prepared]);

  useFrame(({ size }) => {
    if (!group.current) return;
    const p = Math.min(6, reducedMotion ? Math.round(progressRef.current) : progressRef.current);
    const step = Math.floor(p);
    const mix = THREE.MathUtils.smoothstep(p - step, 0.22, 0.78);
    const angles = [-0.15, 0.54, 1.2, 0.55, -1.13, -0.24, 0.8, 0.8];
    group.current.rotation.y = reducedMotion ? 0.45 : THREE.MathUtils.lerp(angles[step], angles[step + 1], mix);
    const framing = [1, 0.93, 0.96, 0.86, 0.86, 1, 1, 1];
    const zoom = THREE.MathUtils.lerp(framing[step], framing[step + 1], mix);
    group.current.position.y = (1 - zoom) * 1.8;
    group.current.scale.setScalar(zoom * Math.min(1, size.width / size.height * 1.12));
    prepared.stack.forEach(({ clone, materials }, index) => {
      const weight = (step % layers.length === index ? 1 - mix : 0)
        + ((step + 1) % layers.length === index ? mix : 0);
      const opacity = index === 0 ? 0.065 + weight * 0.935 : weight;
      clone.visible = opacity > 0.001;
      if (!clone.visible) return;
      materials.forEach(material => {
        material.opacity = opacity * (material.userData.alpha ?? 1);
        material.depthWrite = material.opacity >= 0.5;
      });
    });
  });

  return <group ref={group}>
    <group scale={prepared.scale} position={prepared.offset}>
      {prepared.stack.map(({ clone }) => <primitive key={clone.uuid} object={clone} />)}
    </group>
  </group>;
}

useGLTF.preload(urls[0], "/draco/");
