import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SCENE_CONFIG } from '../../config/sceneConfig';

interface SnowfallProps {
  focusZRef: React.MutableRefObject<number>;
}

/**
 * 60fps InstancedMesh falling 3D snow that recycles smoothly around the current path Z.
 */
export const Snowfall: React.FC<SnowfallProps> = ({ focusZRef }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const count = SCENE_CONFIG.snowCount;
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const particles = useMemo(() => {
    const data: Array<{
      x: number;
      y: number;
      zOffset: number;
      speed: number;
      drift: number;
      phase: number;
      size: number;
    }> = [];
    for (let i = 0; i < count; i++) {
      data.push({
        x: (Math.random() - 0.5) * 26,
        y: Math.random() * 14 + 0.5,
        zOffset: (Math.random() - 0.5) * 30,
        speed: 0.7 + Math.random() * 1.15,
        drift: 0.25 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2,
        size: 0.022 + Math.random() * 0.028,
      });
    }
    return data;
  }, [count]);

  useFrame((state, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const centerZ = focusZRef.current;

    for (let i = 0; i < count; i++) {
      const p = particles[i];
      p.y -= p.speed * dt;
      if (p.y < 0.05) {
        p.y = 13.5 + Math.random() * 2;
      }

      const x = p.x + Math.sin(t * p.drift + p.phase) * 0.45;
      const z = centerZ + p.zOffset;

      dummy.position.set(x, p.y, z);
      dummy.scale.setScalar(p.size);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }

    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} frustumCulled={false}>
      <octahedronGeometry args={[1, 0]} />
      <meshBasicMaterial color="#eef5ff" transparent opacity={0.86} />
    </instancedMesh>
  );
};
