import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SCENE_CONFIG } from '../../config/sceneConfig';

/**
 * Midnight winter environment: twinkling starry sky (InstancedMesh),
 * soft snow ground, cozy moonlight/warm lighting, and flanking pine trees
 * spanning the entire 18-photo memory pathway.
 */
export const MidnightEnvironment: React.FC = () => {
  const starMeshRef = useRef<THREE.InstancedMesh>(null);
  const starCount = SCENE_CONFIG.starCount;
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const stars = useMemo(() => {
    const arr: Array<{ x: number; y: number; z: number; baseScale: number; phase: number }> = [];
    for (let i = 0; i < starCount; i++) {
      arr.push({
        x: (Math.random() - 0.5) * 95,
        y: 12 + Math.random() * 28,
        z: 12 - Math.random() * 165,
        baseScale: 0.06 + Math.random() * 0.11,
        phase: Math.random() * Math.PI * 2,
      });
    }
    return arr;
  }, [starCount]);

  useFrame((state) => {
    const mesh = starMeshRef.current;
    if (!mesh) return;
    const t = state.clock.elapsedTime;
    for (let i = 0; i < starCount; i++) {
      const s = stars[i];
      const twinkle = 0.65 + Math.sin(t * 2.2 + s.phase) * 0.35;
      dummy.position.set(s.x, s.y, s.z);
      dummy.scale.setScalar(s.baseScale * twinkle);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  // Flanking snow-dusted pine trees spanning Z = 3 down to Z = -128
  const pinePositions = useMemo(() => {
    const list: Array<{ x: number; z: number; scale: number }> = [];
    for (let z = 3; z >= -128; z -= 4.4) {
      const jitterL = ((Math.abs(z * 13) % 10) / 10) * 1.4;
      const jitterR = ((Math.abs(z * 17) % 10) / 10) * 1.4;
      list.push({ x: -5.4 - jitterL, z: z + 0.5, scale: 0.85 + (Math.abs(z) % 3) * 0.16 });
      list.push({ x: 5.4 + jitterR, z: z - 0.4, scale: 0.9 + (Math.abs(z + 1) % 3) * 0.14 });
    }
    return list;
  }, []);

  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const foliageLowRef = useRef<THREE.InstancedMesh>(null);
  const foliageMidRef = useRef<THREE.InstancedMesh>(null);
  const foliageTopRef = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    const d = new THREE.Object3D();
    pinePositions.forEach((p, idx) => {
      // Trunk
      d.position.set(p.x, 0.45 * p.scale, p.z);
      d.scale.set(p.scale, p.scale, p.scale);
      d.updateMatrix();
      trunkRef.current?.setMatrixAt(idx, d.matrix);

      // Lower pine tier
      d.position.set(p.x, 1.35 * p.scale, p.z);
      d.updateMatrix();
      foliageLowRef.current?.setMatrixAt(idx, d.matrix);

      // Mid pine tier
      d.position.set(p.x, 2.2 * p.scale, p.z);
      d.updateMatrix();
      foliageMidRef.current?.setMatrixAt(idx, d.matrix);

      // Top pine tier
      d.position.set(p.x, 2.95 * p.scale, p.z);
      d.updateMatrix();
      foliageTopRef.current?.setMatrixAt(idx, d.matrix);
    });

    if (trunkRef.current) trunkRef.current.instanceMatrix.needsUpdate = true;
    if (foliageLowRef.current) foliageLowRef.current.instanceMatrix.needsUpdate = true;
    if (foliageMidRef.current) foliageMidRef.current.instanceMatrix.needsUpdate = true;
    if (foliageTopRef.current) foliageTopRef.current.instanceMatrix.needsUpdate = true;
  }, [pinePositions]);

  return (
    <group>
      {/* Background & Atmospheric Midnight Fog */}
      <color attach="background" args={[SCENE_CONFIG.skyColor]} />
      <fog
        attach="fog"
        args={[SCENE_CONFIG.fogColor, SCENE_CONFIG.fogNear, SCENE_CONFIG.fogFar]}
      />

      {/* Cozy Midnight Lighting */}
      <ambientLight intensity={0.72} color="#9db8e2" />
      <hemisphereLight args={['#b8d2ff', '#22304e', 0.75]} />
      <directionalLight position={[6, 14, 10]} intensity={1.18} color="#fff0d4" />
      <directionalLight position={[-8, 9, -60]} intensity={0.55} color="#a4c8ff" />

      {/* Snowy Ground Plane extended for 18-photo walkway */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -60]}>
        <planeGeometry args={[120, 190]} />
        <meshStandardMaterial color="#d8e3f4" roughness={0.92} metalness={0.05} />
      </mesh>

      {/* Instanced Twinkling Starry Sky */}
      <instancedMesh ref={starMeshRef} args={[undefined, undefined, starCount]} frustumCulled={false}>
        <octahedronGeometry args={[1, 0]} />
        <meshBasicMaterial color="#fff4cf" />
      </instancedMesh>

      {/* Instanced Flanking Snow-Dusted Pine Trees */}
      <instancedMesh ref={trunkRef} args={[undefined, undefined, pinePositions.length]}>
        <cylinderGeometry args={[0.14, 0.19, 0.9, 8]} />
        <meshStandardMaterial color="#4a3327" roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={foliageLowRef} args={[undefined, undefined, pinePositions.length]}>
        <coneGeometry args={[1.15, 1.45, 9]} />
        <meshStandardMaterial color="#163b33" roughness={0.85} />
      </instancedMesh>
      <instancedMesh ref={foliageMidRef} args={[undefined, undefined, pinePositions.length]}>
        <coneGeometry args={[0.9, 1.25, 9]} />
        <meshStandardMaterial color="#1b4a3e" roughness={0.85} />
      </instancedMesh>
      <instancedMesh ref={foliageTopRef} args={[undefined, undefined, pinePositions.length]}>
        <coneGeometry args={[0.62, 1.05, 9]} />
        <meshStandardMaterial color="#255d4e" roughness={0.82} />
      </instancedMesh>
    </group>
  );
};
