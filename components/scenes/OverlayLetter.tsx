'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { EXTRA_MESSAGES, LETTER_A } from '@/lib/texts';
import { Kicker, LetterByLetter, StarsRevealText } from '../ui/TextReveal';
import { useSettings } from '@/lib/settings';

const BEAT_MS = 8200;

const EASE = [0.22, 1, 0.36, 1] as const;

export function OverlayLetter({ onNext }: { onNext: () => void }) {
  const [beat, setBeat] = useState(0);
  const reduce = useReducedMotion();
  const { play } = useSettings();

  useEffect(() => {
    if (reduce) return;
    const t = setTimeout(() => setBeat((b) => Math.min(4, b + 1)), BEAT_MS);
    return () => clearTimeout(t);
  }, [beat, reduce]);

  useEffect(() => {
    if (beat > 0) play('chime');
  }, [beat, play]);

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-between px-6 pb-24 pt-24 sm:pt-28">
      <Kicker>chapter 04 · a letter written in light</Kicker>

      <div className="relative flex w-full flex-1 items-center justify-center">
        <AnimatePresence mode="wait">
          {/* A — floating letters */}
          {beat === 0 && (
            <motion.div
              key="beat-a"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, filter: 'blur(10px)', transition: { duration: 0.9 } }}
              className="glass max-w-lg rounded-[1.75rem] px-6 py-7 sm:px-9 sm:py-9"
            >
              <LetterByLetter
                text={LETTER_A.title}
                className="font-display text-[clamp(1.5rem,6vw,2.3rem)] text-white/95 glow-soft"
                stagger={0.075}
              />
              <div className="mt-4 space-y-3">
                {LETTER_A.body.map((line, i) => (
                  <LetterByLetter
                    key={i}
                    text={line}
                    className="serif-italic text-[clamp(0.92rem,3.7vw,1.15rem)] leading-relaxed text-white/70"
                    delay={1.1 + i * 2.4}
                    stagger={0.026}
                    glow={false}
                  />
                ))}
              </div>
              {!reduce && (
                <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[1.75rem]">
                  {Array.from({ length: 14 }).map((_, i) => (
                    <motion.span
                      key={i}
                      className="absolute h-1 w-1 rounded-full bg-blush/80"
                      style={{ left: `${6 + i * 6.6}%`, bottom: 0 }}
                      animate={{ y: [0, -140 - (i % 5) * 24], opacity: [0, 0.9, 0] }}
                      transition={{
                        duration: 6 + (i % 4),
                        delay: i * 0.5,
                        repeat: Infinity,
                        ease: 'easeOut'
                      }}
                    />
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* B — stars reveal */}
          {beat === 1 && (
            <motion.div
              key="beat-b"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, filter: 'blur(10px)', transition: { duration: 0.9 } }}
              className="max-w-2xl text-center"
            >
              <StarsRevealText
                text={EXTRA_MESSAGES.b}
                className="font-display text-[clamp(1.3rem,5.4vw,2.4rem)] leading-snug text-white/90 glow-text"
                delay={0.2}
              />
            </motion.div>
          )}

          {/* C — floating hearts */}
          {beat === 2 && (
            <motion.div
              key="beat-c"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, filter: 'blur(10px)', transition: { duration: 0.9 } }}
              className="relative max-w-xl text-center"
            >
              <div className="pointer-events-none absolute inset-0 -z-10">
                {Array.from({ length: 16 }).map((_, i) => (
                  <motion.span
                    key={i}
                    className="absolute text-blush"
                    style={{
                      left: `${(i * 17) % 96}%`,
                      fontSize: `${10 + (i % 5) * 5}px`
                    }}
                    initial={{ y: 180, opacity: 0 }}
                    animate={{ y: -160, opacity: [0, 0.9, 0] }}
                    transition={{
                      duration: 7 + (i % 4),
                      delay: i * 0.42,
                      repeat: Infinity,
                      ease: 'easeOut'
                    }}
                  >
                    ♡
                  </motion.span>
                ))}
              </div>
              <motion.p
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 1.6, ease: EASE }}
                className="font-display text-[clamp(1.25rem,5.2vw,2.3rem)] leading-snug gradient-text glow-text"
              >
                {EXTRA_MESSAGES.c}
              </motion.p>
            </motion.div>
          )}

          {/* D — shooting star */}
          {beat === 3 && (
            <motion.div
              key="beat-d"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, filter: 'blur(10px)', transition: { duration: 0.9 } }}
              className="relative flex h-full w-full items-center justify-center"
            >
              {!reduce && (
                <motion.div
                  className="pointer-events-none absolute h-[2px] w-40 rounded-full bg-gradient-to-r from-transparent via-white to-transparent"
                  style={{ boxShadow: '0 0 18px 3px rgba(255,200,235,0.9)' }}
                  initial={{ x: '-45vw', y: '-18vh', rotate: 18, opacity: 0 }}
                  animate={{ x: '45vw', y: '18vh', opacity: [0, 1, 0] }}
                  transition={{ duration: 2.4, ease: 'easeOut' }}
                />
              )}
              <motion.p
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.5, duration: 1.4, ease: EASE }}
                className="serif-italic max-w-xl text-center text-[clamp(1.2rem,5vw,2.1rem)] leading-relaxed text-white/90 glow-soft"
              >
                {EXTRA_MESSAGES.d}
              </motion.p>
            </motion.div>
          )}

          {/* E — moonlight */}
          {beat === 4 && (
            <motion.div
              key="beat-e"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.9 } }}
              className="relative flex flex-col items-center gap-7 text-center"
            >
              <motion.div
                className="pointer-events-none absolute -top-24 h-56 w-56 rounded-full"
                style={{
                  background:
                    'radial-gradient(circle at 40% 35%, #fffdf4 0%, #ffeccd 38%, rgba(255,214,168,0.35) 62%, transparent 74%)',
                  filter: 'blur(2px)'
                }}
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1 + (reduce ? 0 : 0.05), opacity: 1 }}
                transition={{ duration: 2.4, ease: EASE }}
              />
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.1, duration: 1.5, ease: EASE }}
                className="relative max-w-xl font-display text-[clamp(1.2rem,5vw,2.15rem)] leading-relaxed text-white/92 glow-text"
              >
                {EXTRA_MESSAGES.e}
              </motion.p>
              <motion.button
                type="button"
                onClick={onNext}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 2.1, duration: 1 }}
                className="btn-glow rounded-full bg-gradient-to-r from-rose/90 to-lav/90 px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#2a0f28]"
              >
                Lanjut ♡
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex items-center gap-2">
        {[0, 1, 2, 3, 4].map((i) => (
          <button
            key={i}
            type="button"
            aria-label={`Bagian ${i + 1}`}
            onClick={() => setBeat(i)}
            className="p-1.5"
          >
            <span
              className={`block h-1.5 rounded-full transition-all duration-500 ${
                i === beat ? 'w-6 bg-blush' : 'w-1.5 bg-white/25'
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
