import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getCrochetKnitTexture } from '../../utils/proceduralTextures';

export interface CharacterModelProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  walkSpeed?: number; // 0 = idle, > 0 = walking cycle intensity
  scale?: number;
}

/**
 * Stylized rounded-chibi 3D character for Mahima.
 * Matched to Photo 1:
 * - Warm wheatish-olive skin tone
 * - Shoulder-length straight dark brown-black hair parted slightly off-center
 * - Expressive dark eyes, subtle left-nostril nose pin, warm smile
 * - Cream open-knit crochet cardigan over cream inner top
 * - Medium-dark indigo denim jeans with vertical front seam details
 */
export const MahimaModel: React.FC<CharacterModelProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  walkSpeed = 0,
  scale = 1,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftEyeRef = useRef<THREE.Mesh>(null);
  const rightEyeRef = useRef<THREE.Mesh>(null);

  const walkPhase = useRef(0);
  const crochetTex = useMemo(() => getCrochetKnitTexture(), []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);
    const speedFactor = THREE.MathUtils.clamp(Math.abs(walkSpeed), 0, 1.5);
    const isWalking = speedFactor > 0.05;

    if (isWalking) {
      walkPhase.current += dt * (6.2 * Math.max(0.65, speedFactor));
    }

    const swing = isWalking ? Math.sin(walkPhase.current) * 0.52 * Math.min(1, speedFactor) : 0;
    const bounce = isWalking ? Math.abs(Math.sin(walkPhase.current)) * 0.065 * Math.min(1, speedFactor) : 0;

    // Gentle idle breathing + walking bounce
    if (bodyRef.current) {
      const breathe = Math.sin(t * 2.1) * 0.015;
      bodyRef.current.position.y = THREE.MathUtils.lerp(
        bodyRef.current.position.y,
        breathe + bounce,
        0.18,
      );
      bodyRef.current.rotation.z = THREE.MathUtils.lerp(
        bodyRef.current.rotation.z,
        isWalking ? Math.sin(walkPhase.current) * 0.035 : Math.sin(t * 1.1) * 0.012,
        0.14,
      );
    }

    // Subtle head tilt
    if (headRef.current) {
      const targetTiltZ = isWalking
        ? Math.sin(walkPhase.current * 0.5) * 0.04
        : Math.sin(t * 0.9 + 0.5) * 0.065;
      const targetNodX = isWalking ? 0.03 : Math.sin(t * 1.4) * 0.025;
      headRef.current.rotation.z = THREE.MathUtils.lerp(headRef.current.rotation.z, targetTiltZ, 0.1);
      headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, targetNodX, 0.1);
    }

    // Synchronized arms & legs
    if (leftArmRef.current && rightArmRef.current) {
      leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, swing, 0.2);
      rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, -swing, 0.2);
    }
    if (leftLegRef.current && rightLegRef.current) {
      leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, -swing * 0.9, 0.2);
      rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, swing * 0.9, 0.2);
    }

    // Natural periodic blink (~every 4.2s)
    const blinkCycle = t % 4.2;
    const eyeScaleY = blinkCycle > 4.02 ? 0.12 : 1;
    if (leftEyeRef.current && rightEyeRef.current) {
      leftEyeRef.current.scale.y = THREE.MathUtils.lerp(leftEyeRef.current.scale.y, eyeScaleY, 0.45);
      rightEyeRef.current.scale.y = THREE.MathUtils.lerp(rightEyeRef.current.scale.y, eyeScaleY, 0.45);
    }
  });

  const skinColor = '#d7a584';
  const hairColor = '#1c1618';
  const denimColor = '#2e4766';
  const denimSeamColor = '#436085';
  const bootColor = '#d8cfc2';

  return (
    <group ref={rootRef} position={position} rotation={rotation} scale={scale}>
      <group ref={bodyRef}>
        {/* ================= HEAD ================= */}
        <group ref={headRef} position={[0, 1.36, 0]}>
          {/* Face sphere */}
          <mesh>
            <sphereGeometry args={[0.295, 28, 24]} />
            <meshStandardMaterial color={skinColor} roughness={0.62} />
          </mesh>

          {/* Subtle rosy cheeks */}
          <mesh position={[-0.145, -0.04, 0.245]} rotation={[0, -0.35, 0]}>
            <circleGeometry args={[0.045, 16]} />
            <meshBasicMaterial color="#e68a8a" transparent opacity={0.34} />
          </mesh>
          <mesh position={[0.145, -0.04, 0.245]} rotation={[0, 0.35, 0]}>
            <circleGeometry args={[0.045, 16]} />
            <meshBasicMaterial color="#e68a8a" transparent opacity={0.34} />
          </mesh>

          {/* Eyes */}
          <mesh ref={leftEyeRef} position={[-0.095, 0.025, 0.268]}>
            <sphereGeometry args={[0.032, 16, 16]} />
            <meshStandardMaterial color="#181214" roughness={0.2} />
          </mesh>
          <mesh ref={rightEyeRef} position={[0.095, 0.025, 0.268]}>
            <sphereGeometry args={[0.032, 16, 16]} />
            <meshStandardMaterial color="#181214" roughness={0.2} />
          </mesh>
          {/* Eye catchlights */}
          <mesh position={[-0.084, 0.037, 0.295]}>
            <sphereGeometry args={[0.009, 10, 10]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          <mesh position={[0.106, 0.037, 0.295]}>
            <sphereGeometry args={[0.009, 10, 10]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>

          {/* Eyebrows */}
          <mesh position={[-0.095, 0.072, 0.272]} rotation={[0, 0, Math.PI / 2 + 0.08]}>
            <capsuleGeometry args={[0.0085, 0.046, 6, 8]} />
            <meshStandardMaterial color={hairColor} roughness={0.8} />
          </mesh>
          <mesh position={[0.095, 0.072, 0.272]} rotation={[0, 0, Math.PI / 2 - 0.08]}>
            <capsuleGeometry args={[0.0085, 0.046, 6, 8]} />
            <meshStandardMaterial color={hairColor} roughness={0.8} />
          </mesh>

          {/* Cute subtle nose + tiny left-nostril nose pin */}
          <mesh position={[0, -0.02, 0.292]}>
            <sphereGeometry args={[0.017, 12, 12]} />
            <meshStandardMaterial color="#cc9674" roughness={0.6} />
          </mesh>
          <mesh position={[0.022, -0.025, 0.295]}>
            <sphereGeometry args={[0.006, 8, 8]} />
            <meshStandardMaterial color="#f5d98e" metalness={0.85} roughness={0.2} />
          </mesh>

          {/* Warm gentle smile */}
          <mesh position={[0, -0.082, 0.272]} rotation={[0, 0, Math.PI * 1.11]}>
            <torusGeometry args={[0.045, 0.0085, 8, 18, Math.PI * 0.78]} />
            <meshStandardMaterial color="#a65252" roughness={0.5} />
          </mesh>

          {/* ===== HAIR (Shoulder-length straight dark brown-black) ===== */}
          {/* Crown dome */}
          <mesh position={[0, 0.042, -0.02]}>
            <sphereGeometry args={[0.314, 28, 22, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
            <meshStandardMaterial color={hairColor} roughness={0.55} />
          </mesh>
          {/* Seamless back hair shell overlapping crown down to shoulders */}
          <mesh position={[0, -0.11, -0.115]} scale={[1.08, 1, 0.66]}>
            <cylinderGeometry args={[0.295, 0.318, 0.56, 24]} />
            <meshStandardMaterial color={hairColor} roughness={0.55} />
          </mesh>
          {/* Rounded shoulder-length face-framing locks */}
          <mesh position={[-0.258, -0.12, 0.02]} rotation={[0.05, 0, 0.08]}>
            <capsuleGeometry args={[0.072, 0.36, 10, 14]} />
            <meshStandardMaterial color={hairColor} roughness={0.55} />
          </mesh>
          <mesh position={[0.258, -0.12, 0.02]} rotation={[0.05, 0, -0.08]}>
            <capsuleGeometry args={[0.072, 0.36, 10, 14]} />
            <meshStandardMaterial color={hairColor} roughness={0.55} />
          </mesh>
          {/* Smooth off-center parted bangs hugging the skull curve */}
          <mesh
            position={[-0.105, 0.17, 0.175]}
            rotation={[0.38, -0.22, 0.34]}
            scale={[1.45, 0.52, 0.55]}
          >
            <sphereGeometry args={[0.105, 16, 12]} />
            <meshStandardMaterial color={hairColor} roughness={0.55} />
          </mesh>
          <mesh
            position={[0.125, 0.162, 0.17]}
            rotation={[0.38, 0.22, -0.4]}
            scale={[1.38, 0.48, 0.55]}
          >
            <sphereGeometry args={[0.102, 16, 12]} />
            <meshStandardMaterial color={hairColor} roughness={0.55} />
          </mesh>
        </group>

        {/* ================= NECK ================= */}
        <mesh position={[0, 1.07, 0]}>
          <cylinderGeometry args={[0.072, 0.082, 0.1, 14]} />
          <meshStandardMaterial color={skinColor} roughness={0.62} />
        </mesh>
        {/* Delicate gold pendant necklace resting visibly above cardigan */}
        <mesh position={[0, 1.07, 0.032]} rotation={[Math.PI * 0.44, 0, 0]}>
          <torusGeometry args={[0.125, 0.0065, 8, 24]} />
          <meshStandardMaterial color="#f5d07a" metalness={0.85} roughness={0.22} />
        </mesh>
        <mesh position={[0, 1.032, 0.165]}>
          <sphereGeometry args={[0.015, 10, 10]} />
          <meshStandardMaterial color="#ffe08c" metalness={0.85} roughness={0.18} />
        </mesh>

        {/* ================= TORSO (Cream Crochet Cardigan + Inner Knit Top) ================= */}
        {/* Lower fitted cream knit inner top */}
        <mesh position={[0, 0.72, 0]}>
          <cylinderGeometry args={[0.195, 0.215, 0.24, 20]} />
          <meshStandardMaterial color="#ece5d5" roughness={0.85} />
        </mesh>
        {/* Upper cropped open-knit crochet cardigan */}
        <mesh position={[0, 0.91, 0]}>
          <cylinderGeometry args={[0.175, 0.225, 0.32, 22]} />
          <meshStandardMaterial map={crochetTex} color="#f8f3e8" roughness={0.82} />
        </mesh>
        {/* Cardigan front button placket */}
        <mesh position={[0, 0.91, 0.198]}>
          <boxGeometry args={[0.045, 0.28, 0.022]} />
          <meshStandardMaterial color="#f5efe2" roughness={0.78} />
        </mesh>
        {/* Tiny cream buttons */}
        {[0.99, 0.92, 0.85, 0.79].map((by, idx) => (
          <mesh key={idx} position={[0, by, 0.213]}>
            <sphereGeometry args={[0.011, 10, 10]} />
            <meshStandardMaterial color="#e5dcc8" roughness={0.5} />
          </mesh>
        ))}

        {/* ================= ARMS (Cream Crochet Sleeves) ================= */}
        <group ref={leftArmRef} position={[-0.235, 1.01, 0]}>
          <mesh position={[0, -0.17, 0]} rotation={[0, 0, 0.1]}>
            <capsuleGeometry args={[0.062, 0.27, 10, 14]} />
            <meshStandardMaterial map={crochetTex} color="#f8f3e8" roughness={0.82} />
          </mesh>
          {/* Hand */}
          <mesh position={[-0.02, -0.35, 0]}>
            <sphereGeometry args={[0.052, 14, 14]} />
            <meshStandardMaterial color={skinColor} roughness={0.62} />
          </mesh>
        </group>

        <group ref={rightArmRef} position={[0.235, 1.01, 0]}>
          <mesh position={[0, -0.17, 0]} rotation={[0, 0, -0.1]}>
            <capsuleGeometry args={[0.062, 0.27, 10, 14]} />
            <meshStandardMaterial map={crochetTex} color="#f8f3e8" roughness={0.82} />
          </mesh>
          {/* Rose-gold mesh watch on anatomical left wrist */}
          <mesh position={[0.015, -0.295, 0]} rotation={[Math.PI / 2, -0.08, 0]}>
            <torusGeometry args={[0.052, 0.012, 8, 18]} />
            <meshStandardMaterial color="#e0aa8c" metalness={0.8} roughness={0.28} />
          </mesh>
          <mesh position={[0.018, -0.295, 0.055]} rotation={[0.1, 0, 0]}>
            <cylinderGeometry args={[0.024, 0.024, 0.012, 14]} />
            <meshStandardMaterial color="#f2cbb0" metalness={0.75} roughness={0.22} />
          </mesh>
          {/* Hand */}
          <mesh position={[0.02, -0.35, 0]}>
            <sphereGeometry args={[0.052, 14, 14]} />
            <meshStandardMaterial color={skinColor} roughness={0.62} />
          </mesh>
        </group>

        {/* ================= HIPS & DENIM JEANS ================= */}
        <mesh position={[0, 0.56, 0]}>
          <cylinderGeometry args={[0.215, 0.22, 0.14, 20]} />
          <meshStandardMaterial color={denimColor} roughness={0.82} />
        </mesh>

        {/* Left Leg */}
        <group ref={leftLegRef} position={[-0.1, 0.5, 0]}>
          <mesh position={[0, -0.2, 0]}>
            <capsuleGeometry args={[0.082, 0.3, 10, 14]} />
            <meshStandardMaterial color={denimColor} roughness={0.84} />
          </mesh>
          {/* Signature vertical front seam accent */}
          <mesh position={[0, -0.2, 0.081]}>
            <boxGeometry args={[0.012, 0.34, 0.008]} />
            <meshStandardMaterial color={denimSeamColor} roughness={0.85} />
          </mesh>
          {/* Cozy boot */}
          <mesh position={[0, -0.43, 0.032]}>
            <boxGeometry args={[0.135, 0.1, 0.21]} />
            <meshStandardMaterial color={bootColor} roughness={0.7} />
          </mesh>
        </group>

        {/* Right Leg */}
        <group ref={rightLegRef} position={[0.1, 0.5, 0]}>
          <mesh position={[0, -0.2, 0]}>
            <capsuleGeometry args={[0.082, 0.3, 10, 14]} />
            <meshStandardMaterial color={denimColor} roughness={0.84} />
          </mesh>
          {/* Signature vertical front seam accent */}
          <mesh position={[0, -0.2, 0.081]}>
            <boxGeometry args={[0.012, 0.34, 0.008]} />
            <meshStandardMaterial color={denimSeamColor} roughness={0.85} />
          </mesh>
          {/* Cozy boot */}
          <mesh position={[0, -0.43, 0.032]}>
            <boxGeometry args={[0.135, 0.1, 0.21]} />
            <meshStandardMaterial color={bootColor} roughness={0.7} />
          </mesh>
        </group>
      </group>
    </group>
  );
};
