'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { PLANET } from '@/lib/texts';
import { Kicker, WordsReveal } from '../ui/TextReveal';
import { Chibi } from '../ui/Chibi';
import { useSettings } from '@/lib/settings';

export function OverlayPlanet({ onNext }: { onNext: () => void }) {
  const [seen, setSeen] = useState<number[]>([]);
  const { play } = useSettings();
  const last = seen.length > 0 ? seen[seen.length - 1] : -1;
  const allSeen = seen.length >= PLANET.messages.length;

  const touch = () => {
    const next = (last + 1) % PLANET.messages.length;
    setSeen((prev) => (prev.includes(next) ? prev : [...prev, next]));
    play('sparkle');
  };

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-between px-5 pb-24 pt-20 text-center sm:pt-24">
      <div className="pointer-events-none flex flex-col items-center gap-2">
        <Kicker>chapter 06 · the planet of sinta</Kicker>
        <WordsReveal
          text={PLANET.welcome}
          className="max-w-md font-display text-[clamp(1.2rem,5vw,2rem)] leading-snug gradient-text glow-text"
          stagger={0.07}
        />
      </div>

      <button
        type="button"
        onClick={touch}
        aria-label="Sentuh planet"
        className="absolute inset-0 z-0 cursor-pointer bg-transparent"
        style={{ WebkitTapHighlightColor: 'transparent' }}
      />

      <div className="pointer-events-none relative z-10 flex w-full flex-1 flex-col items-center justify-end">
        <div className="relative flex w-full max-w-md flex-col items-center">
          <AnimatePresence mode="wait">
            {last >= 0 && (
              <motion.div
                key={`${last}-${seen.length}`}
                initial={{ opacity: 0, y: 14, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.97 }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                className="glass-soft mb-4 rounded-2xl px-5 py-3"
              >
                <p className="text-[clamp(0.85rem,3.4vw,1.05rem)] text-white/90">
                  {PLANET.messages[last]}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          <Chibi pose="planet" className="h-[26vh] w-[46vw] max-w-[240px] sm:h-[30vh]" delay={0.4} />

          <div className="mt-2 flex items-center gap-1.5">
            {PLANET.messages.map((m, i) => (
              <span
                key={m}
                className={`h-1.5 rounded-full transition-all duration-500 ${
                  seen.includes(i) ? 'w-5 bg-blush/90' : 'w-1.5 bg-white/25'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="relative z-10 flex flex-col items-center gap-3">
        <AnimatePresence mode="wait">
          {allSeen ? (
            <motion.button
              key="next"
              type="button"
              onClick={onNext}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="btn-glow pointer-events-auto rounded-full bg-gradient-to-r from-rose/90 to-lav/90 px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#2a0f28]"
            >
              Lanjut ♡
            </motion.button>
          ) : (
            <motion.p
              key="hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0.35, 0.8, 0.35] }}
              transition={{ duration: 3.4, repeat: Infinity }}
              className="pointer-events-none text-[10px] uppercase tracking-[0.34em] text-white/45"
            >
              {PLANET.hint}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
