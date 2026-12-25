import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { MEMORY_PHOTOS, type MemoryPhoto } from '../../data/photos';
import { SCENE_CONFIG } from '../../config/sceneConfig';
import { PhotoFrame3D } from './PhotoFrame3D';

interface MemoryPathProps {
  walkZRef: React.MutableRefObject<number>;
  lit: boolean;
  onSelectPhoto: (photo: MemoryPhoto, resolvedImageUrl: string) => void;
}

/**
 * Snow-lined 3D Memory Path with instanced fairy-light arches
 * and 8 alternating glowing photo frames.
 */
export const MemoryPath: React.FC<MemoryPathProps> = ({
  walkZRef,
  lit,
  onSelectPhoto,
}) => {
  const archBulbsRef = useRef<THREE.InstancedMesh>(null);
  const pathLength = Math.abs(SCENE_CONFIG.pathEndZ - SCENE_CONFIG.pathStartZ) + 22;

  // Place fairy-light arches cleanly BETWEEN photo frames so no post blocks any photo
  const { archZs, bulbPositions } = useMemo(() => {
    const zs: number[] = [];
    const bulbs: Array<[number, number, number]> = [];
    const count = SCENE_CONFIG.archCount;

    for (let i = 0; i < count; i++) {
      const z = SCENE_CONFIG.firstFrameZ + 3.1 - i * SCENE_CONFIG.frameStepZ;
      zs.push(z);
      const bulbsPerArch = 13;
      const archRadius = 2.75;
      for (let j = 0; j < bulbsPerArch; j++) {
        const theta = (j / (bulbsPerArch - 1)) * Math.PI;
        const x = Math.cos(theta) * archRadius;
        const y = 1.65 + Math.sin(theta) * archRadius;
        bulbs.push([x, y, z]);
      }
    }
    return { archZs: zs, bulbPositions: bulbs };
  }, []);

  useEffect(() => {
    const mesh = archBulbsRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    bulbPositions.forEach((pos, idx) => {
      dummy.position.set(pos[0], pos[1], pos[2]);
      dummy.scale.setScalar(lit ? 0.062 : 0.042);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [bulbPositions, lit]);

  return (
    <group>
      {/* Snow-lined central walkway runner */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, -pathLength / 2 + 2]}>
        <planeGeometry args={[3.4, pathLength]} />
        <meshStandardMaterial color="#bccde6" roughness={0.95} />
      </mesh>

      {/* Soft glowing golden side curbing strips */}
      <mesh position={[-1.78, 0.04, -pathLength / 2 + 2]}>
        <boxGeometry args={[0.12, 0.08, pathLength]} />
        <meshStandardMaterial
          color="#f6d58a"
          emissive="#f5b041"
          emissiveIntensity={lit ? 1.1 : 0.2}
        />
      </mesh>
      <mesh position={[1.78, 0.04, -pathLength / 2 + 2]}>
        <boxGeometry args={[0.12, 0.08, pathLength]} />
        <meshStandardMaterial
          color="#f6d58a"
          emissive="#f5b041"
          emissiveIntensity={lit ? 1.1 : 0.2}
        />
      </mesh>

      {/* Fairy-Light Arch Frames */}
      {archZs.map((z, idx) => (
        <group key={idx} position={[0, 0, z]}>
          <mesh position={[-2.75, 0.85, 0]}>
            <cylinderGeometry args={[0.055, 0.065, 1.7, 8]} />
            <meshStandardMaterial color="#3c4f6e" roughness={0.68} />
          </mesh>
          <mesh position={[2.75, 0.85, 0]}>
            <cylinderGeometry args={[0.055, 0.065, 1.7, 8]} />
            <meshStandardMaterial color="#3c4f6e" roughness={0.68} />
          </mesh>
          <mesh position={[0, 1.65, 0]}>
            <torusGeometry args={[2.75, 0.045, 8, 28, Math.PI]} />
            <meshStandardMaterial color="#42587a" roughness={0.62} />
          </mesh>
        </group>
      ))}

      {/* Instanced Warm Golden Fairy-Light Bulbs */}
      <instancedMesh
        ref={archBulbsRef}
        args={[undefined, undefined, bulbPositions.length]}
        frustumCulled={false}
      >
        <sphereGeometry args={[1, 8, 8]} />
        <meshBasicMaterial color={lit ? '#ffe28f' : '#6c685e'} />
      </instancedMesh>

      {/* 18 Alternating Glowing 3D Photo Frames */}
      {MEMORY_PHOTOS.map((photo, index) => {
        const side: 'left' | 'right' = index % 2 === 0 ? 'left' : 'right';
        const x =
          side === 'left'
            ? -SCENE_CONFIG.frameSideOffsetX
            : SCENE_CONFIG.frameSideOffsetX;
        const z = SCENE_CONFIG.firstFrameZ - index * SCENE_CONFIG.frameStepZ;
        return (
          <PhotoFrame3D
            key={photo.id}
            photo={photo}
            position={[x, 1.75, z]}
            side={side}
            walkZRef={walkZRef}
            onSelect={onSelectPhoto}
          />
        );
      })}
    </group>
  );
};
