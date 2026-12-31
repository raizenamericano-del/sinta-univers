'use client';

import { useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { HEARTBEAT } from '@/lib/texts';
import { Kicker, WordsReveal } from '../ui/TextReveal';
import { useSettings } from '@/lib/settings';

export function OverlayHeartbeat({ onNext }: { onNext: () => void }) {
  const { play } = useSettings();
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce) return;
    const id = setInterval(() => play('heartbeat'), 2600);
    return () => clearInterval(id);
  }, [play, reduce]);

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-between px-6 pb-24 pt-24 text-center sm:pt-28">
      <Kicker>chapter 05 · the heartbeat galaxy</Kicker>

      <div className="flex flex-1 items-center justify-center">
        <div className="max-w-xl">
          <motion.div
            className="mx-auto mb-6 h-10 w-10"
            animate={reduce ? undefined : { scale: [1, 1.14, 1, 1.1, 1] }}
            transition={{ duration: 2.6, repeat: Infinity, times: [0, 0.14, 0.3, 0.42, 1] }}
          >
            <svg viewBox="0 0 24 24" className="h-full w-full text-blush" fill="currentColor">
              <path d="M12 21s-8.5-5.3-8.5-10.4A5 5 0 0 1 12 7a5 5 0 0 1 8.5 3.6C20.5 15.7 12 21 12 21Z" />
            </svg>
          </motion.div>
          <WordsReveal
            text={HEARTBEAT.quote}
            className="font-display text-[clamp(1.15rem,4.9vw,2.05rem)] leading-relaxed text-white/90 glow-text"
            stagger={0.05}
          />
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2.4, duration: 1.6 }}
            className="mt-5 text-[11px] uppercase tracking-[0.34em] text-white/35"
          >
            {HEARTBEAT.sub}
          </motion.p>
        </div>
      </div>

      <button
        type="button"
        onClick={onNext}
        className="btn-glow rounded-full bg-gradient-to-r from-rose/90 to-lav/90 px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#2a0f28]"
      >
        Lanjut ♡
      </button>
    </div>
  );
}
