import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getGlowSpriteTexture } from '../../utils/proceduralTextures';

interface SantaModelProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  waving?: boolean;
  scale?: number;
}

/**
 * Cozy stylized chibi Santa Claus with a friendly waving animation,
 * warm glowing golden lantern, and festive gift sack.
 */
export const SantaModel: React.FC<SantaModelProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  waving = true,
  scale = 1,
}) => {
  const bodyRef = useRef<THREE.Group>(null);
  const waveArmRef = useRef<THREE.Group>(null);
  const lanternRef = useRef<THREE.Group>(null);
  const glowTex = useMemo(() => getGlowSpriteTexture(), []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;

    // Gentle jolly idle bob
    if (bodyRef.current) {
      bodyRef.current.position.y = Math.sin(t * 2.4) * 0.025;
      bodyRef.current.rotation.z = Math.sin(t * 1.4) * 0.025;
    }

    // Friendly waving right arm (swings outward & UP around Z axis)
    if (waveArmRef.current) {
      const targetZ = waving ? 2.38 + Math.sin(t * 5.6) * 0.34 : 0.22;
      waveArmRef.current.rotation.z = THREE.MathUtils.lerp(
        waveArmRef.current.rotation.z,
        targetZ,
        0.15,
      );
    }

    // Soft swaying lantern
    if (lanternRef.current) {
      lanternRef.current.rotation.z = Math.sin(t * 2.2) * 0.1;
    }
  });

  const coatRed = '#c82032';
  const furWhite = '#f8f8fa';
  const skinColor = '#f2c5aa';

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <group ref={bodyRef}>
        {/* ================= HEAD ================= */}
        <group position={[0, 1.42, 0]}>
          <mesh>
            <sphereGeometry args={[0.28, 24, 20]} />
            <meshStandardMaterial color={skinColor} roughness={0.6} />
          </mesh>

          {/* Rosy cheeks & button nose */}
          <mesh position={[-0.125, -0.02, 0.24]}>
            <sphereGeometry args={[0.04, 12, 12]} />
            <meshStandardMaterial color="#eb7d7d" roughness={0.6} />
          </mesh>
          <mesh position={[0.125, -0.02, 0.24]}>
            <sphereGeometry args={[0.04, 12, 12]} />
            <meshStandardMaterial color="#eb7d7d" roughness={0.6} />
          </mesh>
          <mesh position={[0, -0.015, 0.285]}>
            <sphereGeometry args={[0.032, 12, 12]} />
            <meshStandardMaterial color="#e07b6f" roughness={0.5} />
          </mesh>

          {/* Twinkling eyes */}
          <mesh position={[-0.085, 0.05, 0.255]}>
            <sphereGeometry args={[0.026, 12, 12]} />
            <meshStandardMaterial color="#181518" roughness={0.2} />
          </mesh>
          <mesh position={[0.085, 0.05, 0.255]}>
            <sphereGeometry args={[0.026, 12, 12]} />
            <meshStandardMaterial color="#181518" roughness={0.2} />
          </mesh>

          {/* Fluffy white beard & mustache */}
          <mesh position={[0, -0.17, 0.17]} scale={[1.15, 1.15, 0.78]}>
            <sphereGeometry args={[0.22, 18, 16]} />
            <meshStandardMaterial color={furWhite} roughness={0.9} />
          </mesh>
          <mesh position={[-0.07, -0.07, 0.27]} rotation={[0, 0, Math.PI / 2 + 0.24]}>
            <capsuleGeometry args={[0.032, 0.08, 8, 10]} />
            <meshStandardMaterial color={furWhite} roughness={0.9} />
          </mesh>
          <mesh position={[0.07, -0.07, 0.27]} rotation={[0, 0, Math.PI / 2 - 0.24]}>
            <capsuleGeometry args={[0.032, 0.08, 8, 10]} />
            <meshStandardMaterial color={furWhite} roughness={0.9} />
          </mesh>

          {/* Santa Hat (horizontal fluffy brim resting around brow) */}
          <mesh position={[0, 0.165, -0.01]} rotation={[Math.PI / 2 + 0.16, 0, 0]}>
            <torusGeometry args={[0.265, 0.068, 12, 24]} />
            <meshStandardMaterial color={furWhite} roughness={0.92} />
          </mesh>
          <mesh position={[0, 0.365, -0.045]} rotation={[-0.18, 0, 0.16]}>
            <coneGeometry args={[0.245, 0.46, 20]} />
            <meshStandardMaterial color={coatRed} roughness={0.75} />
          </mesh>
          <mesh position={[0.075, 0.565, -0.145]}>
            <sphereGeometry args={[0.078, 14, 14]} />
            <meshStandardMaterial color={furWhite} roughness={0.92} />
          </mesh>
        </group>

        {/* ================= PLUMP COAT TORSO ================= */}
        <mesh position={[0, 0.84, 0]}>
          <sphereGeometry args={[0.38, 24, 20]} />
          <meshStandardMaterial color={coatRed} roughness={0.78} />
        </mesh>
        {/* Bottom white fur hem */}
        <mesh position={[0, 0.54, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.33, 0.062, 12, 24]} />
          <meshStandardMaterial color={furWhite} roughness={0.92} />
        </mesh>
        {/* Center vertical fur trim */}
        <mesh position={[0, 0.84, 0.355]}>
          <boxGeometry args={[0.09, 0.55, 0.05]} />
          <meshStandardMaterial color={furWhite} roughness={0.92} />
        </mesh>
        {/* Black belt + shiny gold buckle */}
        <mesh position={[0, 0.78, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.375, 0.042, 10, 24]} />
          <meshStandardMaterial color="#1c1c21" roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.78, 0.395]}>
          <boxGeometry args={[0.14, 0.12, 0.04]} />
          <meshStandardMaterial color="#f5c542" metalness={0.7} roughness={0.25} />
        </mesh>

        {/* ================= WAVING RIGHT ARM ================= */}
        <group ref={waveArmRef} position={[0.34, 1.04, 0]}>
          <mesh position={[0, -0.16, 0]}>
            <capsuleGeometry args={[0.085, 0.24, 10, 14]} />
            <meshStandardMaterial color={coatRed} roughness={0.78} />
          </mesh>
          <mesh position={[0, -0.3, 0]}>
            <sphereGeometry args={[0.088, 12, 12]} />
            <meshStandardMaterial color={furWhite} roughness={0.9} />
          </mesh>
          <mesh position={[0, -0.37, 0]}>
            <sphereGeometry args={[0.068, 12, 12]} />
            <meshStandardMaterial color="#1f1f24" roughness={0.6} />
          </mesh>
        </group>

        {/* ================= LEFT ARM + WARM GLOWING LANTERN ================= */}
        <group position={[-0.35, 1.02, 0]} rotation={[0.25, 0, 0.25]}>
          <mesh position={[0, -0.15, 0]}>
            <capsuleGeometry args={[0.085, 0.24, 10, 14]} />
            <meshStandardMaterial color={coatRed} roughness={0.78} />
          </mesh>
          <mesh position={[0, -0.29, 0]}>
            <sphereGeometry args={[0.085, 12, 12]} />
            <meshStandardMaterial color={furWhite} roughness={0.9} />
          </mesh>
          <mesh position={[0, -0.36, 0]}>
            <sphereGeometry args={[0.065, 12, 12]} />
            <meshStandardMaterial color="#1f1f24" roughness={0.6} />
          </mesh>

          {/* Hanging warm lantern */}
          <group ref={lanternRef} position={[0, -0.45, 0.05]}>
            <mesh position={[0, 0.04, 0]}>
              <cylinderGeometry args={[0.075, 0.09, 0.035, 12]} />
              <meshStandardMaterial color="#2b2118" metalness={0.5} roughness={0.4} />
            </mesh>
            <mesh position={[0, -0.05, 0]}>
              <cylinderGeometry args={[0.068, 0.06, 0.14, 12]} />
              <meshStandardMaterial
                color="#ffe49e"
                emissive="#ffbb44"
                emissiveIntensity={2.2}
                roughness={0.2}
              />
            </mesh>
            <mesh position={[0, -0.13, 0]}>
              <cylinderGeometry args={[0.08, 0.07, 0.03, 12]} />
              <meshStandardMaterial color="#2b2118" metalness={0.5} roughness={0.4} />
            </mesh>
            {/* Soft lantern glow halo sprite */}
            <sprite position={[0, -0.05, 0]} scale={[0.72, 0.72, 1]}>
              <spriteMaterial
                map={glowTex}
                color="#ffcf70"
                transparent
                opacity={0.78}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </sprite>
            <pointLight position={[0, -0.05, 0.05]} color="#ffbe5c" intensity={2.2} distance={5.5} />
          </group>
        </group>

        {/* ================= FESTIVE GIFT SACK ================= */}
        <group position={[-0.24, 0.82, -0.36]} rotation={[-0.2, 0.25, 0.18]}>
          <mesh scale={[1, 1.15, 0.9]}>
            <sphereGeometry args={[0.28, 16, 14]} />
            <meshStandardMaterial color="#8f2d38" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.29, 0]}>
            <cylinderGeometry args={[0.09, 0.14, 0.14, 12]} />
            <meshStandardMaterial color="#8f2d38" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.24, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.11, 0.022, 8, 16]} />
            <meshStandardMaterial color="#f5c542" roughness={0.4} />
          </mesh>
        </group>

        {/* ================= BOOTS ================= */}
        <mesh position={[-0.14, 0.22, 0]}>
          <capsuleGeometry args={[0.095, 0.2, 10, 12]} />
          <meshStandardMaterial color="#1d1d22" roughness={0.5} />
        </mesh>
        <mesh position={[-0.14, 0.07, 0.05]}>
          <boxGeometry args={[0.17, 0.11, 0.24]} />
          <meshStandardMaterial color="#18181d" roughness={0.45} />
        </mesh>
        <mesh position={[0.14, 0.22, 0]}>
          <capsuleGeometry args={[0.095, 0.2, 10, 12]} />
          <meshStandardMaterial color="#1d1d22" roughness={0.5} />
        </mesh>
        <mesh position={[0.14, 0.07, 0.05]}>
          <boxGeometry args={[0.17, 0.11, 0.24]} />
          <meshStandardMaterial color="#18181d" roughness={0.45} />
        </mesh>
      </group>
    </group>
  );
};
