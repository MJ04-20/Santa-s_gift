export type ExperienceAct = 'splash' | 'act1' | 'act2' | 'act3' | 'finale';

/**
 * Centralized 3D scene choreography & visual configuration.
 *
 * TODO (Antigravity): Fine-tune path length, snow density, character spacing,
 * or warm lighting colors here during final visual polish.
 */
export const SCENE_CONFIG = {
  // Midnight Christmas palette
  skyColor: '#060c1d',
  fogColor: '#0a132a',
  fogNear: 12,
  fogFar: 56,

  // Walkable path scaled for 18 alternating memory frames (Z = 0 to Z = -117)
  pathStartZ: 0,
  pathEndZ: -117,
  walkSpeed: 4.8, // units per second when holding or auto-walking
  swipeSensitivity: 0.03, // Z units per vertical touch pixel

  // Side-by-side character offsets during Act 3
  mahimaX: -0.58,
  mrutyunjayX: 0.58,

  // Photo frame spacing along Act 3 (18 frames from Z = -6.5 to Z = -111.9)
  firstFrameZ: -6.5,
  frameStepZ: 6.2,
  frameSideOffsetX: 2.85,
  frameHighlightDistance: 5.8,

  // Performance-tuned instanced counts
  snowCount: 440,
  starCount: 380,
  archCount: 17,

  // TODO (Antigravity): Adjust greeting & finale copy if desired
  copy: {
    splashTitle: 'A Midnight Secret Santa',
    splashSubtitle: 'A little winter walk made especially for Mahima',
    act1Greeting: 'Merry Christmas, Mahima! 🎄',
    act1Prompt: 'Tap the Gift Box to Open 🎁',
    act2Headline: 'Your Secret Santa is here!',
    act2Sub: 'Ready for a walk down memory lane?',
    finaleHeadline: 'Merry Christmas, Mahima! 🎄',
    finaleSub: 'Tap below to send a burst of hearts into the midnight sky',
    mrutyunjayThought:
      "Mahima, you're the best thing that happened to me. I love you a lot ❤️",
  },
} as const;
