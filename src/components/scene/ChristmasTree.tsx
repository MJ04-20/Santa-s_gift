import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getGlowSpriteTexture } from '../../utils/proceduralTextures';

interface ChristmasTreeProps {
  position?: [number, number, number];
  scale?: number;
}

/**
 * Hero glowing 3D Christmas tree with instanced warm fairy lights,
 * festive ornaments, and a pulsing golden star topper.
 */
export const ChristmasTree: React.FC<ChristmasTreeProps> = ({
  position = [-2.2, 0, -1.2],
  scale = 1,
}) => {
  const starRef = useRef<THREE.Mesh>(null);
  const bulbsRef = useRef<THREE.InstancedMesh>(null);
  const glowTex = useMemo(() => getGlowSpriteTexture(), []);

  // Spiral fairy light coordinates around the tree
  const bulbData = useMemo(() => {
    const items: Array<{ pos: [number, number, number]; color: string }> = [];
    const colors = ['#ffe184', '#ff9e5e', '#fff5cc', '#ff6b7c'];
    const total = 44;
    for (let i = 0; i < total; i++) {
      const t = i / total;
      const y = 0.85 + t * 2.85;
      const radius = (1 - t) * 1.18 + 0.14;
      const angle = t * Math.PI * 10;
      items.push({
        pos: [Math.cos(angle) * radius, y, Math.sin(angle) * radius],
        color: colors[i % colors.length],
      });
    }
    return items;
  }, []);

  useEffect(() => {
    const mesh = bulbsRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    bulbData.forEach((b, i) => {
      dummy.position.set(...b.pos);
      dummy.scale.setScalar(0.055);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      color.set(b.color);
      mesh.setColorAt(i, color);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [bulbData]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (starRef.current) {
      starRef.current.rotation.y = t * 0.9;
      const pulse = 1 + Math.sin(t * 3.1) * 0.08;
      starRef.current.scale.setScalar(pulse);
    }
  });

  return (
    <group position={position} scale={scale}>
      {/* Tree Trunk */}
      <mesh position={[0, 0.42, 0]}>
        <cylinderGeometry args={[0.2, 0.28, 0.85, 12]} />
        <meshStandardMaterial color="#4e3121" roughness={0.9} />
      </mesh>

      {/* Layered Pine Cones */}
      <mesh position={[0, 1.35, 0]}>
        <coneGeometry args={[1.38, 1.55, 14]} />
        <meshStandardMaterial color="#144535" roughness={0.82} />
      </mesh>
      <mesh position={[0, 2.25, 0]}>
        <coneGeometry args={[1.08, 1.4, 14]} />
        <meshStandardMaterial color="#195541" roughness={0.82} />
      </mesh>
      <mesh position={[0, 3.05, 0]}>
        <coneGeometry args={[0.76, 1.2, 14]} />
        <meshStandardMaterial color="#1f664d" roughness={0.8} />
      </mesh>

      {/* Instanced Glowing Fairy Lights */}
      <instancedMesh ref={bulbsRef} args={[undefined, undefined, bulbData.length]}>
        <sphereGeometry args={[1, 8, 8]} />
        <meshBasicMaterial color="#ffffff" />
      </instancedMesh>

      {/* Glowing Golden Star Topper */}
      <mesh ref={starRef} position={[0, 3.82, 0]}>
        <octahedronGeometry args={[0.24, 0]} />
        <meshStandardMaterial
          color="#ffe999"
          emissive="#ffbe44"
          emissiveIntensity={2.2}
          roughness={0.2}
        />
      </mesh>

      {/* Additive Star Glow Halo */}
      <sprite position={[0, 3.82, 0]} scale={[1.55, 1.55, 1]}>
        <spriteMaterial
          map={glowTex}
          color="#ffd778"
          transparent
          opacity={0.85}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </sprite>

      {/* Warm Tree Light */}
      <pointLight position={[0.4, 2.3, 0.8]} color="#ffcb74" intensity={2.6} distance={8} />
    </group>
  );
};
