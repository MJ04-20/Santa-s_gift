import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getStripedShirtTexture } from '../../utils/proceduralTextures';
import type { CharacterModelProps } from './MahimaModel';

/**
 * Stylized rounded-chibi 3D character for Mrutyunjay.
 * Matched to Photo 2:
 * - Warm medium-tan skin tone
 * - Short-medium thick black hair swept slightly to the side
 * - Signature dark rounded-geometric eyeglasses
 * - Neat light mustache & subtle chin goatee
 * - Pale off-white linen button-down shirt with vertical slate-blue stripes & rolled-up sleeves
 * - Olive-khaki chinos and dark casual sneakers
 */
export const MrutyunjayModel: React.FC<CharacterModelProps> = ({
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

  const walkPhase = useRef(0.4); // Slight natural offset from Mahima
  const shirtTex = useMemo(() => getStripedShirtTexture(), []);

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
      const breathe = Math.sin(t * 2.0 + 1.1) * 0.015;
      bodyRef.current.position.y = THREE.MathUtils.lerp(
        bodyRef.current.position.y,
        breathe + bounce,
        0.18,
      );
      bodyRef.current.rotation.z = THREE.MathUtils.lerp(
        bodyRef.current.rotation.z,
        isWalking ? Math.sin(walkPhase.current) * 0.032 : Math.sin(t * 1.0 + 1.0) * 0.01,
        0.14,
      );
    }

    // Subtle head tilt
    if (headRef.current) {
      const targetTiltZ = isWalking
        ? Math.sin(walkPhase.current * 0.5) * 0.035
        : Math.sin(t * 0.85 + 1.4) * 0.055;
      headRef.current.rotation.z = THREE.MathUtils.lerp(headRef.current.rotation.z, targetTiltZ, 0.1);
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

    // Periodic blink (~every 4.7s)
    const blinkCycle = (t + 1.5) % 4.7;
    const eyeScaleY = blinkCycle > 4.52 ? 0.12 : 1;
    if (leftEyeRef.current && rightEyeRef.current) {
      leftEyeRef.current.scale.y = THREE.MathUtils.lerp(leftEyeRef.current.scale.y, eyeScaleY, 0.45);
      rightEyeRef.current.scale.y = THREE.MathUtils.lerp(rightEyeRef.current.scale.y, eyeScaleY, 0.45);
    }
  });

  const skinColor = '#c58e69';
  const hairColor = '#161518';
  const glassesColor = '#19191f';
  const chinosColor = '#6b6b56';
  const shoeColor = '#2c2927';

  return (
    <group ref={rootRef} position={position} rotation={rotation} scale={scale}>
      <group ref={bodyRef}>
        {/* ================= HEAD ================= */}
        <group ref={headRef} position={[0, 1.43, 0]}>
          {/* Face sphere */}
          <mesh>
            <sphereGeometry args={[0.295, 28, 24]} />
            <meshStandardMaterial color={skinColor} roughness={0.62} />
          </mesh>

          {/* Ears */}
          <mesh position={[-0.285, 0, -0.01]}>
            <sphereGeometry args={[0.048, 12, 12]} />
            <meshStandardMaterial color={skinColor} roughness={0.65} />
          </mesh>
          <mesh position={[0.285, 0, -0.01]}>
            <sphereGeometry args={[0.048, 12, 12]} />
            <meshStandardMaterial color={skinColor} roughness={0.65} />
          </mesh>

          {/* Eyes */}
          <mesh ref={leftEyeRef} position={[-0.095, 0.025, 0.268]}>
            <sphereGeometry args={[0.03, 16, 16]} />
            <meshStandardMaterial color="#181214" roughness={0.2} />
          </mesh>
          <mesh ref={rightEyeRef} position={[0.095, 0.025, 0.268]}>
            <sphereGeometry args={[0.03, 16, 16]} />
            <meshStandardMaterial color="#181214" roughness={0.2} />
          </mesh>
          {/* Eye catchlights */}
          <mesh position={[-0.085, 0.036, 0.293]}>
            <sphereGeometry args={[0.0085, 10, 10]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          <mesh position={[0.105, 0.036, 0.293]}>
            <sphereGeometry args={[0.0085, 10, 10]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>

          {/* Eyebrows */}
          <mesh position={[-0.095, 0.084, 0.268]} rotation={[0, 0, Math.PI / 2 + 0.04]}>
            <capsuleGeometry args={[0.011, 0.05, 6, 8]} />
            <meshStandardMaterial color={hairColor} roughness={0.8} />
          </mesh>
          <mesh position={[0.095, 0.084, 0.268]} rotation={[0, 0, Math.PI / 2 - 0.04]}>
            <capsuleGeometry args={[0.011, 0.05, 6, 8]} />
            <meshStandardMaterial color={hairColor} roughness={0.8} />
          </mesh>

          {/* ===== SIGNATURE DARK ROUNDED EYEGLASSES ===== */}
          <group position={[0, 0.024, 0.295]}>
            {/* Left rim */}
            <mesh position={[-0.1, 0, 0]}>
              <torusGeometry args={[0.072, 0.011, 10, 24]} />
              <meshStandardMaterial color={glassesColor} roughness={0.28} metalness={0.25} />
            </mesh>
            {/* Right rim */}
            <mesh position={[0.1, 0, 0]}>
              <torusGeometry args={[0.072, 0.011, 10, 24]} />
              <meshStandardMaterial color={glassesColor} roughness={0.28} metalness={0.25} />
            </mesh>
            {/* Subtle glossy lens tint */}
            <mesh position={[-0.1, 0, -0.004]}>
              <circleGeometry args={[0.066, 20]} />
              <meshStandardMaterial color="#d8ecff" transparent opacity={0.14} roughness={0.1} />
            </mesh>
            <mesh position={[0.1, 0, -0.004]}>
              <circleGeometry args={[0.066, 20]} />
              <meshStandardMaterial color="#d8ecff" transparent opacity={0.14} roughness={0.1} />
            </mesh>
            {/* Nose bridge */}
            <mesh position={[0, 0.012, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.008, 0.008, 0.065, 8]} />
              <meshStandardMaterial color={glassesColor} roughness={0.3} />
            </mesh>
            {/* Left & Right temple arms */}
            <mesh position={[-0.228, 0.008, -0.14]} rotation={[0, 0.38, 0]}>
              <boxGeometry args={[0.012, 0.012, 0.3]} />
              <meshStandardMaterial color={glassesColor} roughness={0.3} />
            </mesh>
            <mesh position={[0.228, 0.008, -0.14]} rotation={[0, -0.38, 0]}>
              <boxGeometry args={[0.012, 0.012, 0.3]} />
              <meshStandardMaterial color={glassesColor} roughness={0.3} />
            </mesh>
          </group>

          {/* Nose */}
          <mesh position={[0, -0.025, 0.294]}>
            <sphereGeometry args={[0.019, 12, 12]} />
            <meshStandardMaterial color="#b9815d" roughness={0.62} />
          </mesh>

          {/* Neat light mustache */}
          <mesh position={[-0.032, -0.056, 0.285]} rotation={[0, 0, Math.PI / 2 + 0.14]}>
            <capsuleGeometry args={[0.0085, 0.036, 6, 8]} />
            <meshStandardMaterial color="#2c2320" roughness={0.85} />
          </mesh>
          <mesh position={[0.032, -0.056, 0.285]} rotation={[0, 0, Math.PI / 2 - 0.14]}>
            <capsuleGeometry args={[0.0085, 0.036, 6, 8]} />
            <meshStandardMaterial color="#2c2320" roughness={0.85} />
          </mesh>

          {/* Gentle warm smile */}
          <mesh position={[0, -0.092, 0.282]} rotation={[0, 0, Math.PI * 1.14]}>
            <torusGeometry args={[0.044, 0.008, 8, 16, Math.PI * 0.72]} />
            <meshStandardMaterial color="#a65a50" roughness={0.5} />
          </mesh>

          {/* Subtle chin goatee tucked neatly along chin bottom */}
          <mesh position={[0, -0.205, 0.195]} scale={[1.15, 0.34, 0.55]}>
            <sphereGeometry args={[0.042, 12, 12]} />
            <meshStandardMaterial color="#342824" roughness={0.9} />
          </mesh>

          {/* ===== HAIR (Short-medium thick black, side-swept) ===== */}
          <mesh position={[0, 0.068, -0.02]}>
            <sphereGeometry args={[0.312, 24, 20, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
            <meshStandardMaterial color={hairColor} roughness={0.6} />
          </mesh>
          {/* Side-swept volume across forehead */}
          <mesh position={[-0.045, 0.248, 0.125]} rotation={[0.15, -0.15, -0.22]} scale={[1.45, 0.6, 0.92]}>
            <sphereGeometry args={[0.135, 16, 14]} />
            <meshStandardMaterial color={hairColor} roughness={0.6} />
          </mesh>
          <mesh position={[0.115, 0.232, 0.135]} rotation={[0.15, 0.2, -0.35]} scale={[1.18, 0.5, 0.82]}>
            <sphereGeometry args={[0.105, 14, 12]} />
            <meshStandardMaterial color={hairColor} roughness={0.6} />
          </mesh>
          {/* Neat back & sides */}
          <mesh position={[0, -0.02, -0.16]} scale={[1.02, 0.82, 0.65]}>
            <sphereGeometry args={[0.26, 18, 14]} />
            <meshStandardMaterial color={hairColor} roughness={0.65} />
          </mesh>
        </group>

        {/* ================= NECK ================= */}
        <mesh position={[0, 1.13, 0]}>
          <cylinderGeometry args={[0.078, 0.088, 0.11, 14]} />
          <meshStandardMaterial color={skinColor} roughness={0.62} />
        </mesh>

        {/* ================= TORSO (Striped Linen Button-Down Shirt) ================= */}
        <mesh position={[0, 0.84, 0]}>
          <cylinderGeometry args={[0.195, 0.225, 0.52, 22]} />
          <meshStandardMaterial map={shirtTex} color="#ffffff" roughness={0.78} />
        </mesh>
        {/* Crisp shirt collar flaps */}
        <mesh position={[-0.08, 1.09, 0.11]} rotation={[0.35, 0.2, 0.42]}>
          <boxGeometry args={[0.11, 0.065, 0.024]} />
          <meshStandardMaterial color="#e6e9ef" roughness={0.75} />
        </mesh>
        <mesh position={[0.08, 1.09, 0.11]} rotation={[0.35, -0.2, -0.42]}>
          <boxGeometry args={[0.11, 0.065, 0.024]} />
          <meshStandardMaterial color="#e6e9ef" roughness={0.75} />
        </mesh>
        {/* Front buttons */}
        {[1.0, 0.91, 0.82, 0.73].map((by, idx) => (
          <mesh key={idx} position={[0, by, 0.215]}>
            <sphereGeometry args={[0.01, 10, 10]} />
            <meshStandardMaterial color="#f8f9fb" roughness={0.35} />
          </mesh>
        ))}

        {/* ================= ARMS (Rolled-up Striped Sleeves + Forearms) ================= */}
        <group ref={leftArmRef} position={[-0.255, 1.04, 0]}>
          {/* Upper rolled sleeve */}
          <mesh position={[0, -0.1, 0]} rotation={[0, 0, 0.1]}>
            <capsuleGeometry args={[0.068, 0.13, 10, 14]} />
            <meshStandardMaterial map={shirtTex} color="#ffffff" roughness={0.78} />
          </mesh>
          {/* Rolled cuff ring */}
          <mesh position={[-0.015, -0.18, 0]} rotation={[0, 0, 0.1]}>
            <cylinderGeometry args={[0.072, 0.07, 0.045, 14]} />
            <meshStandardMaterial color="#dfe4ec" roughness={0.75} />
          </mesh>
          {/* Exposed forearm */}
          <mesh position={[-0.022, -0.27, 0]} rotation={[0, 0, 0.08]}>
            <capsuleGeometry args={[0.048, 0.11, 10, 12]} />
            <meshStandardMaterial color={skinColor} roughness={0.62} />
          </mesh>
          {/* Red sacred thread (kalava) on right wrist */}
          <mesh position={[-0.024, -0.315, 0]} rotation={[Math.PI / 2, 0.08, 0]}>
            <torusGeometry args={[0.048, 0.011, 8, 16]} />
            <meshStandardMaterial color="#d4302b" roughness={0.7} />
          </mesh>
          {/* Hand */}
          <mesh position={[-0.028, -0.37, 0]}>
            <sphereGeometry args={[0.054, 14, 14]} />
            <meshStandardMaterial color={skinColor} roughness={0.62} />
          </mesh>
        </group>

        <group ref={rightArmRef} position={[0.255, 1.04, 0]}>
          {/* Upper rolled sleeve */}
          <mesh position={[0, -0.1, 0]} rotation={[0, 0, -0.1]}>
            <capsuleGeometry args={[0.068, 0.13, 10, 14]} />
            <meshStandardMaterial map={shirtTex} color="#ffffff" roughness={0.78} />
          </mesh>
          {/* Rolled cuff ring */}
          <mesh position={[0.015, -0.18, 0]} rotation={[0, 0, -0.1]}>
            <cylinderGeometry args={[0.072, 0.07, 0.045, 14]} />
            <meshStandardMaterial color="#dfe4ec" roughness={0.75} />
          </mesh>
          {/* Exposed forearm */}
          <mesh position={[0.022, -0.27, 0]} rotation={[0, 0, -0.08]}>
            <capsuleGeometry args={[0.048, 0.11, 10, 12]} />
            <meshStandardMaterial color={skinColor} roughness={0.62} />
          </mesh>
          {/* Hand */}
          <mesh position={[0.028, -0.37, 0]}>
            <sphereGeometry args={[0.054, 14, 14]} />
            <meshStandardMaterial color={skinColor} roughness={0.62} />
          </mesh>
        </group>

        {/* ================= HIPS & OLIVE-KHAKI CHINOS ================= */}
        <mesh position={[0, 0.56, 0]}>
          <cylinderGeometry args={[0.22, 0.22, 0.14, 20]} />
          <meshStandardMaterial color={chinosColor} roughness={0.84} />
        </mesh>

        {/* Left Leg */}
        <group ref={leftLegRef} position={[-0.105, 0.5, 0]}>
          <mesh position={[0, -0.2, 0]}>
            <capsuleGeometry args={[0.084, 0.3, 10, 14]} />
            <meshStandardMaterial color={chinosColor} roughness={0.85} />
          </mesh>
          {/* Sneaker */}
          <mesh position={[0, -0.43, 0.035]}>
            <boxGeometry args={[0.14, 0.095, 0.22]} />
            <meshStandardMaterial color={shoeColor} roughness={0.68} />
          </mesh>
          <mesh position={[0, -0.475, 0.035]}>
            <boxGeometry args={[0.145, 0.025, 0.225]} />
            <meshStandardMaterial color="#e8e2d5" roughness={0.7} />
          </mesh>
        </group>

        {/* Right Leg */}
        <group ref={rightLegRef} position={[0.105, 0.5, 0]}>
          <mesh position={[0, -0.2, 0]}>
            <capsuleGeometry args={[0.084, 0.3, 10, 14]} />
            <meshStandardMaterial color={chinosColor} roughness={0.85} />
          </mesh>
          {/* Sneaker */}
          <mesh position={[0, -0.43, 0.035]}>
            <boxGeometry args={[0.14, 0.095, 0.22]} />
            <meshStandardMaterial color={shoeColor} roughness={0.68} />
          </mesh>
          <mesh position={[0, -0.475, 0.035]}>
            <boxGeometry args={[0.145, 0.025, 0.225]} />
            <meshStandardMaterial color="#e8e2d5" roughness={0.7} />
          </mesh>
        </group>
      </group>
    </group>
  );
};
