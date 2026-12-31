'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CHAPTERS, type ChapterId } from '@/lib/chapters';
import { useSettings } from '@/lib/settings';

export function TopBar({
  chapter,
  onSelect
}: {
  chapter: ChapterId;
  onSelect: (id: ChapterId) => void;
}) {
  const { muted, volume, musicStarted, toggleMute, setVolume, calm, toggleCalm } = useSettings();
  const [open, setOpen] = useState(false);
  const index = CHAPTERS.findIndex((c) => c.id === chapter);

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-40">
      {/* progres tipis */}
      <div className="h-[2px] w-full bg-white/[0.06]">
        <motion.div
          className="h-full bg-gradient-to-r from-rose via-blush to-lav"
          animate={{ width: `${((index + 1) / CHAPTERS.length) * 100}%` }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>

      <div className="flex items-start justify-between gap-2 px-3 pt-3 sm:px-6 sm:pt-4">
        <div className="glass-soft pointer-events-auto flex items-center gap-2 rounded-full py-1.5 pl-3 pr-4">
          <span className="text-blush">♡</span>
          <span className="text-[10px] uppercase tracking-[0.22em] text-white/70">
            {CHAPTERS[index]?.nav ?? 'sinta'}
          </span>
          <span className="text-[9px] text-white/30">
            {String(index + 1).padStart(2, '0')}/{CHAPTERS.length}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? 'Nyalakan suara' : 'Matikan suara'}
            className="glass-soft pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full text-[13px] text-white/80 transition hover:text-white"
          >
            {muted ? '🔇' : musicStarted ? '🎵' : '🔈'}
          </button>

          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-label="Pengaturan"
            className="glass-soft pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full text-[13px] text-white/80 transition hover:text-white"
          >
            ⚙
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28 }}
            className="pointer-events-auto absolute right-3 top-[4.4rem] w-60 rounded-2xl p-4 glass sm:right-6"
          >
            <label className="flex items-center justify-between text-[10px] uppercase tracking-[0.22em] text-white/50">
              volume
              <span className="tabular-nums text-white/70">{Math.round(volume * 100)}</span>
            </label>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(volume * 100)}
              onChange={(e) => setVolume(Number(e.target.value) / 100)}
              className="mt-2 h-1 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-blush [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-blush"
              aria-label="Volume musik"
            />

            <button
              type="button"
              onClick={toggleCalm}
              className="mt-4 flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-[11px] text-white/75"
            >
              Mode tenang
              <span
                className={`relative h-4 w-8 rounded-full transition ${
                  calm ? 'bg-blush/80' : 'bg-white/20'
                }`}
              >
                <span
                  className={`absolute top-0.5 h-3 w-3 rounded-full bg-white transition-all ${
                    calm ? 'left-[1.125rem]' : 'left-0.5'
                  }`}
                />
              </span>
            </button>

            <p className="mt-3 text-[9.5px] leading-relaxed text-white/30">
              Mode tenang mematikan animasi dekoratif dan menurunkan jumlah partikel.
            </p>

            <div className="mt-4 border-t border-white/10 pt-3">
              <p className="text-[9px] uppercase tracking-[0.24em] text-white/35">lompat ke chapter</p>
              <div className="mt-2 grid grid-cols-2 gap-1.5">
                {CHAPTERS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      onSelect(c.id);
                      setOpen(false);
                    }}
                    className={`rounded-lg px-2 py-1.5 text-left text-[10px] transition ${
                      c.id === chapter
                        ? 'bg-blush/20 text-white'
                        : 'bg-white/[0.04] text-white/55 hover:bg-white/[0.09]'
                    }`}
                  >
                    {c.nav}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
