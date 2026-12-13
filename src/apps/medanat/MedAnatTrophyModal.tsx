import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, useGLTF } from "@react-three/drei";
import { Check, Lock, RotateCcw, Share2, X } from "lucide-react";
import { MEDANAT_BADGES, type MedAnatBadge, playTrophyFanfare } from "./medanatBadges";
import { BadgeMedallion } from "./MedAnatModals";

const PALETTE_HEX: Record<MedAnatBadge["palette"], { rim: string; face: string; glow: string }> = {
  gold: { rim: "#f59e0b", face: "#78350f", glow: "#fde047" },
  emerald: { rim: "#10b981", face: "#064e3b", glow: "#6ee7b7" },
  crimson: { rim: "#f43f5e", face: "#881337", glow: "#fda4af" },
  violet: { rim: "#8b5cf6", face: "#4c1d95", glow: "#c4b5fd" },
  ruby: { rim: "#ef4444", face: "#7f1d1d", glow: "#fca5a5" },
  bronze: { rim: "#ea580c", face: "#7c2d12", glow: "#fdba74" },
  slate: { rim: "#94a3b8", face: "#1e293b", glow: "#e2e8f0" },
  amber: { rim: "#f59e0b", face: "#92400e", glow: "#fef08a" },
  royal: { rim: "#eab308", face: "#3b0764", glow: "#f9a8d4" },
};

function createEmblemTexture(badge: MedAnatBadge, unlocked: boolean, faceColor: string, rimColor: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createRadialGradient(200, 180, 30, 256, 256, 256);
  if (unlocked) {
    grad.addColorStop(0, rimColor);
    grad.addColorStop(0.55, faceColor);
    grad.addColorStop(1, "#090b10");
  } else {
    grad.addColorStop(0, "#1e293b");
    grad.addColorStop(1, "#090b10");
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle etched rings
  ctx.strokeStyle = unlocked ? "rgba(255,255,255,0.22)" : "rgba(255,255,255,0.06)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(256, 256, 200, 0, Math.PI * 2);
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.globalAlpha = unlocked ? 1 : 0.28;
  ctx.font = "190px Apple Color Emoji, Segoe UI Emoji, sans-serif";
  ctx.fillText(badge.icon, 256, 260);
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildMedallionShape(shapeType: MedAnatBadge["shape"], radius: number): THREE.Shape {
  const s = new THREE.Shape();
  if (shapeType === "coin") {
    s.absarc(0, 0, radius, 0, Math.PI * 2, false);
  } else if (shapeType === "hex") {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
      const x = Math.cos(a) * radius;
      const y = Math.sin(a) * radius;
      if (i === 0) s.moveTo(x, y);
      else s.lineTo(x, y);
    }
    s.closePath();
  } else if (shapeType === "shield") {
    s.moveTo(-radius * 0.78, radius * 0.85);
    s.lineTo(radius * 0.78, radius * 0.85);
    s.lineTo(radius * 0.78, -radius * 0.1);
    s.quadraticCurveTo(radius * 0.78, -radius * 0.75, 0, -radius);
    s.quadraticCurveTo(-radius * 0.78, -radius * 0.75, -radius * 0.78, -radius * 0.1);
    s.closePath();
  } else {
    s.moveTo(-radius * 0.75, -radius * 0.9);
    s.lineTo(radius * 0.75, -radius * 0.9);
    s.lineTo(radius * 0.75, radius * 0.15);
    s.absarc(0, radius * 0.15, radius * 0.75, 0, Math.PI, false);
    s.closePath();
  }
  return s;
}

function StarDust({ color }: { color: string }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const count = 1100;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      // The trophy stays central, while the dust occupies the full cinematic
      // viewport so the scene does not feel like a small boxed modal.
      arr[i * 3] = (Math.random() - 0.5) * 30;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 18;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 9 - 1;
    }
    return arr;
  }, []);

  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.04;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={1100} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.04} color={color} transparent opacity={0.78} depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}

function ProceduralTrophy3DModel({ badge, unlocked, replayKey }: { badge: MedAnatBadge; unlocked: boolean; replayKey: number }) {
  const groupRef = useRef<THREE.Group>(null);
  const ageRef = useRef(0);
  const colors = PALETTE_HEX[badge.palette];

  useEffect(() => {
    ageRef.current = 0;
  }, [replayKey, badge.id]);

  const { rimGeo, faceGeo, emblemTex } = useMemo(() => {
    const outer = buildMedallionShape(badge.shape, 1.32);
    const rim = new THREE.ExtrudeGeometry(outer, {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.07,
      bevelSize: 0.06,
      bevelSegments: 4,
    });
    rim.center();

    const inner = buildMedallionShape(badge.shape, 1.12);
    const face = new THREE.ExtrudeGeometry(inner, {
      depth: 0.26,
      bevelEnabled: false,
    });
    face.center();

    // Normalize UVs on face so icon centers cleanly
    const pos = face.attributes.position;
    const uvs = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) {
      uvs[i * 2] = (pos.getX(i) / 2.24) + 0.5;
      uvs[i * 2 + 1] = (pos.getY(i) / 2.24) + 0.5;
    }
    face.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));

    const tex = createEmblemTexture(badge, unlocked, colors.face, colors.rim);
    return { rimGeo: rim, faceGeo: face, emblemTex: tex };
  }, [badge, unlocked, colors.face, colors.rim]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    ageRef.current += delta;
    const t = Math.min(1, ageRef.current / 0.65);
    const ease = 1 - Math.pow(1 - t, 3);
    if (ageRef.current < 0.72) {
      groupRef.current.rotation.y = (1 - ease) * Math.PI * 2.5;
      groupRef.current.scale.setScalar(0.35 + ease * 0.65);
    } else {
      groupRef.current.rotation.y += Math.sin(ageRef.current * 0.9) * delta * 0.18;
    }
  });

  return (
    <group ref={groupRef}>
      <mesh geometry={rimGeo}>
        <meshStandardMaterial
          color={unlocked ? colors.rim : "#334155"}
          metalness={unlocked ? 0.88 : 0.45}
          roughness={unlocked ? 0.22 : 0.65}
          emissive={unlocked ? colors.rim : "#000000"}
          emissiveIntensity={unlocked ? 0.18 : 0}
        />
      </mesh>
      <mesh geometry={faceGeo}>
        <meshStandardMaterial
          map={emblemTex}
          metalness={unlocked ? 0.35 : 0.2}
          roughness={unlocked ? 0.35 : 0.75}
        />
      </mesh>
    </group>
  );
}

/**
 * Renders the supplied badge GLB only for the badge currently being inspected.
 * The scene is cloned so Drei's cached asset remains immutable and can be
 * reused when a learner replays the same achievement.
 */
function GLBBadgeModel({ badge, unlocked, replayKey }: { badge: MedAnatBadge; unlocked: boolean; replayKey: number }) {
  const groupRef = useRef<THREE.Group>(null);
  const ageRef = useRef(0);
  const { scene } = useGLTF(badge.assetPath!);
  const colors = PALETTE_HEX[badge.palette];
  const model = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      child.castShadow = true;
      child.receiveShadow = true;
      child.material = Array.isArray(child.material)
        ? child.material.map((material) => material.clone())
        : child.material.clone();
      const materials = Array.isArray(child.material) ? child.material : [child.material];
      materials.forEach((material) => {
        if (material instanceof THREE.MeshStandardMaterial) {
          material.metalness = unlocked ? Math.max(material.metalness, 0.55) : 0.2;
          material.roughness = unlocked ? Math.min(material.roughness, 0.38) : 0.78;
          material.transparent = !unlocked;
          material.opacity = unlocked ? 1 : 0.52;
          if (unlocked) {
            material.emissive = new THREE.Color(colors.glow);
            material.emissiveIntensity = Math.max(material.emissiveIntensity, 0.08);
          }
        }
      });
    });
    const bounds = new THREE.Box3().setFromObject(clone);
    const size = bounds.getSize(new THREE.Vector3());
    const center = bounds.getCenter(new THREE.Vector3());
    const maxDimension = Math.max(size.x, size.y, size.z) || 1;
    clone.position.sub(center);
    clone.scale.setScalar(2.25 / maxDimension);
    return clone;
  }, [scene, unlocked, colors.glow]);

  useEffect(() => {
    ageRef.current = 0;
  }, [replayKey, badge.id]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    ageRef.current += delta;
    const t = Math.min(1, ageRef.current / 0.7);
    const ease = 1 - Math.pow(1 - t, 3);
    groupRef.current.scale.setScalar(0.25 + ease * 0.75);
    groupRef.current.rotation.y = ageRef.current < 0.78 ? (1 - ease) * Math.PI * 2.2 : ageRef.current * 0.16;
  });

  return <group ref={groupRef}><primitive object={model} /></group>;
}

function Trophy3DModel({ badge, unlocked, replayKey }: { badge: MedAnatBadge; unlocked: boolean; replayKey: number }) {
  if (!badge.assetPath) return <ProceduralTrophy3DModel badge={badge} unlocked={unlocked} replayKey={replayKey} />;
  return (
    <Suspense fallback={<ProceduralTrophy3DModel badge={badge} unlocked={unlocked} replayKey={replayKey} />}>
      <GLBBadgeModel badge={badge} unlocked={unlocked} replayKey={replayKey} />
    </Suspense>
  );
}

export function MedAnatTrophyModal({
  badge,
  unlocked,
  unlockedCount,
  onClose,
}: {
  badge: MedAnatBadge | null;
  unlocked: boolean;
  unlockedCount: number;
  onClose: () => void;
}) {
  const [replayKey, setReplayKey] = useState(0);
  const [flash, setFlash] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!badge) return;
    setFlash(true);
    setReplayKey((k) => k + 1);
    if (unlocked) playTrophyFanfare();
    const timer = window.setTimeout(() => setFlash(false), 900);
    return () => window.clearTimeout(timer);
  }, [badge, unlocked]);

  if (!badge) return null;

  const colors = PALETTE_HEX[badge.palette];

  function handleWitnessAgain() {
    setFlash(true);
    setReplayKey((k) => k + 1);
    playTrophyFanfare();
    window.setTimeout(() => setFlash(false), 900);
  }

  function handleShare() {
    const text = `I just unlocked "${badge?.label}" (${badge?.rarity}) on MedAnat 3D Anatomy Atlas! 🏆`;
    navigator.clipboard?.writeText(`${text} https://examessentials.in/medanat`);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="ma-trophy-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <button type="button" className="ma-trophy-close" onClick={onClose} aria-label="Close trophy view">
        <X size={20} />
      </button>

      {flash && unlocked && (
        <div
          className="ma-trophy-flash"
          style={{ background: `radial-gradient(circle, ${colors.glow}99 0%, ${colors.rim}33 38%, transparent 72%)` }}
        />
      )}

      <div className="ma-trophy-stage" onClick={(e) => e.stopPropagation()}>
        <div className="ma-trophy-canvas-wrap">
          <Canvas camera={{ position: [0, 0, 4.3], fov: 38 }}>
            <ambientLight intensity={0.85} />
            <directionalLight position={[4, 6, 5]} intensity={2.2} color="#fff7ed" />
            <directionalLight position={[-4, -3, 3]} intensity={1.1} color={colors.glow} />
            <pointLight position={[0, 0, 3]} intensity={unlocked ? 1.8 : 0.4} color={colors.glow} />
            <StarDust color={unlocked ? colors.glow : "#64748b"} />
            <Trophy3DModel badge={badge} unlocked={unlocked} replayKey={replayKey} />
            <OrbitControls enableZoom={false} enablePan={false} rotateSpeed={0.85} />
          </Canvas>
        </div>

        <div className="ma-trophy-copy">
          <span className="ma-trophy-kicker" style={{ color: unlocked ? colors.glow : "#94a3b8" }}>
            {unlocked ? `MASTERY ${badge.masterySequence ?? ""} · ${badge.masteryTier ?? badge.rarity}` : `LOCKED · MASTERY ${badge.masterySequence ?? ""} · ${badge.masteryTier ?? badge.rarity}`}
          </span>
          <h2 className="ma-trophy-title">{badge.label}</h2>
          <p className="ma-trophy-quote">{badge.quote}</p>
          <p className="ma-trophy-req">
            {!unlocked && <Lock size={12} />} {badge.desc} · <span>{unlockedCount} of {MEDANAT_BADGES.length} earned</span>
          </p>

          <div className="ma-trophy-actions">
            <button type="button" className="ma-trophy-btn" onClick={handleWitnessAgain}>
              <RotateCcw size={13} /> WITNESS AGAIN
            </button>
            <button type="button" className="ma-trophy-btn" onClick={handleShare}>
              {copied ? <Check size={13} /> : <Share2 size={13} />} {copied ? "COPIED" : "SHARE"}
            </button>
          </div>
          <small className="ma-trophy-hint">Drag medallion to inspect 360° in 3D</small>
        </div>
      </div>
    </div>
  );
}

export function MedAnatBadgesGalleryModal({
  open,
  earnedSet,
  onClose,
  onSelectBadge,
}: {
  open: boolean;
  earnedSet: Set<string>;
  onClose: () => void;
  onSelectBadge: (badge: MedAnatBadge) => void;
}) {
  const [filter, setFilter] = useState<"all" | "unlocked" | "locked">("all");
  if (!open) return null;

  const list = MEDANAT_BADGES.filter((b) => {
    const has = earnedSet.has(b.id);
    if (filter === "unlocked") return has;
    if (filter === "locked") return !has;
    return true;
  });

  return (
    <div className="ma-modal-backdrop" onClick={onClose}>
      <div className="ma-modal-card ma-gallery-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <button type="button" className="ma-modal-close" onClick={onClose} aria-label="Close">
          <X size={18} />
        </button>

        <div className="ma-gallery-head">
          <div>
            <h2>Hall of Mastery 🏆</h2>
            <p>{earnedSet.size} of 50 badges unlocked — click any medallion to inspect in 3D</p>
          </div>
          <div className="ma-gallery-tabs">
            {(["all", "unlocked", "locked"] as const).map((f) => (
              <button key={f} type="button" className={filter === f ? "active" : ""} onClick={() => setFilter(f)}>
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="ma-gallery-grid">
          {list.map((b) => {
            const has = earnedSet.has(b.id);
            return (
              <button
                key={b.id}
                type="button"
                className={`ma-gallery-item ${has ? "unlocked" : "locked"}`}
                onClick={() => onSelectBadge(b)}
              >
                <BadgeMedallion badge={b} unlocked={has} size={52} />
                <strong>{b.label}</strong>
                <span>#{String(b.masterySequence ?? 0).padStart(2, "0")} · {b.masteryTier ?? b.rarity}</span>
                <small>{b.desc}</small>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
