import React from 'react';
import type { ExperienceAct } from '../../config/sceneConfig';
import { SCENE_CONFIG } from '../../config/sceneConfig';

interface HudOverlayProps {
  act: ExperienceAct;
  muted: boolean;
  progress: number;
  autoWalk: boolean;
  isHoldingWalk: boolean;
  onToggleMute: () => void;
  onOpenGift: () => void;
  onStartWalk: () => void;
  onHoldStart: () => void;
  onHoldEnd: () => void;
  onToggleAutoWalk: () => void;
  onSendHeart: () => void;
  onReplay: () => void;
}

/**
 * Safe-area glassmorphic HUD overlay adapting across Act 1, Act 2, Act 3, and Finale.
 */
export const HudOverlay: React.FC<HudOverlayProps> = ({
  act,
  muted,
  progress,
  autoWalk,
  isHoldingWalk,
  onToggleMute,
  onOpenGift,
  onStartWalk,
  onHoldStart,
  onHoldEnd,
  onToggleAutoWalk,
  onSendHeart,
  onReplay,
}) => {
  if (act === 'splash') return null;

  const pct = Math.round(progress * 100);

  return (
    <>
      {/* TOP BAR */}
      <div className="hud-top">
        <div style={{ width: 44 }} />

        {act === 'act1' && (
          <div className="hud-banner glass-card">
            <h2 className="hud-banner-title serif-title">
              {SCENE_CONFIG.copy.act1Greeting}
            </h2>
            <p className="hud-banner-sub">Santa brought a glowing surprise for you</p>
          </div>
        )}

        {act === 'act2' && (
          <div className="hud-banner glass-card">
            <h2 className="hud-banner-title serif-title">
              {SCENE_CONFIG.copy.act2Headline}
            </h2>
            <p className="hud-banner-sub">{SCENE_CONFIG.copy.act2Sub}</p>
          </div>
        )}

        {act === 'act3' && (
          <div className="hud-banner glass-card">
            <h2 className="hud-banner-title serif-title">Our Memory Path ✨</h2>
            <p className="hud-banner-sub">Tap any glowing frame to view closer</p>
          </div>
        )}

        {act === 'finale' && (
          <div className="hud-banner glass-card">
            <h2 className="hud-banner-title serif-title">
              {SCENE_CONFIG.copy.finaleHeadline}
            </h2>
            <p className="hud-banner-sub">{SCENE_CONFIG.copy.finaleSub}</p>
          </div>
        )}

        <button
          type="button"
          className="icon-pill"
          aria-label={muted ? 'Unmute chimes' : 'Mute chimes'}
          onClick={onToggleMute}
        >
          {muted ? '🔇' : '🔔'}
        </button>
      </div>

      {/* BOTTOM THUMB-FRIENDLY CONTROLS */}
      <div className="hud-bottom">
        {act === 'act1' && (
          <button
            type="button"
            className="primary-btn pulse-glow"
            onClick={onOpenGift}
          >
            {SCENE_CONFIG.copy.act1Prompt}
          </button>
        )}

        {act === 'act2' && (
          <button
            type="button"
            className="primary-btn pulse-glow"
            onClick={onStartWalk}
          >
            Walk Together →
          </button>
        )}

        {act === 'act3' && (
          <>
            <div className="progress-wrap glass-card">
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${pct}%` }} />
              </div>
              <span className="progress-label">{pct}%</span>
            </div>

            <div className="walk-controls">
              <button
                type="button"
                className="primary-btn"
                onPointerDown={(e) => {
                  e.preventDefault();
                  onHoldStart();
                }}
                onPointerUp={onHoldEnd}
                onPointerCancel={onHoldEnd}
                onPointerLeave={onHoldEnd}
              >
                {isHoldingWalk ? 'Walking... ✨' : 'Hold to Walk 👣'}
              </button>

              <button
                type="button"
                className={`secondary-btn ${autoWalk ? 'active' : ''}`}
                onClick={onToggleAutoWalk}
              >
                {autoWalk ? 'Auto-Walk: ON' : 'Auto-Walk'}
              </button>
            </div>

            <div className="swipe-hint">Swipe up to walk forward • Swipe down to step back</div>
          </>
        )}

        {act === 'finale' && (
          <div className="finale-actions">
            <button
              type="button"
              className="primary-btn heart-btn pulse-glow"
              onClick={onSendHeart}
            >
              Send a Heart ❤️
            </button>
            <button type="button" className="secondary-btn" onClick={onReplay}>
              Replay ↺
            </button>
          </div>
        )}
      </div>
    </>
  );
};
