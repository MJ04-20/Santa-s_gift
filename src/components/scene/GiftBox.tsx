import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getGlowSpriteTexture } from '../../utils/proceduralTextures';

interface GiftBoxProps {
  position?: [number, number, number];
  opened: boolean;
  interactive: boolean;
  onOpen: () => void;
}

const SPARKLE_COUNT = 52;

/**
 * Interactive pulsing 3D Gift Box.
 * Tapping triggers a spring-shake, pops the lid open, and launches a 3D golden confetti/sparkle burst.
 */
export const GiftBox: React.FC<GiftBoxProps> = ({
  position = [0.25, 0, 0.75],
  opened,
  interactive,
  onOpen,
}) => {
  const boxGroupRef = useRef<THREE.Group>(null);
  const lidRef = useRef<THREE.Group>(null);
  const sparklesRef = useRef<THREE.InstancedMesh>(null);
  const openTimeRef = useRef(0);
  const glowTex = useMemo(() => getGlowSpriteTexture(), []);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Precomputed radial burst velocities for confetti/sparkles
  const sparkles = useMemo(() => {
    const arr: Array<{ vx: number; vy: number; vz: number; spin: number; size: number }> = [];
    for (let i = 0; i < SPARKLE_COUNT; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.2 + Math.random() * 2.4;
      arr.push({
        vx: Math.cos(angle) * speed,
        vy: 3.0 + Math.random() * 3.2,
        vz: Math.sin(angle) * speed,
        spin: (Math.random() - 0.5) * 10,
        size: 0.045 + Math.random() * 0.055,
      });
    }
    return arr;
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    if (!opened) {
      openTimeRef.current = 0;
      if (boxGroupRef.current) {
        const pulse = 1 + Math.sin(t * 3.4) * 0.045;
        boxGroupRef.current.scale.set(pulse, pulse, pulse);
        boxGroupRef.current.rotation.z = Math.sin(t * 2.6) * 0.03;
      }
      if (lidRef.current) {
        lidRef.current.position.set(0, 0.43, 0);
        lidRef.current.rotation.set(0, 0, 0);
      }
      if (sparklesRef.current) {
        sparklesRef.current.visible = false;
      }
      return;
    }

    openTimeRef.current += dt;
    const ot = openTimeRef.current;

    // Brief spring-shake for first 0.25s, then settle
    if (boxGroupRef.current) {
      if (ot < 0.28) {
        const shake = Math.sin(ot * 52) * 0.14 * (1 - ot / 0.28);
        boxGroupRef.current.rotation.z = shake;
        boxGroupRef.current.scale.set(1.08, 0.92, 1.08);
      } else {
        boxGroupRef.current.rotation.z = THREE.MathUtils.lerp(boxGroupRef.current.rotation.z, 0, 0.15);
        boxGroupRef.current.scale.lerp(new THREE.Vector3(0.64, 0.64, 0.64), 0.1);
      }
    }

    // Pop lid open & arc backward
    if (lidRef.current && ot >= 0.15) {
      const p = Math.min((ot - 0.15) / 0.7, 1);
      const easeOut = 1 - Math.pow(1 - p, 3);
      lidRef.current.position.set(0, 0.43 + Math.sin(easeOut * Math.PI) * 1.15 - easeOut * 0.22, -easeOut * 0.95);
      lidRef.current.rotation.x = -easeOut * 2.4;
    }

    // Golden sparkle/confetti burst
    if (sparklesRef.current) {
      const bt = ot - 0.15;
      if (bt > 0 && bt < 2.6) {
        sparklesRef.current.visible = true;
        const fade = Math.max(0, 1 - bt / 2.6);
        for (let i = 0; i < SPARKLE_COUNT; i++) {
          const s = sparkles[i];
          const x = s.vx * bt;
          const y = 0.5 + s.vy * bt - 0.5 * 5.2 * bt * bt;
          const z = s.vz * bt;
          dummy.position.set(x, Math.max(0.05, y), z);
          dummy.rotation.set(bt * s.spin, bt * s.spin * 0.7, 0);
          dummy.scale.setScalar(s.size * fade);
          dummy.updateMatrix();
          sparklesRef.current.setMatrixAt(i, dummy.matrix);
        }
        sparklesRef.current.instanceMatrix.needsUpdate = true;
      } else {
        sparklesRef.current.visible = false;
      }
    }
  });

  return (
    <group position={position}>
      <group
        ref={boxGroupRef}
        onClick={(e) => {
          if (!interactive || opened) return;
          e.stopPropagation();
          onOpen();
        }}
        onPointerOver={() => {
          if (interactive && !opened) document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        {/* Box Base */}
        <mesh position={[0, 0.36, 0]}>
          <boxGeometry args={[0.84, 0.72, 0.84]} />
          <meshStandardMaterial
            color="#c8233a"
            emissive="#4a0914"
            emissiveIntensity={opened ? 0.15 : 0.45}
            roughness={0.45}
          />
        </mesh>

        {/* Gold Cross Ribbons on Base */}
        <mesh position={[0, 0.36, 0]}>
          <boxGeometry args={[0.87, 0.73, 0.16]} />
          <meshStandardMaterial color="#f6c852" metalness={0.55} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.36, 0]}>
          <boxGeometry args={[0.16, 0.73, 0.87]} />
          <meshStandardMaterial color="#f6c852" metalness={0.55} roughness={0.3} />
        </mesh>

        {/* Pop-off Lid Group */}
        <group ref={lidRef} position={[0, 0.43, 0]}>
          <mesh position={[0, 0.36, 0]}>
            <boxGeometry args={[0.92, 0.18, 0.92]} />
            <meshStandardMaterial color="#d92b43" roughness={0.42} />
          </mesh>
          <mesh position={[0, 0.365, 0]}>
            <boxGeometry args={[0.94, 0.19, 0.16]} />
            <meshStandardMaterial color="#f6c852" metalness={0.55} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.365, 0]}>
            <boxGeometry args={[0.16, 0.19, 0.94]} />
            <meshStandardMaterial color="#f6c852" metalness={0.55} roughness={0.3} />
          </mesh>
          {/* Decorative Ribbon Bow Loops */}
          <mesh position={[-0.14, 0.52, 0]} rotation={[0, 0, 0.48]}>
            <torusGeometry args={[0.13, 0.036, 10, 18]} />
            <meshStandardMaterial color="#ffd970" metalness={0.6} roughness={0.28} />
          </mesh>
          <mesh position={[0.14, 0.52, 0]} rotation={[0, 0, -0.48]}>
            <torusGeometry args={[0.13, 0.036, 10, 18]} />
            <meshStandardMaterial color="#ffd970" metalness={0.6} roughness={0.28} />
          </mesh>
        </group>

        {/* Warm Aura Sprite while closed */}
        {!opened && (
          <sprite position={[0, 0.5, 0]} scale={[2.3, 2.3, 1]}>
            <spriteMaterial
              map={glowTex}
              color="#ffd675"
              transparent
              opacity={0.55}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </sprite>
        )}
      </group>

      {/* Instanced 3D Golden Sparkle / Confetti Burst */}
      <instancedMesh ref={sparklesRef} args={[undefined, undefined, SPARKLE_COUNT]} visible={false}>
        <octahedronGeometry args={[1, 0]} />
        <meshBasicMaterial color="#ffe285" />
      </instancedMesh>
    </group>
  );
};
