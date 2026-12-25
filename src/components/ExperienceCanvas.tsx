import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { ExperienceAct } from '../config/sceneConfig';
import { SCENE_CONFIG } from '../config/sceneConfig';
import type { MemoryPhoto } from '../data/photos';
import { MahimaModel } from './characters/MahimaModel';
import { MrutyunjayModel } from './characters/MrutyunjayModel';
import { SantaModel } from './characters/SantaModel';
import { MidnightEnvironment } from './scene/MidnightEnvironment';
import { Snowfall } from './scene/Snowfall';
import { ChristmasTree } from './scene/ChristmasTree';
import { GiftBox } from './scene/GiftBox';
import { MemoryPath } from './scene/MemoryPath';
import { FinaleArch } from './scene/FinaleArch';
import { CameraRig } from './scene/CameraRig';

interface ExperienceCanvasProps {
  act: ExperienceAct;
  isHoldingWalk: boolean;
  autoWalk: boolean;
  isLightboxOpen: boolean;
  swipeImpulseRef: React.MutableRefObject<number>;
  heartBurstTick: number;
  resetSignal: number;
  onOpenGift: () => void;
  onSelectPhoto: (photo: MemoryPhoto, resolvedImageUrl: string) => void;
  onProgressChange: (progress: number) => void;
  onReachFinale: () => void;
}

const SceneContent: React.FC<ExperienceCanvasProps> = ({
  act,
  isHoldingWalk,
  autoWalk,
  isLightboxOpen,
  swipeImpulseRef,
  heartBurstTick,
  resetSignal,
  onOpenGift,
  onSelectPhoto,
  onProgressChange,
  onReachFinale,
}) => {
  const walkZRef = useRef<number>(SCENE_CONFIG.pathStartZ);
  const walkSpeedRef = useRef<number>(0);
  const lastProgressSentRef = useRef<number>(-1);
  const finaleTriggeredRef = useRef<boolean>(false);

  // Character animated group refs
  const mahimaGroupRef = useRef<THREE.Group>(null);
  const mrutyunjayGroupRef = useRef<THREE.Group>(null);
  const santaGroupRef = useRef<THREE.Group>(null);

  // Timing refs for Act 1 Santa entrance & Act 2 Mrutyunjay spring-out
  const act1ElapsedRef = useRef(0);
  const act2ElapsedRef = useRef(0);
  const lastResetRef = useRef(resetSignal);

  // Clean reset when user taps Replay
  if (lastResetRef.current !== resetSignal) {
    lastResetRef.current = resetSignal;
    walkZRef.current = SCENE_CONFIG.pathStartZ;
    walkSpeedRef.current = 0;
    act1ElapsedRef.current = 0;
    act2ElapsedRef.current = 0;
    finaleTriggeredRef.current = false;
    lastProgressSentRef.current = -1;
  }

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);

    // 1. Act 1: Santa slides smoothly into frame
    if (act === 'act1') {
      act1ElapsedRef.current += dt;
    } else if (act === 'splash') {
      act1ElapsedRef.current = 0;
    }

    if (santaGroupRef.current) {
      const santaTargetX =
        act === 'splash' ? 3.8 : act === 'act1' ? 1.32 : 1.78;
      const santaTargetZ = act === 'act2' ? -1.15 : -0.35;
      const santaTargetRotY = act === 'act1' ? -0.38 : -0.52;
      santaGroupRef.current.position.x = THREE.MathUtils.lerp(
        santaGroupRef.current.position.x,
        santaTargetX,
        1 - Math.exp(-3.2 * dt),
      );
      santaGroupRef.current.position.z = THREE.MathUtils.lerp(
        santaGroupRef.current.position.z,
        santaTargetZ,
        1 - Math.exp(-3.2 * dt),
      );
      santaGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        santaGroupRef.current.rotation.y,
        santaTargetRotY,
        1 - Math.exp(-4 * dt),
      );
    }

    // 2. Act 2: Mrutyunjay spring-out animation timer
    if (act === 'act2') {
      act2ElapsedRef.current += dt;
    } else if (act === 'splash' || act === 'act1') {
      act2ElapsedRef.current = 0;
    }

    // 3. Act 3: Path walking movement (Hold, Auto-Walk, or Vertical Swipe)
    let currentVelocityZ = 0;
    if (act === 'act3' && !isLightboxOpen) {
      if (isHoldingWalk || autoWalk) {
        currentVelocityZ -= SCENE_CONFIG.walkSpeed;
      }

      if (Math.abs(swipeImpulseRef.current) > 0.001) {
        const applied = swipeImpulseRef.current * 0.22;
        walkZRef.current = THREE.MathUtils.clamp(
          walkZRef.current + applied,
          SCENE_CONFIG.pathEndZ,
          SCENE_CONFIG.pathStartZ,
        );
        currentVelocityZ += applied / Math.max(dt, 0.016);
        swipeImpulseRef.current *= Math.exp(-7.5 * dt);
      }

      walkZRef.current = THREE.MathUtils.clamp(
        walkZRef.current + currentVelocityZ * dt,
        SCENE_CONFIG.pathEndZ,
        SCENE_CONFIG.pathStartZ,
      );

      const progress = THREE.MathUtils.clamp(
        (SCENE_CONFIG.pathStartZ - walkZRef.current) /
          (SCENE_CONFIG.pathStartZ - SCENE_CONFIG.pathEndZ),
        0,
        1,
      );

      if (Math.abs(progress - lastProgressSentRef.current) > 0.006) {
        lastProgressSentRef.current = progress;
        onProgressChange(progress);
      }

      if (walkZRef.current <= SCENE_CONFIG.pathEndZ + 0.05 && !finaleTriggeredRef.current) {
        finaleTriggeredRef.current = true;
        onProgressChange(1);
        onReachFinale();
      }
    }

    const targetWalkAnim =
      act === 'act3' && !isLightboxOpen
        ? THREE.MathUtils.clamp(Math.abs(currentVelocityZ) / SCENE_CONFIG.walkSpeed, 0, 1.35)
        : 0;
    walkSpeedRef.current = THREE.MathUtils.lerp(walkSpeedRef.current, targetWalkAnim, 0.16);

    // 4. Position Mahima
    if (mahimaGroupRef.current) {
      let tx = -0.95;
      let tz = -0.35;
      let rotY = 0.25;

      if (act === 'act2') {
        tx = SCENE_CONFIG.mahimaX;
        tz = -0.18;
        rotY = 0.18;
      } else if (act === 'act3') {
        tx = SCENE_CONFIG.mahimaX;
        tz = walkZRef.current;
        rotY = Math.PI;
      } else if (act === 'finale') {
        tx = SCENE_CONFIG.mahimaX;
        tz = SCENE_CONFIG.pathEndZ;
        rotY = 0.22;
      }

      const lerpAlpha = 1 - Math.exp(-6.5 * dt);
      mahimaGroupRef.current.position.x = THREE.MathUtils.lerp(
        mahimaGroupRef.current.position.x,
        tx,
        lerpAlpha,
      );
      mahimaGroupRef.current.position.z =
        act === 'act3'
          ? tz
          : THREE.MathUtils.lerp(mahimaGroupRef.current.position.z, tz, lerpAlpha);
      mahimaGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        mahimaGroupRef.current.rotation.y,
        rotY,
        lerpAlpha,
      );
    }

    // 5. Position Mrutyunjay (hidden inside box in Act 1, spring-arc reveal in Act 2)
    if (mrutyunjayGroupRef.current) {
      if (act === 'splash' || act === 'act1') {
        mrutyunjayGroupRef.current.visible = false;
        mrutyunjayGroupRef.current.position.set(0.15, 0.15, 0.72);
        mrutyunjayGroupRef.current.scale.setScalar(0.1);
      } else if (act === 'act2') {
        mrutyunjayGroupRef.current.visible = true;
        const p = THREE.MathUtils.clamp((act2ElapsedRef.current - 0.12) / 0.85, 0, 1);
        const easeOut = 1 - Math.pow(1 - p, 3);
        const arcY = Math.sin(easeOut * Math.PI) * 1.65;
        const px = THREE.MathUtils.lerp(0.15, SCENE_CONFIG.mrutyunjayX, easeOut);
        const pz = THREE.MathUtils.lerp(0.72, -0.18, easeOut);
        const s = THREE.MathUtils.lerp(0.18, 1.0, easeOut);

        mrutyunjayGroupRef.current.position.set(px, arcY, pz);
        mrutyunjayGroupRef.current.scale.setScalar(s);
        mrutyunjayGroupRef.current.rotation.y = THREE.MathUtils.lerp(
          mrutyunjayGroupRef.current.rotation.y,
          -0.18,
          0.16,
        );
      } else if (act === 'act3') {
        mrutyunjayGroupRef.current.visible = true;
        mrutyunjayGroupRef.current.scale.setScalar(1);
        mrutyunjayGroupRef.current.position.set(
          SCENE_CONFIG.mrutyunjayX,
          0,
          walkZRef.current,
        );
        mrutyunjayGroupRef.current.rotation.y = THREE.MathUtils.lerp(
          mrutyunjayGroupRef.current.rotation.y,
          Math.PI,
          1 - Math.exp(-6.5 * dt),
        );
      } else {
        mrutyunjayGroupRef.current.visible = true;
        mrutyunjayGroupRef.current.scale.setScalar(1);
        mrutyunjayGroupRef.current.position.set(
          SCENE_CONFIG.mrutyunjayX,
          0,
          SCENE_CONFIG.pathEndZ,
        );
        mrutyunjayGroupRef.current.rotation.y = THREE.MathUtils.lerp(
          mrutyunjayGroupRef.current.rotation.y,
          -0.22,
          1 - Math.exp(-5 * dt),
        );
      }
    }
  });

  // Pass reactive walkSpeed cleanly via a small wrapper component that reads walkSpeedRef
  return (
    <>
      <MidnightEnvironment />
      <Snowfall focusZRef={walkZRef} />
      <CameraRig act={act} walkZRef={walkZRef} />

      {/* Act 1 & 2 Hero Christmas Tree */}
      <ChristmasTree position={[-2.15, 0, -1.95]} scale={1.04} />

      {/* Interactive Gift Box (shrinks neatly between them once opened) */}
      <GiftBox
        position={[act === 'act2' ? 0.0 : 0.08, 0, act === 'act2' ? 0.48 : 0.72]}
        opened={act === 'act2' || act === 'act3' || act === 'finale'}
        interactive={act === 'act1'}
        onOpen={onOpenGift}
      />

      {/* Santa Claus */}
      <group ref={santaGroupRef} position={[3.8, 0, -0.25]} rotation={[0, -0.45, 0]}>
        <SantaModel waving={act === 'act1' || act === 'act2'} scale={1.02} />
      </group>

      {/* Mahima */}
      <group ref={mahimaGroupRef} position={[-0.95, 0, -0.35]} rotation={[0, 0.25, 0]}>
        <WalkSyncMahima walkSpeedRef={walkSpeedRef} />
      </group>

      {/* Mrutyunjay */}
      <group ref={mrutyunjayGroupRef} visible={false} position={[0.15, 0.15, 0.72]}>
        <WalkSyncMrutyunjay walkSpeedRef={walkSpeedRef} />
      </group>

      {/* Act 3 Memory Path & 18 Glowing Frames */}
      <MemoryPath
        walkZRef={walkZRef}
        lit={act === 'act3' || act === 'finale'}
        onSelectPhoto={onSelectPhoto}
      />

      {/* Finale Arch & Rising 3D Hearts */}
      <FinaleArch active={act === 'finale'} heartBurstTick={heartBurstTick} />

      {/* 3D Thought Bubble anchored above Mrutyunjay at the Finale */}
      {act === 'finale' && (
        <Html
          position={[SCENE_CONFIG.mrutyunjayX - 0.12, 2.75, SCENE_CONFIG.pathEndZ]}
          center
          zIndexRange={[10, 0]}
          style={{ pointerEvents: 'none' }}
        >
          <div className="thought-bubble-wrap">
            <div className="thought-bubble serif-title">
              {SCENE_CONFIG.copy.mrutyunjayThought}
            </div>
            <span className="thought-dot thought-dot-lg" aria-hidden="true" />
            <span className="thought-dot thought-dot-md" aria-hidden="true" />
            <span className="thought-dot thought-dot-sm" aria-hidden="true" />
          </div>
        </Html>
      )}
    </>
  );
};

// Lightweight wrappers to drive character walkSpeed without React re-renders per frame
const WalkSyncMahima: React.FC<{ walkSpeedRef: React.MutableRefObject<number> }> = ({
  walkSpeedRef,
}) => {
  const [speed, setSpeed] = React.useState(0);
  const lastVal = useRef(0);
  useFrame(() => {
    const quantized = Math.round(walkSpeedRef.current * 10) / 10;
    if (quantized !== lastVal.current) {
      lastVal.current = quantized;
      setSpeed(quantized);
    }
  });
  return <MahimaModel walkSpeed={speed} />;
};

const WalkSyncMrutyunjay: React.FC<{ walkSpeedRef: React.MutableRefObject<number> }> = ({
  walkSpeedRef,
}) => {
  const [speed, setSpeed] = React.useState(0);
  const lastVal = useRef(0);
  useFrame(() => {
    const quantized = Math.round(walkSpeedRef.current * 10) / 10;
    if (quantized !== lastVal.current) {
      lastVal.current = quantized;
      setSpeed(quantized);
    }
  });
  return <MrutyunjayModel walkSpeed={speed} />;
};

export const ExperienceCanvas: React.FC<ExperienceCanvasProps> = (props) => {
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0.15, 2.35, 6.2], fov: 48, near: 0.1, far: 120 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
    >
      <SceneContent {...props} />
    </Canvas>
  );
};
