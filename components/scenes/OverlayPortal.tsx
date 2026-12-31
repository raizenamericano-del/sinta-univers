'use client';

import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { PORTAL } from '@/lib/texts';
import { Kicker } from '../ui/TextReveal';
import { useSettings } from '@/lib/settings';

export function OverlayPortal({
  onNext,
  onOpening
}: {
  onNext: () => void;
  onOpening: (open: boolean) => void;
}) {
  const [opening, setOpening] = useState(false);
  const { play } = useSettings();
  const reduce = useReducedMotion();

  const open = () => {
    if (opening) return;
    setOpening(true);
    play('portal');
    onOpening(true);
    setTimeout(() => onNext(), reduce ? 900 : 2100);
  };

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-between px-6 pb-24 pt-24 text-center sm:pt-28">
      <div className="pointer-events-none flex flex-col items-center gap-2">
        <Kicker>chapter 07 · 3d heart portal</Kicker>
        <h2 className="font-display text-[clamp(1.1rem,4.4vw,1.7rem)] tracking-[0.14em] text-white/85 glow-soft">
          {PORTAL.title}
        </h2>
      </div>

      <div className="flex flex-1 items-center justify-center">
        <div className="relative flex flex-col items-center">
          <AnimatePresence mode="wait">
            {!opening ? (
              <motion.button
                key="open"
                type="button"
                onClick={open}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.15 }}
                whileHover={reduce ? undefined : { scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                className="btn-glow flex h-28 w-28 items-center justify-center rounded-full border border-blush/40 bg-[radial-gradient(circle_at_50%_40%,rgba(255,158,208,0.55),rgba(201,167,255,0.18)_60%,transparent)] text-3xl text-white/90 backdrop-blur-sm"
                aria-label="Buka portal"
              >
                <motion.span
                  animate={reduce ? undefined : { scale: [1, 1.12, 1] }}
                  transition={{ duration: 2.4, repeat: Infinity }}
                >
                  ♡
                </motion.span>
              </motion.button>
            ) : (
              <motion.p
                key="opening"
                initial={{ opacity: 0, filter: 'blur(12px)' }}
                animate={{ opacity: 1, filter: 'blur(0px)' }}
                transition={{ duration: 1.2 }}
                className="font-display text-[clamp(1.2rem,5vw,2rem)] tracking-[0.2em] text-white/90 glow-text"
              >
                {PORTAL.opening}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="pointer-events-none flex flex-col items-center gap-2">
        <p className="text-[10px] uppercase tracking-[0.34em] text-white/45">{PORTAL.hint}</p>
        <p className="max-w-sm text-[11.5px] leading-relaxed text-white/35">{PORTAL.sub}</p>
      </div>

      <AnimatePresence>
        {opening && (
          <motion.div
            className="pointer-events-none fixed inset-0 z-40 bg-white"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.75, 0] }}
            transition={{ duration: 1.8, times: [0, 0.45, 1] }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
