import React, { useCallback, useRef, useState } from 'react';
import type { ExperienceAct } from './config/sceneConfig';
import { SCENE_CONFIG } from './config/sceneConfig';
import type { MemoryPhoto } from './data/photos';
import { audioManager } from './utils/audio';
import { ExperienceCanvas } from './components/ExperienceCanvas';
import { SplashScreen } from './components/ui/SplashScreen';
import { HudOverlay } from './components/ui/HudOverlay';
import { PhotoLightbox } from './components/ui/PhotoLightbox';

export const App: React.FC = () => {
  const [act, setAct] = useState<ExperienceAct>('splash');
  const [muted, setMuted] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [autoWalk, setAutoWalk] = useState<boolean>(false);
  const [isHoldingWalk, setIsHoldingWalk] = useState<boolean>(false);
  const [heartBurstTick, setHeartBurstTick] = useState<number>(0);
  const [resetSignal, setResetSignal] = useState<number>(0);
  const [activePhoto, setActivePhoto] = useState<{
    photo: MemoryPhoto;
    imageUrl: string;
  } | null>(null);

  // Vertical touch-swipe inertia for Act 3 (up = forward, down = backward)
  const swipeImpulseRef = useRef<number>(0);
  const touchStartYRef = useRef<number | null>(null);

  const handleStart = useCallback(() => {
    audioManager.unlock();
    audioManager.playStartChime();
    setAct('act1');
  }, []);

  const handleOpenGift = useCallback(() => {
    if (act !== 'act1') return;
    audioManager.playGiftReveal();
    setAct('act2');
  }, [act]);

  const handleStartWalk = useCallback(() => {
    audioManager.playStartChime();
    setAct('act3');
  }, []);

  const handleSelectPhoto = useCallback(
    (photo: MemoryPhoto, resolvedImageUrl: string) => {
      if (act !== 'act3' && act !== 'finale') return;
      audioManager.playFrameOpen();
      setIsHoldingWalk(false);
      swipeImpulseRef.current = 0;
      setActivePhoto({ photo, imageUrl: resolvedImageUrl });
    },
    [act],
  );

  const handleCloseLightbox = useCallback(() => {
    setActivePhoto(null);
  }, []);

  const handleReachFinale = useCallback(() => {
    setIsHoldingWalk(false);
    setAutoWalk(false);
    audioManager.playGiftReveal();
    setAct('finale');
  }, []);

  const handleSendHeart = useCallback(() => {
    audioManager.playHeartBurst();
    setHeartBurstTick((prev) => prev + 1);
  }, []);

  const handleReplay = useCallback(() => {
    setActivePhoto(null);
    setIsHoldingWalk(false);
    setAutoWalk(false);
    setProgress(0);
    setHeartBurstTick(0);
    swipeImpulseRef.current = 0;
    setResetSignal((prev) => prev + 1);
    audioManager.playStartChime();
    setAct('act1');
  }, []);

  const handleToggleMute = useCallback(() => {
    const nextMuted = audioManager.toggleMute();
    setMuted(nextMuted);
  }, []);

  // Vertical swipe gestures on canvas layer during Act 3
  const handleTouchStart = useCallback(
    (e: React.TouchEvent<HTMLDivElement>) => {
      if (act !== 'act3' || activePhoto) return;
      touchStartYRef.current = e.touches[0]?.clientY ?? null;
    },
    [act, activePhoto],
  );

  const handleTouchMove = useCallback(
    (e: React.TouchEvent<HTMLDivElement>) => {
      if (act !== 'act3' || activePhoto || touchStartYRef.current === null) return;
      const currentY = e.touches[0]?.clientY;
      if (currentY === undefined) return;
      const deltaY = touchStartYRef.current - currentY; // positive when swiping UP
      touchStartYRef.current = currentY;
      // Swipe up -> walk forward (-Z); swipe down -> walk backward (+Z)
      swipeImpulseRef.current -= deltaY * SCENE_CONFIG.swipeSensitivity;
    },
    [act, activePhoto],
  );

  const handleTouchEnd = useCallback(() => {
    touchStartYRef.current = null;
  }, []);

  // Desktop mouse wheel / trackpad scroll support during Act 3
  const handleWheel = useCallback(
    (e: React.WheelEvent<HTMLDivElement>) => {
      if (act !== 'act3' || activePhoto) return;
      swipeImpulseRef.current -= e.deltaY * 0.018;
    },
    [act, activePhoto],
  );

  return (
    <div className="app-root">
      <div
        className="canvas-layer"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onWheel={handleWheel}
      >
        <ExperienceCanvas
          act={act}
          isHoldingWalk={isHoldingWalk}
          autoWalk={autoWalk}
          isLightboxOpen={activePhoto !== null}
          swipeImpulseRef={swipeImpulseRef}
          heartBurstTick={heartBurstTick}
          resetSignal={resetSignal}
          onOpenGift={handleOpenGift}
          onSelectPhoto={handleSelectPhoto}
          onProgressChange={setProgress}
          onReachFinale={handleReachFinale}
        />
      </div>

      {act === 'splash' && <SplashScreen onStart={handleStart} />}

      <HudOverlay
        act={act}
        muted={muted}
        progress={progress}
        autoWalk={autoWalk}
        isHoldingWalk={isHoldingWalk}
        onToggleMute={handleToggleMute}
        onOpenGift={handleOpenGift}
        onStartWalk={handleStartWalk}
        onHoldStart={() => setIsHoldingWalk(true)}
        onHoldEnd={() => setIsHoldingWalk(false)}
        onToggleAutoWalk={() => setAutoWalk((v) => !v)}
        onSendHeart={handleSendHeart}
        onReplay={handleReplay}
      />

      {activePhoto && (
        <PhotoLightbox
          photo={activePhoto.photo}
          imageUrl={activePhoto.imageUrl}
          onClose={handleCloseLightbox}
        />
      )}
    </div>
  );
};

export default App;
