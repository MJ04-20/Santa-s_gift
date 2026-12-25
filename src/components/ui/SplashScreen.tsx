import React from 'react';
import { SCENE_CONFIG } from '../../config/sceneConfig';

interface SplashScreenProps {
  onStart: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onStart }) => {
  return (
    <div className="splash-overlay">
      <div className="splash-card glass-card">
        <div className="splash-badge">✨ Secret Santa 2026</div>
        <h1 className="splash-title serif-title">{SCENE_CONFIG.copy.splashTitle}</h1>
        <p className="splash-subtitle">{SCENE_CONFIG.copy.splashSubtitle}</p>
        <button type="button" className="primary-btn pulse-glow" onClick={onStart}>
          Start Experience 🎄
        </button>
      </div>
    </div>
  );
};
