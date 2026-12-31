'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { FINAL } from '@/lib/texts';
import { Kicker } from '../ui/TextReveal';
import { Chibi } from '../ui/Chibi';
import { useSettings } from '@/lib/settings';

export function OverlayFinale({ onReplay }: { onReplay: () => void }) {
  const reduce = useReducedMotion();
  const { play } = useSettings();

  return (
    <div className="absolute inset-0 flex flex-col items-center px-5 pb-24 pt-[4.4rem] sm:pt-24">
      <Kicker>epilogue · billions of stars, one special person</Kicker>

      <div className="relative flex w-full flex-1 flex-col items-center justify-center text-center">
        {/* scrim lembut supaya tulisan tetap terbaca di atas partikel hati */}
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[330px] w-[86vw] max-w-[360px] -translate-x-1/2 -translate-y-1/2 rounded-[50%] bg-[radial-gradient(ellipse_at_center,rgba(9,5,22,0.82)_0%,rgba(9,5,22,0.55)_45%,rgba(9,5,22,0)_75%)]" />

        <motion.p
          initial={{ opacity: 0, letterSpacing: '0.5em', filter: 'blur(14px)' }}
          animate={{ opacity: 1, letterSpacing: '0.14em', filter: 'blur(0px)' }}
          transition={{ duration: 2.6, ease: [0.22, 1, 0.36, 1] }}
          className="relative max-w-[14ch] font-display text-[clamp(1.15rem,4.9vw,2.6rem)] leading-[1.2] gradient-text glow-text"
        >
          {FINAL.heartText}
        </motion.p>

        <div className="relative mt-5 space-y-2">
          {FINAL.lines.map((line, i) => (
            <motion.p
              key={line}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 2.2 + i * 1.1, duration: 1.3 }}
              className={
                i === 0
                  ? 'font-display text-[clamp(0.95rem,3.9vw,1.45rem)] text-white/95 glow-soft'
                  : 'serif-italic text-[clamp(0.82rem,3.3vw,1.05rem)] text-white/80'
              }
            >
              {line}
            </motion.p>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 5.2, duration: 1.6 }}
          className="pointer-events-none absolute bottom-0 right-0 w-[34vw] max-w-[150px] opacity-95 sm:right-6"
        >
          <Chibi pose="rocket" float={!reduce} delay={0.2} />
        </motion.div>
      </div>

      <div className="relative z-10 flex flex-col items-center gap-2.5">
        <motion.button
          type="button"
          onClick={() => {
            play('portal');
            onReplay();
          }}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 6, duration: 1.2 }}
          className="btn-glow rounded-full border border-blush/40 bg-white/[0.07] px-6 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.24em] text-white/90 backdrop-blur"
        >
          {FINAL.replay}
        </motion.button>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 6.8, duration: 1.4 }}
          className="max-w-[28ch] text-center text-[9px] uppercase leading-relaxed tracking-[0.28em] text-white/40"
        >
          {FINAL.made}
        </motion.p>
      </div>
    </div>
  );
}
