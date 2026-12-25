import * as THREE from 'three';

let cachedGlowTexture: THREE.CanvasTexture | null = null;
let cachedCrochetTexture: THREE.CanvasTexture | null = null;
let cachedStripedShirtTexture: THREE.CanvasTexture | null = null;

/**
 * Soft radial additive glow sprite texture (replaces expensive post-processing bloom).
 */
export function getGlowSpriteTexture(): THREE.CanvasTexture {
  if (cachedGlowTexture) return cachedGlowTexture;

  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    2,
    size / 2,
    size / 2,
    size / 2,
  );
  grad.addColorStop(0, 'rgba(255, 250, 225, 1)');
  grad.addColorStop(0.28, 'rgba(255, 215, 130, 0.65)');
  grad.addColorStop(0.62, 'rgba(255, 175, 75, 0.18)');
  grad.addColorStop(1, 'rgba(255, 150, 50, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedGlowTexture = tex;
  return tex;
}

/**
 * Cream open-knit crochet cardigan texture matching Mahima's reference photo.
 */
export function getCrochetKnitTexture(): THREE.CanvasTexture {
  if (cachedCrochetTexture) return cachedCrochetTexture;

  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Warm cream base
  ctx.fillStyle = '#f3eee2';
  ctx.fillRect(0, 0, size, size);

  // Subtle open-knit crochet mesh grid
  const step = 16;
  for (let y = 0; y < size; y += step) {
    for (let x = 0; x < size; x += step) {
      // Soft recessed crochet eyelet
      ctx.fillStyle = '#ddd3be';
      ctx.beginPath();
      ctx.roundRect(x + 4, y + 4, 8, 8, 3);
      ctx.fill();

      // Highlight yarn cross-stitch
      ctx.strokeStyle = '#fbf8f0';
      ctx.lineWidth = 2.2;
      ctx.strokeRect(x + 1, y + 1, step - 2, step - 2);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedCrochetTexture = tex;
  return tex;
}

/**
 * Crisp pale off-white linen button-down texture with vertical slate-blue stripes
 * matching Mrutyunjay's reference photo.
 */
export function getStripedShirtTexture(): THREE.CanvasTexture {
  if (cachedStripedShirtTexture) return cachedStripedShirtTexture;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Crisp light grey-white linen base
  ctx.fillStyle = '#e8eaef';
  ctx.fillRect(0, 0, size, size);

  // Subtle linen weave horizontal lines
  ctx.fillStyle = 'rgba(130, 145, 165, 0.06)';
  for (let y = 0; y < size; y += 4) {
    ctx.fillRect(0, y, size, 1);
  }

  // Signature vertical steel-blue multi-width stripes
  const patternWidth = 64;
  for (let x = 0; x < size; x += patternWidth) {
    // Primary slate-blue stripe cluster
    ctx.fillStyle = '#4e6378';
    ctx.fillRect(x + 6, 0, 5, size);

    ctx.fillStyle = '#7c90a4';
    ctx.fillRect(x + 13, 0, 2, size);

    ctx.fillStyle = '#3c4e61';
    ctx.fillRect(x + 18, 0, 3, size);

    // Secondary delicate pinstripe
    ctx.fillStyle = '#6c8094';
    ctx.fillRect(x + 38, 0, 2, size);

    ctx.fillStyle = '#9aaaba';
    ctx.fillRect(x + 42, 0, 1.5, size);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1.5);
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedStripedShirtTexture = tex;
  return tex;
}
