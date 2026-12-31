'use client';

import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { BIRTHDAY } from '@/lib/texts';
import { Kicker } from '../ui/TextReveal';
import { Chibi } from '../ui/Chibi';
import { Bunny, HappyStar, Teddy } from '../ui/Companions';
import { useSettings } from '@/lib/settings';

export function OverlayBirthday({
  onNext,
  onCelebrate
}: {
  onNext: () => void;
  onCelebrate: (v: boolean) => void;
}) {
  const [party, setParty] = useState(false);
  const { play } = useSettings();
  const reduce = useReducedMotion();

  const celebrate = () => {
    if (party) return;
    setParty(true);
    onCelebrate(true);
    play('fanfare');
    setTimeout(() => play('sparkle'), 700);
  };

  return (
    <div className="absolute inset-0 flex flex-col items-center px-4 pb-24 pt-[4.4rem] sm:pt-24">
      <div className="pointer-events-none flex flex-col items-center gap-2 text-center">
        <Kicker>chapter 09 · the 20th birthday</Kicker>
        {!party && (
          <p className="text-[10px] uppercase tracking-[0.3em] text-white/35">{BIRTHDAY.title}</p>
        )}
      </div>

      {/* judul besar */}
      <AnimatePresence>
        {party && (
          <motion.div
            initial={{ opacity: 0, y: -18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.5, duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none relative z-30 mt-2 flex flex-col items-center gap-1.5 px-1"
          >
            <motion.h2
              className="max-w-[22ch] text-center font-display text-[clamp(1.05rem,5.2vw,2.5rem)] leading-[1.1] gradient-text glow-text"
              animate={reduce ? undefined : { scale: [1, 1.025, 1] }}
              transition={{ duration: 3.2, repeat: Infinity }}
            >
              {BIRTHDAY.happy}
            </motion.h2>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.5, duration: 1.4 }}
              className="serif-italic text-[clamp(0.8rem,3.4vw,1.15rem)] text-white/70"
            >
              {BIRTHDAY.sub}
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="pointer-events-none relative w-full flex-1">
        {/* chibi keluar dari balik kue */}
        <AnimatePresence>
          {party && (
            <motion.div
              initial={{ opacity: 0, y: 90, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
              className="absolute bottom-0 right-0 z-20 w-[42vw] max-w-[190px] sm:right-8 sm:max-w-[220px]"
            >
              <Chibi pose="cake" float={!reduce} delay={0.2} />
            </motion.div>
          )}
        </AnimatePresence>

        <Teddy className="absolute bottom-2 left-1 h-9 w-9 opacity-70 sm:h-12 sm:w-12" delay={1} />
        <Bunny className="absolute bottom-6 left-12 h-8 w-8 opacity-70 sm:h-11 sm:w-11" delay={1.4} />
        <HappyStar className="absolute bottom-1 left-24 h-7 w-7 opacity-80 sm:h-9 sm:w-9" delay={0.6} />
      </div>

      <div className="pointer-events-auto relative z-30 mt-2 flex flex-col items-center gap-2.5">
        {!party ? (
          <>
            <button
              type="button"
              onClick={celebrate}
              className="btn-glow rounded-full bg-gradient-to-r from-rose via-[#e58ad2] to-lav px-7 py-3 text-[11.5px] font-bold uppercase tracking-[0.22em] text-[#2a0f28]"
            >
              {BIRTHDAY.ready}
            </button>
            <p className="max-w-[24ch] text-center text-[9.5px] uppercase leading-relaxed tracking-[0.22em] text-white/35">
              {BIRTHDAY.hint}
            </p>
          </>
        ) : (
          <motion.button
            type="button"
            onClick={onNext}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 2.2, duration: 1 }}
            className="btn-glow rounded-full border border-blush/40 bg-white/[0.06] px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-white/90 backdrop-blur"
          >
            Satu scene lagi ♡
          </motion.button>
        )}
      </div>
    </div>
  );
}
