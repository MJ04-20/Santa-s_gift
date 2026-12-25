import React, { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { ExperienceAct } from '../../config/sceneConfig';
import { SCENE_CONFIG } from '../../config/sceneConfig';

interface CameraRigProps {
  act: ExperienceAct;
  walkZRef: React.MutableRefObject<number>;
}

/**
 * Responsive 3D Camera Rig:
 * - Dynamically adjusts FOV & distance for narrow portrait phones vs. wide landscape screens
 *   so Mahima, Mrutyunjay, Santa, and alternating photo frames never clip.
 * - Uses smooth damped interpolation across all 3 acts & finale.
 */
export const CameraRig: React.FC<CameraRigProps> = ({ act, walkZRef }) => {
  const { camera, size } = useThree();
  const desiredPos = useRef(new THREE.Vector3(0, 2.4, 6.2));
  const desiredLook = useRef(new THREE.Vector3(0, 1.25, 0));
  const currentLook = useRef(new THREE.Vector3(0, 1.25, 0));

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const aspect = size.width / Math.max(1, size.height);
    const isPortrait = aspect < 0.85;
    const portraitExtraZ = isPortrait ? THREE.MathUtils.clamp((0.85 - aspect) * 9.5, 0, 4.0) : 0;

    // Dynamically adjust FOV for comfortable framing on narrow phones
    if (camera instanceof THREE.PerspectiveCamera) {
      const targetFov = isPortrait ? 56 : 44;
      if (Math.abs(camera.fov - targetFov) > 0.1) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, 1 - Math.exp(-5 * dt));
        camera.updateProjectionMatrix();
      }
    }

    const z = walkZRef.current;

    if (act === 'splash' || act === 'act1') {
      desiredPos.current.set(0.05, 2.35, 5.8 + portraitExtraZ);
      desiredLook.current.set(0.0, 1.32, -0.35);
    } else if (act === 'act2') {
      desiredPos.current.set(0.0, 2.28, 5.45 + portraitExtraZ);
      desiredLook.current.set(0.0, 1.25, -0.2);
    } else if (act === 'act3') {
      desiredPos.current.set(0, 2.65 + (isPortrait ? 0.35 : 0), z + 5.7 + portraitExtraZ * 0.65);
      desiredLook.current.set(0, 1.35, z - 3.8);
    } else {
      // Finale: generous framing under the glowing Christmas arch & crown star
      const endZ = SCENE_CONFIG.pathEndZ;
      desiredPos.current.set(0, 2.45 + (isPortrait ? 0.25 : 0), endZ + 6.8 + portraitExtraZ * 1.15);
      desiredLook.current.set(0, 2.15, endZ - 1.5);
    }

    const smooth = 1 - Math.exp(-3.8 * dt);
    camera.position.lerp(desiredPos.current, smooth);
    currentLook.current.lerp(desiredLook.current, smooth);
    camera.lookAt(currentLook.current);
  });

  return null;
};
