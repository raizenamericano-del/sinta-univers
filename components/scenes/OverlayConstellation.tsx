'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CONSTELLATION } from '@/lib/texts';
import { useSettings } from '@/lib/settings';
import { heartCurve } from '@/lib/particles';
import { Kicker } from '../ui/TextReveal';

type Star = {
  id: number;
  x: number;
  y: number;
  touched: boolean;
  group: 'heart' | 's';
  order: number;
  jitter: number;
};

type Sparkle = { x: number; y: number; life: number; size: number; hue: string };
type Trail = { x: number; y: number; life: number };

const HEART_STARS = 12;
const S_STARS = 7;

/** Huruf S yang dibentuk dari bintang (koordinat relatif 0..1). */
const S_PATH: [number, number][] = [
  [0.74, 0.06],
  [0.32, 0.1],
  [0.12, 0.34],
  [0.5, 0.52],
  [0.88, 0.68],
  [0.7, 0.94],
  [0.26, 0.9]
];

/** Titik pada kurva hati dengan jarak antar titik yang merata (arc-length). */
function heartOutline(count: number): { x: number; y: number }[] {
  const samples = 900;
  const pts: { x: number; y: number }[] = [];
  for (let i = 0; i <= samples; i++) {
    const [hx, hy] = heartCurve((i / samples) * Math.PI * 2);
    pts.push({ x: hx, y: -hy });
  }
  const cum = [0];
  for (let i = 1; i < pts.length; i++) {
    cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  }
  const total = cum[cum.length - 1];
  const out: { x: number; y: number }[] = [];
  for (let k = 0; k < count; k++) {
    const target = (k / count) * total;
    let i = 1;
    while (i < cum.length - 1 && cum[i] < target) i++;
    const seg = cum[i] - cum[i - 1] || 1;
    const f = (target - cum[i - 1]) / seg;
    out.push({
      x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * f,
      y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * f
    });
  }
  return out;
}

export function OverlayConstellation({ onNext }: { onNext: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const starsRef = useRef<Star[]>([]);
  const bgRef = useRef<{ x: number; y: number; r: number; p: number; s: number }[]>([]);
  const sparklesRef = useRef<Sparkle[]>([]);
  const trailRef = useRef<Trail[]>([]);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({ x: 0, y: 0, active: false });
  const [touchedCount, setTouchedCount] = useState(0);
  const [complete, setComplete] = useState(false);
  const completeRef = useRef(false);
  const { play } = useSettings();

  const total = HEART_STARS + S_STARS;

  const layout = useCallback(() => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const size = Math.min(w * 0.72, h * 0.5);
    const cx = w / 2;
    const cy = h * 0.47;

    const stars: Star[] = [];
    const heartPts = heartOutline(HEART_STARS);

    heartPts.forEach((pt, i) => {
      stars.push({
        id: i,
        x: cx + (pt.x / 34) * size,
        y: cy + (pt.y / 34) * size,
        touched: false,
        group: 'heart',
        order: i,
        jitter: Math.random() * Math.PI * 2
      });
    });

    const sW = size * 0.24;
    const sH = size * 0.3;
    S_PATH.forEach(([sx, sy], i) => {
      stars.push({
        id: HEART_STARS + i,
        x: cx + (sx - 0.5) * sW,
        y: cy + (sy - 0.5) * sH,
        touched: false,
        group: 's',
        order: i,
        jitter: Math.random() * Math.PI * 2
      });
    });

    starsRef.current = stars;
    setTouchedCount(0);
    completeRef.current = false;
    setComplete(false);

    const count = w < 700 ? 55 : 95;
    bgRef.current = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.35 + Math.random() * 0.85,
      p: Math.random() * Math.PI * 2,
      s: 0.5 + Math.random() * 1.4
    }));
  }, []);

  useEffect(() => {
    layout();
    window.addEventListener('resize', layout);
    return () => window.removeEventListener('resize', layout);
  }, [layout]);

  const touchAt = useCallback(
    (x: number, y: number) => {
      starsRef.current.forEach((s) => {
        if (Math.hypot(s.x - x, s.y - y) < 38 && !s.touched) {
          s.touched = true;
          for (let i = 0; i < 10; i++) {
            sparklesRef.current.push({
              x: s.x,
              y: s.y,
              life: 1,
              size: 1 + Math.random() * 2.4,
              hue: Math.random() > 0.5 ? '#ffd9ef' : '#d9c4ff'
            });
          }
          play('sparkle');
          const count = starsRef.current.filter((st) => st.touched).length;
          setTouchedCount(count);
          if (count === total && !completeRef.current) {
            completeRef.current = true;
            setTimeout(() => {
              setComplete(true);
              play('chime');
            }, 520);
          }
        }
      });
      // debu kecil mengikuti sentuhan
      for (let i = 0; i < 3; i++) {
        sparklesRef.current.push({
          x,
          y,
          life: 0.7,
          size: 1 + Math.random() * 1.4,
          hue: '#ffffff'
        });
      }
    },
    [play, total]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const drawStar = (x: number, y: number, r: number, glow: number, hue: string, alpha: number) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, Math.max(1, r * 4));
      g.addColorStop(0, hexA(hue, 0.9));
      g.addColorStop(0.22, hexA(hue, 0.42 * glow));
      g.addColorStop(1, hexA(hue, 0));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r * 4, 0, Math.PI * 2);
      ctx.fill();
      // inti bintang yang tajam
      ctx.globalAlpha = Math.min(1, alpha + 0.1);
      ctx.fillStyle = '#fffafd';
      ctx.beginPath();
      ctx.arc(x, y, Math.max(0.9, r * 0.72), 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    };

    const loop = (time: number) => {
      const t = time / 1000;
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      // bintang latar
      bgRef.current.forEach((s) => {
        const tw = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * s.s + s.p));
        ctx.globalAlpha = tw * 0.7;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      const pointer = pointerRef.current;
      const stars = starsRef.current;
      const heartGroup = stars.filter((s) => s.group === 'heart').sort((a, b) => a.order - b.order);
      const sGroup = stars.filter((s) => s.group === 's').sort((a, b) => a.order - b.order);

      // panduan samar bentuk hati (supaya mudah ditemukan)
      ctx.save();
      ctx.setLineDash([3, 7]);
      ctx.lineWidth = 0.8;
      ctx.strokeStyle = 'rgba(255,214,240,0.16)';
      ctx.beginPath();
      heartGroup.forEach((s, i) => (i === 0 ? ctx.moveTo(s.x, s.y) : ctx.lineTo(s.x, s.y)));
      ctx.closePath();
      ctx.stroke();
      ctx.restore();

      // garis bercahaya untuk bintang yang sudah disentuh
      const drawPath = (group: Star[], close: boolean, color: string) => {
        const touchedPath = group.map((s) => s.touched);
        ctx.save();
        ctx.lineWidth = 1.35;
        ctx.strokeStyle = color;
        ctx.shadowColor = 'rgba(255,150,208,0.95)';
        ctx.shadowBlur = 14;
        ctx.beginPath();
        let drawing = false;
        group.forEach((s, i) => {
          if (!touchedPath[i]) {
            drawing = false;
            return;
          }
          if (!drawing) {
            ctx.moveTo(s.x, s.y);
            drawing = true;
          } else ctx.lineTo(s.x, s.y);
        });
        if (close && touchedPath.every(Boolean)) ctx.closePath();
        ctx.stroke();
        ctx.restore();
      };

      drawPath(heartGroup, true, 'rgba(255,198,232,0.7)');
      drawPath(sGroup, false, 'rgba(201,167,255,0.8)');

      // tarikan pointer + garis ke bintang terdekat
      if (pointer.active) {
        stars
          .map((s) => ({ s, d: Math.hypot(s.x - pointer.x, s.y - pointer.y) }))
          .sort((a, b) => a.d - b.d)
          .slice(0, 3)
          .forEach(({ s, d }) => {
            if (d < 220) {
              ctx.strokeStyle = hexA('#ffd0ea', 0.32 * (1 - d / 220));
              ctx.lineWidth = 0.9;
              ctx.beginPath();
              ctx.moveTo(pointer.x, pointer.y);
              ctx.lineTo(s.x, s.y);
              ctx.stroke();
            }
          });
        trailRef.current.push({ x: pointer.x, y: pointer.y, life: 1 });
      }

      // partikel trail pointer
      for (let i = trailRef.current.length - 1; i >= 0; i--) {
        const p = trailRef.current[i];
        p.life -= 0.04;
        if (p.life <= 0) {
          trailRef.current.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = p.life * 0.65;
        ctx.fillStyle = '#ffe6f6';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.5 * p.life, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // bintang konstelasi
      stars.forEach((s) => {
        const dist = pointer.active ? Math.hypot(s.x - pointer.x, s.y - pointer.y) : 999;
        let sx = s.x;
        let sy = s.y;
        if (dist < 150) {
          const pull = (1 - dist / 150) * 8;
          sx += ((pointer.x - s.x) / (dist || 1)) * pull;
          sy += ((pointer.y - s.y) / (dist || 1)) * pull;
        }
        const pulse = 0.6 + 0.4 * Math.sin(t * 1.5 + s.jitter);
        const baseR = s.touched ? 2.3 : 1.6;
        const hue = s.touched ? '#ffd0ea' : s.group === 's' ? '#d9c4ff' : '#e9dcff';
        drawStar(sx, sy, baseR * (0.85 + pulse * 0.3), s.touched ? 1.3 : 0.7, hue, 1);

        if (!s.touched) {
          ctx.globalAlpha = 0.22 + pulse * 0.3;
          ctx.strokeStyle = 'rgba(255,224,246,0.55)';
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.arc(sx, sy, 9 + pulse * 5, 0, Math.PI * 2);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      });

      // sparkles
      for (let i = sparklesRef.current.length - 1; i >= 0; i--) {
        const sp = sparklesRef.current[i];
        sp.life -= 0.024;
        if (sp.life <= 0) {
          sparklesRef.current.splice(i, 1);
          continue;
        }
        const r = sp.size * sp.life * 2.2;
        const g = ctx.createRadialGradient(sp.x, sp.y, 0, sp.x, sp.y, Math.max(1, r * 4));
        g.addColorStop(0, hexA(sp.hue, 0.95 * sp.life));
        g.addColorStop(1, hexA(sp.hue, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, r * 4, 0, Math.PI * 2);
        ctx.fill();
      }

      if (trailRef.current.length > 240) trailRef.current.splice(0, trailRef.current.length - 240);
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const handlePointer = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>, type: 'down' | 'move') => {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      pointerRef.current = { x, y, active: true };
      if (type === 'down') touchAt(x, y);
    },
    [touchAt]
  );

  const progress = useMemo(() => touchedCount / total, [touchedCount, total]);

  return (
    <div className="absolute inset-0">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full touch-none"
        onPointerDown={(e) => handlePointer(e, 'down')}
        onPointerMove={(e) => handlePointer(e, 'move')}
        onPointerLeave={() => {
          pointerRef.current.active = false;
        }}
        aria-label="Langit konstelasi interaktif"
      />

      <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-col items-center gap-2.5 px-6 pt-[4.6rem] text-center sm:pt-24">
        <Kicker>chapter 03 · constellation of love</Kicker>
        <h2 className="font-display text-[clamp(1.35rem,5vw,2.4rem)] tracking-[0.16em] text-white/90 glow-text">
          {CONSTELLATION.title}
        </h2>
        <p className="max-w-sm text-[11.5px] leading-relaxed text-white/45">
          {CONSTELLATION.subtitle}
        </p>
        <div className="mt-0.5 flex w-36 items-center gap-2">
          <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/12">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-rose to-lav"
              animate={{ width: `${Math.max(4, progress * 100)}%` }}
              transition={{ duration: 0.4 }}
            />
          </div>
          <span className="text-[10px] tabular-nums text-white/40">
            {touchedCount}/{total}
          </span>
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center gap-4 px-6 pb-24 text-center">
        <AnimatePresence mode="wait">
          {complete ? (
            <motion.div
              key="done"
              initial={{ opacity: 0, y: 20, filter: 'blur(10px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 1.2 }}
              className="pointer-events-auto flex flex-col items-center gap-4"
            >
              <p className="max-w-[32ch] font-display text-[clamp(1rem,4.2vw,1.6rem)] leading-relaxed gradient-text glow-text">
                {CONSTELLATION.complete}
              </p>
              <button
                type="button"
                onClick={onNext}
                className="btn-glow rounded-full bg-gradient-to-r from-rose/90 to-lav/90 px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#2a0f28]"
              >
                Lanjut ♡
              </button>
            </motion.div>
          ) : (
            <motion.p
              key="hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0.3, 0.7, 0.3] }}
              transition={{ duration: 3.6, repeat: Infinity }}
              className="pointer-events-none text-[10px] uppercase tracking-[0.3em] text-white/45"
            >
              {CONSTELLATION.hint} · {total} bintang
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function hexA(hex: string, alpha: number): string {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}
