'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { WISHES } from '@/lib/texts';
import { Kicker } from '../ui/TextReveal';
import { useSettings } from '@/lib/settings';

type Meteor = { x: number; y: number; vx: number; vy: number; len: number; life: number };
type Petal = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  size: number;
  rot: number;
  type: 'heart' | 'star';
};

export function OverlayWishes({ onNext }: { onNext: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const meteors = useRef<Meteor[]>([]);
  const petals = useRef<Petal[]>([]);
  const phase = useRef<'idle' | 'wishing' | 'granted'>('idle');
  const wishAt = useRef(0);
  const nextSpawn = useRef(0);
  const messageIdx = useRef(0);
  const [message, setMessage] = useState<string | null>(null);
  const [stage, setStage] = useState<'idle' | 'wishing' | 'granted'>('idle');
  const { play } = useSettings();

  const spawnMeteor = useCallback(() => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const fromLeft = Math.random() > 0.35;
    const startX = fromLeft ? w * (0.05 + Math.random() * 0.5) : w * (0.5 + Math.random() * 0.5);
    const speed = 9 + Math.random() * 8;
    meteors.current.push({
      x: startX,
      y: -40 - Math.random() * h * 0.25,
      vx: (fromLeft ? 1 : -1) * speed,
      vy: speed * (1.6 + Math.random() * 0.7),
      len: 90 + Math.random() * 110,
      life: 1
    });
    const msg = WISHES.messages[messageIdx.current % WISHES.messages.length];
    messageIdx.current += 1;
    setMessage(msg);
    play('whoosh');
  }, [play]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let dpr = 1;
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
    nextSpawn.current = performance.now() + 1800;

    const drawHeart = (x: number, y: number, s: number, color: string, alpha: number) => {
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x, y + s * 0.3);
      ctx.bezierCurveTo(x, y + s * 0.05, x - s * 0.5, y - s * 0.2, x - s * 0.5, y + s * 0.25);
      ctx.bezierCurveTo(x - s * 0.5, y + s * 0.6, x, y + s * 0.85, x, y + s * 1.05);
      ctx.bezierCurveTo(x, y + s * 0.85, x + s * 0.5, y + s * 0.6, x + s * 0.5, y + s * 0.25);
      ctx.bezierCurveTo(x + s * 0.5, y - s * 0.2, x, y + s * 0.05, x, y + s * 0.3);
      ctx.fill();
      ctx.globalAlpha = 1;
    };

    const burst = (cx: number, cy: number) => {
      for (let i = 0; i < 90; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 1.5 + Math.random() * 6.5;
        petals.current.push({
          x: cx,
          y: cy,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          life: 1,
          size: 3 + Math.random() * 8,
          rot: Math.random() * Math.PI,
          type: Math.random() > 0.45 ? 'heart' : 'star'
        });
      }
    };

    const loop = (now: number) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      if (phase.current === 'idle' && now > nextSpawn.current) {
        spawnMeteor();
        nextSpawn.current = now + 2600 + Math.random() * 3000;
      }

      // meteor
      for (let i = meteors.current.length - 1; i >= 0; i--) {
        const m = meteors.current[i];
        m.x += m.vx;
        m.y += m.vy;
        if (m.y > h + 160 || m.x < -200 || m.x > w + 200) {
          meteors.current.splice(i, 1);
          continue;
        }
        const tx = m.x - m.vx * (m.len / 12);
        const ty = m.y - m.vy * (m.len / 12);
        const grad = ctx.createLinearGradient(m.x, m.y, tx, ty);
        grad.addColorStop(0, 'rgba(255,255,255,0.95)');
        grad.addColorStop(0.35, 'rgba(255,196,232,0.55)');
        grad.addColorStop(1, 'rgba(255,196,232,0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(tx, ty);
        ctx.stroke();
        const head = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, 12);
        head.addColorStop(0, 'rgba(255,255,255,1)');
        head.addColorStop(1, 'rgba(255,200,235,0)');
        ctx.fillStyle = head;
        ctx.beginPath();
        ctx.arc(m.x, m.y, 12, 0, Math.PI * 2);
        ctx.fill();
      }

      // wish sequence
      if (phase.current === 'wishing') {
        const elapsed = now - wishAt.current;
        const t = Math.min(1, elapsed / 1100);
        const cx = w / 2;
        const cy = h * 0.44;
        const r = 8 + t * 34 + Math.sin(now / 200) * 3;
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(8, r * 5));
        g.addColorStop(0, 'rgba(255,255,255,1)');
        g.addColorStop(0.22, 'rgba(255,226,244,0.9)');
        g.addColorStop(0.55, 'rgba(255,158,208,0.35)');
        g.addColorStop(1, 'rgba(201,167,255,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, r * 5, 0, Math.PI * 2);
        ctx.fill();

        // bintang jatuh ke tengah
        if (t > 0.15) {
          const starY = cy - (1 - t) * h * 0.4;
          const sg = ctx.createLinearGradient(cx, starY, cx, cy);
          sg.addColorStop(0, 'rgba(255,255,255,0)');
          sg.addColorStop(1, 'rgba(255,255,255,0.9)');
          ctx.strokeStyle = sg;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(cx, starY);
          ctx.lineTo(cx, cy);
          ctx.stroke();
        }

        if (t >= 1) {
          phase.current = 'granted';
          setStage('granted');
          burst(cx, cy);
          play('wish');
        }
      }

      // petals / hearts
      for (let i = petals.current.length - 1; i >= 0; i--) {
        const p = petals.current[i];
        p.vy += 0.05;
        p.vx *= 0.985;
        p.vy *= 0.985;
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.008;
        if (p.life <= 0) {
          petals.current.splice(i, 1);
          continue;
        }
        if (p.type === 'heart') {
          drawHeart(p.x, p.y, p.size, '#ff9ed0', p.life);
        } else {
          ctx.globalAlpha = p.life;
          ctx.fillStyle = '#fff3c4';
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.32, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
        }
      }

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [play, spawnMeteor]);

  const makeWish = () => {
    if (phase.current !== 'idle') return;
    phase.current = 'wishing';
    wishAt.current = performance.now();
    setStage('wishing');
    setMessage(null);
    play('chime');
  };

  return (
    <div className="absolute inset-0">
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden />

      <div className="pointer-events-none relative z-10 flex h-full flex-col items-center justify-between px-6 pb-24 pt-20 text-center sm:pt-28">
        <div className="flex flex-col items-center gap-2">
          <Kicker>chapter 08 · make a wish</Kicker>
          <h2 className="font-display text-[clamp(1.4rem,5.4vw,2.3rem)] tracking-[0.18em] text-white/90 glow-text">
            {WISHES.title}
          </h2>
          <p className="max-w-sm text-[12px] leading-relaxed text-white/45">{WISHES.subtitle}</p>
        </div>

        <div className="flex min-h-[7rem] items-center justify-center">
          <AnimatePresence mode="wait">
            {stage === 'granted' ? (
              <motion.p
                key="granted"
                initial={{ opacity: 0, scale: 0.94, filter: 'blur(12px)' }}
                animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                transition={{ duration: 1.4 }}
                className="max-w-lg font-display text-[clamp(1.15rem,5vw,2rem)] leading-relaxed gradient-text glow-text"
              >
                {WISHES.after}
              </motion.p>
            ) : message ? (
              <motion.p
                key={message}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.9 }}
                className="max-w-md serif-italic text-[clamp(0.95rem,3.9vw,1.3rem)] leading-relaxed text-white/80"
              >
                {message}
              </motion.p>
            ) : (
              <motion.p
                key="wait"
                initial={{ opacity: 0 }}
                animate={{ opacity: [0.25, 0.6, 0.25] }}
                transition={{ duration: 4, repeat: Infinity }}
                className="text-[10px] uppercase tracking-[0.34em] text-white/40"
              >
                tunggu bintang jatuh ♡
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        <div className="pointer-events-auto flex flex-col items-center gap-3">
          {stage === 'granted' ? (
            <motion.button
              type="button"
              onClick={onNext}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 0.9 }}
              className="btn-glow rounded-full bg-gradient-to-r from-rose/90 to-lav/90 px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#2a0f28]"
            >
              Lanjut ♡
            </motion.button>
          ) : (
            <button
              type="button"
              onClick={makeWish}
              disabled={stage === 'wishing'}
              className="btn-glow rounded-full border border-blush/40 bg-white/[0.06] px-7 py-3 text-[11.5px] font-semibold uppercase tracking-[0.24em] text-white/90 backdrop-blur"
            >
              {stage === 'wishing' ? 'MENYUSUN DOA...' : WISHES.button}
            </button>
          )}
        </div>
      </div>

      <AnimatePresence>
        {stage !== 'idle' && (
          <motion.div
            className="pointer-events-none fixed inset-0 -z-10 bg-[#04020a]"
            initial={{ opacity: 0 }}
            animate={{ opacity: stage === 'granted' ? 0.62 : 0.45 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2 }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
