'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { MORPH } from '@/lib/texts';

const STAGE_LABEL = ['heart', 'name', 'date', 'wish'];

export function OverlayMorph({
  stage,
  onNext,
  done
}: {
  stage: number;
  onNext: () => void;
  done: boolean;
}) {
  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-between px-5 py-20 sm:py-24">
      {/* caption di tengah hati (stage 0) / di bawah teks (stage 1+) */}
      <div className="relative flex w-full flex-1 items-center justify-center">
        <AnimatePresence mode="wait">
          {stage === 0 && (
            <motion.p
              key="s0"
              initial={{ opacity: 0, letterSpacing: '0.7em' }}
              animate={{ opacity: 0.95, letterSpacing: '0.32em' }}
              exit={{ opacity: 0, filter: 'blur(10px)' }}
              transition={{ duration: 2, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-[16ch] text-center text-[10px] font-medium uppercase leading-relaxed text-white/90 glow-soft sm:max-w-none sm:text-sm"
            >
              {MORPH.heartCaption}
            </motion.p>
          )}
          {stage === 1 && (
            <motion.p
              key="s1"
              initial={{ opacity: 0, y: 14, filter: 'blur(8px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.2, delay: 0.5 }}
              className="serif-italic absolute bottom-0 left-0 right-0 mx-auto max-w-md text-center text-[clamp(0.85rem,3.3vw,1.15rem)] text-white/65"
            >
              di tengah miliaran bintang, namamu selalu paling terang.
            </motion.p>
          )}
          {stage === 2 && (
            <motion.p
              key="s2"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.2, delay: 0.6 }}
              className="serif-italic absolute bottom-0 left-0 right-0 mx-auto max-w-md text-center text-[clamp(0.85rem,3.3vw,1.15rem)] text-white/65"
            >
              sejak hari itu, semesta punya alasan untuk lebih terang.
            </motion.p>
          )}
          {stage >= 3 && (
            <motion.div
              key="s3"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1.4, delay: 0.4 }}
              className="absolute bottom-0 left-0 right-0 flex flex-col items-center gap-2"
            >
              <p className="text-[10px] uppercase tracking-[0.4em] text-blush/80">
                twenty years of you
              </p>
              <p className="serif-italic text-center text-[clamp(0.9rem,3.4vw,1.2rem)] text-white/60">
                {MORPH.outro}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* rail progress morph */}
      <div className="pointer-events-auto flex w-full max-w-md flex-col items-center gap-5">
        <div className="flex items-center gap-2.5">
          {STAGE_LABEL.map((label, i) => (
            <div key={label} className="flex items-center gap-2.5">
              <motion.span
                className="h-1.5 rounded-full"
                animate={{
                  width: i === stage ? 26 : 8,
                  backgroundColor:
                    i < stage
                      ? 'rgba(255,158,208,0.55)'
                      : i === stage
                        ? 'rgba(255,214,240,0.95)'
                        : 'rgba(255,255,255,0.18)'
                }}
                transition={{ duration: 0.5 }}
              />
            </div>
          ))}
        </div>

        <AnimatePresence>
          {done && (
            <motion.button
              type="button"
              onClick={onNext}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9 }}
              className="btn-glow rounded-full bg-gradient-to-r from-rose/90 via-[#e58ad2] to-lav/90 px-7 py-3 text-[11.5px] font-semibold uppercase tracking-[0.22em] text-[#2a0f28]"
            >
              Lanjutkan ♡
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
