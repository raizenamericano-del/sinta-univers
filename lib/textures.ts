'use client';

import * as THREE from 'three';

/**
 * Tekstur dibuat procedural di canvas supaya tidak ada aset eksternal.
 */

export function makeNebulaTexture(
  seed = 1,
  colors: [string, string, string] = ['#ff8ec9', '#a06bff', '#5f2fd6']
): THREE.Texture | null {
  if (typeof document === 'undefined') return null;
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  let s = seed;
  const rnd = () => {
    s = (s * 16807 + 11) % 2147483647;
    return s / 2147483647;
  };

  ctx.clearRect(0, 0, size, size);

  // soft cloud blobs
  for (let i = 0; i < 34; i++) {
    const cx = size * (0.2 + rnd() * 0.6);
    const cy = size * (0.2 + rnd() * 0.6);
    const r = size * (0.08 + rnd() * 0.3);
    const color = colors[Math.floor(rnd() * colors.length)];
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, hexA(color, 0.32 + rnd() * 0.3));
    g.addColorStop(0.45, hexA(color, 0.12));
    g.addColorStop(1, hexA(color, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // fine dust
  for (let i = 0; i < 900; i++) {
    const x = rnd() * size;
    const y = rnd() * size;
    const r = rnd() * 1.7;
    ctx.fillStyle = `rgba(255,255,255,${0.05 + rnd() * 0.35})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // radial mask so the edges fade to nothing
  const mask = ctx.createRadialGradient(size / 2, size / 2, size * 0.1, size / 2, size / 2, size * 0.5);
  mask.addColorStop(0, 'rgba(255,255,255,1)');
  mask.addColorStop(0.7, 'rgba(255,255,255,0.55)');
  mask.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.globalCompositeOperation = 'destination-in';
  ctx.fillStyle = mask;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function makeGlowTexture(inner = '#ffffff', outer = '#ff9ed0'): THREE.Texture | null {
  if (typeof document === 'undefined') return null;
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, hexA(inner, 1));
  g.addColorStop(0.18, hexA(inner, 0.85));
  g.addColorStop(0.42, hexA(outer, 0.35));
  g.addColorStop(0.72, hexA(outer, 0.1));
  g.addColorStop(1, hexA(outer, 0));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function hexA(hex: string, alpha: number): string {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}
