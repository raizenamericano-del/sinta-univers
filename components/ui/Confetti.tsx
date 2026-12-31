'use client';

import { useEffect, useRef } from 'react';
import { useSettings } from '@/lib/settings';

type Piece = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  size: number;
  color: string;
  kind: 'heart' | 'star' | 'dot' | 'ribbon';
  life: number;
};

const COLORS = ['#ffb7d5', '#ff7ec2', '#c9a7ff', '#ffe6a7', '#ffffff', '#9be0c9'];

/** Confetti canvas: hati, bintang, dan pita pastel. */
export function Confetti({ active, intensity = 1 }: { active: boolean; intensity?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pieces = useRef<Piece[]>([]);
  const raf = useRef(0);
  const { quality } = useSettings();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let dpr = Math.min(2, window.devicePixelRatio || 1);
    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const spawn = (n: number) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      for (let i = 0; i < n; i++) {
        const fromLeft = Math.random() > 0.5;
        pieces.current.push({
          x: fromLeft ? -20 : w + 20,
          y: h * (0.15 + Math.random() * 0.5),
          vx: (fromLeft ? 1 : -1) * (2 + Math.random() * 5),
          vy: -2 - Math.random() * 4,
          rot: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.2,
          size: 5 + Math.random() * 9,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          kind: (['heart', 'star', 'dot', 'ribbon'] as const)[Math.floor(Math.random() * 4)],
          life: 1
        });
      }
    };

    const drawHeart = (c: CanvasRenderingContext2D, s: number) => {
      c.beginPath();
      c.moveTo(0, s * 0.3);
      c.bezierCurveTo(0, s * 0.05, -s * 0.5, -s * 0.2, -s * 0.5, s * 0.25);
      c.bezierCurveTo(-s * 0.5, s * 0.6, 0, s * 0.85, 0, s * 1.05);
      c.bezierCurveTo(0, s * 0.85, s * 0.5, s * 0.6, s * 0.5, s * 0.25);
      c.bezierCurveTo(s * 0.5, -s * 0.2, 0, s * 0.05, 0, s * 0.3);
      c.fill();
    };

    const drawStar = (c: CanvasRenderingContext2D, s: number) => {
      c.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? s * 0.55 : s * 0.24;
        const a = (Math.PI / 5) * i - Math.PI / 2;
        const x = Math.cos(a) * r;
        const y = Math.sin(a) * r;
        if (i === 0) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
      c.closePath();
      c.fill();
    };

    let last = performance.now();
    let spawnAcc = 0;

    const loop = (now: number) => {
      const dt = Math.min(50, now - last) / 16.67;
      last = now;
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      if (active) {
        spawnAcc += dt;
        if (spawnAcc > 3.2 / intensity && pieces.current.length < 260) {
          spawnAcc = 0;
          spawn(quality.reduced ? 3 : 9);
        }
      }

      for (let i = pieces.current.length - 1; i >= 0; i--) {
        const p = pieces.current[i];
        p.vy += 0.055 * dt;
        p.vx *= 0.995;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        if (!active) p.life -= 0.012 * dt;

        if (p.y > h + 60 || p.life <= 0) {
          pieces.current.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
        ctx.fillStyle = p.color;
        if (p.kind === 'heart') drawHeart(ctx, p.size);
        else if (p.kind === 'star') drawStar(ctx, p.size);
        else if (p.kind === 'ribbon') {
          ctx.fillRect(-p.size * 0.5, -p.size * 0.16, p.size, p.size * 0.32);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.32, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      raf.current = requestAnimationFrame(loop);
    };

    raf.current = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf.current);
      window.removeEventListener('resize', resize);
      pieces.current = [];
    };
  }, [active, intensity, quality.reduced]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-30"
      aria-hidden
      style={{ opacity: active ? 1 : 0.85 }}
    />
  );
}
