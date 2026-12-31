'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { PROLOGUE } from '@/lib/texts';
import { WordsReveal } from '../ui/TextReveal';
import { useSettings } from '@/lib/settings';

export function OverlayPrologue({ onNext }: { onNext: () => void }) {
  const [step, setStep] = useState(0);
  const reduce = useReducedMotion();
  const { play } = useSettings();

  useEffect(() => {
    if (reduce) {
      setStep(3);
      return;
    }
    const timers = [
      setTimeout(() => setStep(1), 1600),
      setTimeout(() => setStep(2), 6200),
      setTimeout(() => setStep(3), 11200)
    ];
    return () => timers.forEach(clearTimeout);
  }, [reduce]);

  useEffect(() => {
    if (step === 2 || step === 3) play('chime');
  }, [step, play]);

  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
      <div className="pointer-events-auto w-full max-w-3xl">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="l1"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, filter: 'blur(8px)', transition: { duration: 1.2 } }}
              transition={{ duration: 1.6 }}
            >
              <p className="serif-italic text-[clamp(1.35rem,5.2vw,2.6rem)] leading-snug text-white/85 glow-soft">
                {PROLOGUE.line1}
              </p>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="l2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, filter: 'blur(8px)', transition: { duration: 1.2 } }}
              transition={{ duration: 1.6 }}
            >
              <p className="serif-italic text-[clamp(1.25rem,4.6vw,2.35rem)] leading-relaxed text-white/80 glow-soft">
                {PROLOGUE.line2}
              </p>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="l3"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1.4 }}
              className="flex flex-col items-center"
            >
              <motion.h1
                className="font-display text-[clamp(2.1rem,9vw,4.6rem)] leading-tight gradient-text glow-text"
                initial={{ scale: 0.94, filter: 'blur(14px)' }}
                animate={{ scale: 1, filter: 'blur(0px)' }}
                transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1] }}
              >
                Someone named Sinta.
              </motion.h1>
              <motion.span
                className="mt-2 text-3xl text-blush animate-heartpulse sm:text-4xl"
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.9, duration: 0.9 }}
              >
                {PROLOGUE.heart}
              </motion.span>

              <motion.div
                className="mt-9 flex flex-col items-center gap-3"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.6, duration: 1 }}
              >
                <button
                  type="button"
                  onClick={() => {
                    play('whoosh');
                    onNext();
                  }}
                  className="btn-glow rounded-full bg-gradient-to-r from-rose/90 via-[#e58ad2] to-lav/90 px-7 py-3 text-[12px] font-semibold uppercase tracking-[0.24em] text-[#2a0f28]"
                >
                  {PROLOGUE.cta}
                </button>
                <p className="text-[10px] uppercase tracking-[0.34em] text-white/30">
                  chapter 01 · a universe full of stars
                </p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {step < 3 && !reduce && (
          <motion.button
            type="button"
            onClick={() => setStep(3)}
            className="pointer-events-auto mx-auto mt-14 block text-[10px] uppercase tracking-[0.34em] text-white/25 transition hover:text-white/60"
            animate={{ opacity: [0.35, 0.8, 0.35] }}
            transition={{ duration: 3.4, repeat: Infinity }}
          >
            lewati ♡
          </motion.button>
        )}
      </div>
    </div>
  );
}
