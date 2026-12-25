import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SCENE_CONFIG } from '../../config/sceneConfig';
import { getGlowSpriteTexture } from '../../utils/proceduralTextures';

interface FinaleArchProps {
  active: boolean;
  heartBurstTick: number;
}

const HEART_COUNT = 34;

/**
 * Grand glowing Christmas Finale Arch with rising 3D hearts
 * and interactive heart-burst launches triggered by the user.
 */
export const FinaleArch: React.FC<FinaleArchProps> = ({ active, heartBurstTick }) => {
  const heartsRef = useRef<THREE.InstancedMesh>(null);
  const glowTex = useMemo(() => getGlowSpriteTexture(), []);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const zPos = SCENE_CONFIG.pathEndZ - 1.8;

  // Extruded 3D heart geometry
  const heartGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0.25);
    shape.bezierCurveTo(0, 0.25, -0.35, 0.65, -0.7, 0.35);
    shape.bezierCurveTo(-1.0, 0.05, -0.8, -0.45, 0, -0.85);
    shape.bezierCurveTo(0.8, -0.45, 1.0, 0.05, 0.7, 0.35);
    shape.bezierCurveTo(0.35, 0.65, 0, 0.25, 0, 0.25);

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.06,
      bevelSegments: 2,
    });
    geo.center();
    return geo;
  }, []);

  const hearts = useMemo(() => {
    return Array.from({ length: HEART_COUNT }, (_, i) => ({
      x: (Math.random() - 0.5) * 4.8,
      y: Math.random() * 5.2,
      z: (Math.random() - 0.5) * 2.4,
      speed: 0.75 + Math.random() * 0.9,
      drift: 0.5 + Math.random() * 1.1,
      phase: i * 0.7,
      scale: 0.14 + Math.random() * 0.12,
      burstBoost: 0,
    }));
  }, []);

  // Trigger an energetic upward burst whenever the user taps "Send a Heart ❤️"
  useEffect(() => {
    if (heartBurstTick === 0) return;
    hearts.forEach((h, idx) => {
      if (idx % 2 === heartBurstTick % 2) {
        h.y = 0.6 + Math.random() * 0.7;
        h.x = (Math.random() - 0.5) * 2.2;
        h.burstBoost = 2.4;
      }
    });
  }, [heartBurstTick, hearts]);

  useFrame((state, delta) => {
    const mesh = heartsRef.current;
    if (!mesh) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    for (let i = 0; i < HEART_COUNT; i++) {
      const h = hearts[i];
      if (active) {
        h.y += (h.speed + h.burstBoost) * dt;
        h.burstBoost = Math.max(0, h.burstBoost - dt * 2.2);
        if (h.y > 6.6) {
          h.y = 0.4 + Math.random() * 0.6;
          h.x = (Math.random() - 0.5) * 4.6;
        }
      }

      const visibilityScale = active ? h.scale * Math.min(1, h.y / 1.1) : 0.0001;
      dummy.position.set(
        h.x + Math.sin(t * h.drift + h.phase) * 0.25,
        h.y,
        h.z,
      );
      dummy.rotation.set(0, Math.sin(t * 1.5 + h.phase) * 0.45, 0);
      dummy.scale.setScalar(visibilityScale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  // Arch light dots
  const archLights = useMemo(() => {
    const arr: Array<[number, number, number]> = [];
    for (let i = 0; i < 19; i++) {
      const theta = (i / 18) * Math.PI;
      arr.push([Math.cos(theta) * 3.1, 1.9 + Math.sin(theta) * 3.1, 0.08]);
    }
    return arr;
  }, []);

  return (
    <group position={[0, 0, zPos]}>
      {/* Grand Festive Arch Pillars */}
      <mesh position={[-3.1, 0.95, 0]}>
        <cylinderGeometry args={[0.14, 0.17, 1.9, 12]} />
        <meshStandardMaterial color="#1f634b" roughness={0.78} />
      </mesh>
      <mesh position={[3.1, 0.95, 0]}>
        <cylinderGeometry args={[0.14, 0.17, 1.9, 12]} />
        <meshStandardMaterial color="#1f634b" roughness={0.78} />
      </mesh>
      <mesh position={[0, 1.9, 0]}>
        <torusGeometry args={[3.1, 0.16, 12, 36, Math.PI]} />
        <meshStandardMaterial color="#237054" roughness={0.75} />
      </mesh>

      {/* Golden Ribbon Accent Arch */}
      <mesh position={[0, 1.9, 0]}>
        <torusGeometry args={[3.1, 0.05, 8, 36, Math.PI]} />
        <meshStandardMaterial
          color="#ffd870"
          emissive="#f5ad38"
          emissiveIntensity={1.2}
          roughness={0.3}
        />
      </mesh>

      {/* Warm Arch Lights */}
      {archLights.map((p, idx) => (
        <mesh key={idx} position={p}>
          <sphereGeometry args={[0.085, 8, 8]} />
          <meshBasicMaterial color={idx % 2 === 0 ? '#ffe596' : '#ff8aa3'} />
        </mesh>
      ))}

      {/* Crown Star + Glow Halo */}
      <mesh position={[0, 5.15, 0]}>
        <octahedronGeometry args={[0.3, 0]} />
        <meshStandardMaterial
          color="#fff1b8"
          emissive="#ffc44d"
          emissiveIntensity={2.4}
        />
      </mesh>
      <sprite position={[0, 5.15, 0]} scale={[2.2, 2.2, 1]}>
        <spriteMaterial
          map={glowTex}
          color="#ffda82"
          transparent
          opacity={0.88}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </sprite>
      <pointLight position={[0, 3.6, 1.5]} color="#ffd084" intensity={3.2} distance={10} />

      {/* Rising 3D Hearts */}
      <instancedMesh
        ref={heartsRef}
        args={[heartGeometry, undefined, HEART_COUNT]}
        frustumCulled={false}
      >
        <meshStandardMaterial
          color="#ff5e7e"
          emissive="#d82b52"
          emissiveIntensity={0.85}
          roughness={0.3}
        />
      </instancedMesh>
    </group>
  );
};
