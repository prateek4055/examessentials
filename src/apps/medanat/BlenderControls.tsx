import { useEffect, useRef } from "react";
import { OrbitControls } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";

type BlenderControlsProps = {
  enablePan?: boolean;
  enableZoom?: boolean;
  autoRotate?: boolean;
  autoRotateSpeed?: number;
};

/**
 * Blender-style Turntable 3D Navigation:
 * - Left-drag: 360° Orbit
 * - Right-drag / Shift+Left-drag / 2-finger drag: Screen-space Pan
 * - Scroll / Trackpad Pinch: Unlimited Zoom to cursor
 * - Keys (outside inputs): 1 = Front, 3 = Side, 7 = Top
 */
export default function BlenderControls({
  enablePan = true,
  enableZoom = true,
  autoRotate = false,
  autoRotateSpeed = 0.4,
}: BlenderControlsProps) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera } = useThree();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      const ctrl = controlsRef.current;
      if (!ctrl) return;
      const dist = camera.position.distanceTo(ctrl.target) || 7.5;
      if (e.key === "1") {
        camera.position.set(ctrl.target.x, ctrl.target.y + 0.15, ctrl.target.z + dist);
        ctrl.update();
      } else if (e.key === "3") {
        camera.position.set(ctrl.target.x - dist, ctrl.target.y + 0.15, ctrl.target.z);
        ctrl.update();
      } else if (e.key === "7") {
        camera.position.set(ctrl.target.x, ctrl.target.y + dist, ctrl.target.z + 0.01);
        ctrl.update();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [camera]);

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      screenSpacePanning={true}
      zoomToCursor={true}
      enablePan={enablePan}
      enableZoom={enableZoom}
      enableRotate={true}
      touches={{ ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN }}
      rotateSpeed={0.85}
      zoomSpeed={1.2}
      panSpeed={0.95}
      minDistance={0.01}
      maxDistance={Infinity}
      minPolarAngle={0}
      maxPolarAngle={Math.PI}
      autoRotate={autoRotate}
      autoRotateSpeed={autoRotateSpeed}
    />
  );
}
