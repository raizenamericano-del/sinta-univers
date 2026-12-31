'use client';

import { useEffect, useState } from 'react';

export type QualityTier = 'low' | 'high';

export type Quality = {
  tier: QualityTier;
  dpr: [number, number];
  stars: number;
  morphCount: number;
  galaxyCount: number;
  bloom: boolean;
  isMobile: boolean;
  reduced: boolean;
};

const HIGH: Quality = {
  tier: 'high',
  dpr: [1, 1.75],
  stars: 7000,
  morphCount: 15000,
  galaxyCount: 9000,
  bloom: true,
  isMobile: false,
  reduced: false
};

const LOW: Quality = {
  tier: 'low',
  dpr: [1, 1.4],
  stars: 2600,
  morphCount: 6500,
  galaxyCount: 3400,
  bloom: false,
  isMobile: true,
  reduced: false
};

const CALM: Quality = {
  tier: 'low',
  dpr: [1, 1.25],
  stars: 1600,
  morphCount: 4200,
  galaxyCount: 2200,
  bloom: false,
  isMobile: true,
  reduced: true
};

export function detectQuality(): Quality {
  if (typeof window === 'undefined') return HIGH;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return { ...CALM, reduced: true };

  const w = window.innerWidth;
  const mem = (navigator as unknown as { deviceMemory?: number }).deviceMemory ?? 4;
  const cores = navigator.hardwareConcurrency ?? 4;
  const isMobile = w < 860 || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  const lowPower = isMobile || mem <= 4 || cores <= 4 || w < 1100;

  return lowPower ? { ...LOW, isMobile, reduced: false } : { ...HIGH, isMobile, reduced: false };
}

/** Quality profile, dihitung setelah mount supaya aman saat SSR. */
export function useQuality(): Quality {
  const [q, setQ] = useState<Quality>(HIGH);

  useEffect(() => {
    const update = () => setQ(detectQuality());
    update();
    let raf = 0;
    const onResize = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    window.addEventListener('resize', onResize);
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    mq.addEventListener?.('change', update);
    return () => {
      window.removeEventListener('resize', onResize);
      mq.removeEventListener?.('change', update);
      cancelAnimationFrame(raf);
    };
  }, []);

  return q;
}

export function useReducedMotionPref(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener?.('change', handler);
    return () => mq.removeEventListener?.('change', handler);
  }, []);
  return reduced;
}
