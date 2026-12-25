import * as THREE from 'three';
import type { MemoryPhoto } from '../data/photos';

interface PlaceholderAsset {
  texture: THREE.CanvasTexture;
  dataUrl: string;
  aspect: number;
}

const placeholderCache = new Map<number, PlaceholderAsset>();

/**
 * Generates a festive midnight-Christmas placeholder Canvas texture (4:5 portrait)
 * when a local photo in `public/images/photo-N.jpg` is not yet provided.
 */
export function getFestivePlaceholder(photo: MemoryPhoto): PlaceholderAsset {
  const existing = placeholderCache.get(photo.id);
  if (existing) return existing;

  const width = 640;
  const height = 800;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  // Rich midnight winter gradient background
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#101d3d');
  bg.addColorStop(0.55, '#192952');
  bg.addColorStop(1, '#0c152d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Warm ambient glow behind center emblem
  const glow = ctx.createRadialGradient(
    width / 2,
    height * 0.42,
    18,
    width / 2,
    height * 0.42,
    240,
  );
  glow.addColorStop(0, `${photo.accentColor}55`);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Subtle decorative snowfall dots
  ctx.fillStyle = 'rgba(255, 250, 235, 0.42)';
  for (let i = 0; i < 42; i++) {
    const sx = ((photo.id * 97 + i * 73) % (width - 60)) + 30;
    const sy = ((photo.id * 53 + i * 119) % (height - 80)) + 40;
    const r = (i % 3) + 1.5;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Ornate double gold frame border
  ctx.strokeStyle = '#f6d58a';
  ctx.lineWidth = 4;
  ctx.strokeRect(26, 26, width - 52, height - 52);

  ctx.strokeStyle = 'rgba(246, 213, 138, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(40, 40, width - 80, height - 80);

  // Top chapter pill
  ctx.fillStyle = '#f6d58a';
  ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(photo.dateLabel.toUpperCase(), width / 2, 118);

  // Center glowing ornament badge
  ctx.beginPath();
  ctx.arc(width / 2, height * 0.42, 92, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = photo.accentColor;
  ctx.stroke();

  // Ornament hanger cap
  ctx.fillStyle = '#f6d58a';
  ctx.fillRect(width / 2 - 18, height * 0.42 - 108, 36, 18);

  // Large zero-padded memory number inside ornament (01..18)
  ctx.fillStyle = '#fdf8ef';
  ctx.font = '700 72px Georgia, serif';
  ctx.fillText(String(photo.id).padStart(2, '0'), width / 2, height * 0.42 + 24);

  // Title text
  ctx.fillStyle = '#ffdf8e';
  ctx.font = '700 32px Georgia, serif';
  ctx.fillText(photo.title, width / 2, height * 0.68);

  // Wrapped caption
  ctx.fillStyle = 'rgba(253, 248, 239, 0.84)';
  ctx.font = '400 22px "Plus Jakarta Sans", sans-serif';
  wrapText(ctx, photo.caption, width / 2, height * 0.74, width - 130, 32);

  // Footer note for Antigravity handoff
  ctx.fillStyle = 'rgba(246, 213, 138, 0.62)';
  ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`images/photo-${photo.id}.jpg`, width / 2, height - 66);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;

  const asset: PlaceholderAsset = {
    texture,
    dataUrl: canvas.toDataURL('image/png'),
    aspect: width / height,
  };
  placeholderCache.set(photo.id, asset);
  return asset;
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
): void {
  const words = text.split(' ');
  let line = '';
  let currentY = y;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = words[i];
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currentY);
  }
}
