'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CHAPTERS, type ChapterId } from '@/lib/chapters';
import { useSettings } from '@/lib/settings';
import { TopBar } from './ui/TopBar';
import { Confetti } from './ui/Confetti';
import { CanvasBoundary } from './ui/CanvasBoundary';
import { OverlayPrologue } from './scenes/OverlayPrologue';
import { OverlayMorph } from './scenes/OverlayMorph';
import { OverlayConstellation } from './scenes/OverlayConstellation';
import { OverlayLetter } from './scenes/OverlayLetter';
import { OverlayHeartbeat } from './scenes/OverlayHeartbeat';
import { OverlayPlanet } from './scenes/OverlayPlanet';
import { OverlayPortal } from './scenes/OverlayPortal';
import { OverlayWishes } from './scenes/OverlayWishes';
import { OverlayBirthday } from './scenes/OverlayBirthday';
import { OverlayFinale } from './scenes/OverlayFinale';

const UniverseCanvas = dynamic(
  () => import('./three/UniverseCanvas').then((m) => m.UniverseCanvas),
  { ssr: false }
);

export function Experience() {
  const [chapter, setChapter] = useState<ChapterId>('prologue');
  const [morphStage, setMorphStage] = useState(0);
  const [morphExplode, setMorphExplode] = useState(0);
  const [morphDone, setMorphDone] = useState(false);
  const [portalOpen, setPortalOpen] = useState(0);
  const [celebrating, setCelebrating] = useState(false);
  const [candlesLit, setCandlesLit] = useState(0);
  const [booted, setBooted] = useState(false);
  const { play, quality } = useSettings();
  const touchStart = useRef<{ x: number; y: number; onCanvas: boolean } | null>(null);

  const index = CHAPTERS.findIndex((c) => c.id === chapter);

  const goTo = useCallback(
    (id: ChapterId) => {
      setChapter(id);
      setPortalOpen((v) => (id === 'portal' ? 0 : v));
      setCelebrating(id === 'birthday' ? celebrating : false);
    },
    [celebrating]
  );

  const goNext = useCallback(() => {
    const next = CHAPTERS[Math.min(CHAPTERS.length - 1, index + 1)];
    if (next.id !== chapter) {
      play('whoosh');
      setChapter(next.id);
    }
  }, [chapter, index, play]);

  const goPrev = useCallback(() => {
    const prev = CHAPTERS[Math.max(0, index - 1)];
    if (prev.id !== chapter) {
      play('click');
      setChapter(prev.id);
    }
  }, [chapter, index, play]);

  const replay = useCallback(() => {
    setMorphStage(0);
    setMorphExplode(0);
    setMorphDone(false);
    setPortalOpen(0);
    setCelebrating(false);
    setCandlesLit(0);
    setChapter('prologue');
  }, []);

  // boot transition (pakai CSS fade supaya tidak bergantung pada animasi exit)
  const [bootFade, setBootFade] = useState(false);
  useEffect(() => {
    const t1 = setTimeout(() => setBootFade(true), 650);
    const t2 = setTimeout(() => setBooted(true), 1450);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  // timeline sinematik untuk chapter morph
  useEffect(() => {
    if (chapter !== 'morph') {
      setMorphStage(0);
      setMorphExplode(0);
      setMorphDone(false);
      return;
    }
    setMorphStage(0);
    setMorphExplode(0);
    setMorphDone(false);
    const s = quality.reduced ? 0.55 : 1;
    const timers: number[] = [];
    const at = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms * s));

    at(6600, () => {
      setMorphExplode(0.62);
      play('whoosh');
    });
    at(7400, () => {
      setMorphStage(1);
      setMorphExplode(0);
      play('sparkle');
    });
    at(12600, () => {
      setMorphStage(2);
      play('chime');
    });
    at(17600, () => {
      setMorphStage(3);
      play('sparkle');
    });
    at(20200, () => setMorphDone(true));

    return () => timers.forEach((t) => clearTimeout(t));
  }, [chapter, play, quality.reduced]);

  // lilin menyala satu per satu
  useEffect(() => {
    if (!celebrating) {
      setCandlesLit(0);
      return;
    }
    let i = 0;
    const id = window.setInterval(() => {
      i += 1;
      setCandlesLit(i);
      if (i % 4 === 0) play('sparkle');
      if (i >= 20) window.clearInterval(id);
    }, 120);
    return () => window.clearInterval(id);
  }, [celebrating, play]);

  // keyboard
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goNext, goPrev]);

  const overlay = useMemo(() => {
    switch (chapter) {
      case 'prologue':
        return <OverlayPrologue onNext={goNext} />;
      case 'morph':
        return <OverlayMorph stage={morphStage} onNext={goNext} done={morphDone} />;
      case 'constellation':
        return <OverlayConstellation onNext={goNext} />;
      case 'letter':
        return <OverlayLetter onNext={goNext} />;
      case 'heartbeat':
        return <OverlayHeartbeat onNext={goNext} />;
      case 'planet':
        return <OverlayPlanet onNext={goNext} />;
      case 'portal':
        return (
          <OverlayPortal
            onNext={goNext}
            onOpening={(open) => setPortalOpen(open ? 1 : 0)}
          />
        );
      case 'wishes':
        return <OverlayWishes onNext={goNext} />;
      case 'birthday':
        return <OverlayBirthday onNext={goNext} onCelebrate={setCelebrating} />;
      case 'finale':
        return <OverlayFinale onReplay={replay} />;
      default:
        return null;
    }
  }, [chapter, goNext, morphDone, morphStage, replay]);

  return (
    <main
      className="relative h-[100svh] w-full overflow-hidden bg-[#06030d]"
      onPointerDown={(e) => {
        const onCanvas = e.target instanceof HTMLCanvasElement;
        touchStart.current = { x: e.clientX, y: e.clientY, onCanvas };
      }}
      onPointerUp={(e) => {
        const start = touchStart.current;
        touchStart.current = null;
        if (!start || start.onCanvas) return;
        const dx = e.clientX - start.x;
        const dy = e.clientY - start.y;
        if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.8) {
          if (dx < 0) goNext();
          else goPrev();
        }
      }}
    >
      <div className="absolute inset-0">
        <CanvasBoundary>
          <UniverseCanvas
            chapter={chapter}
            morphStage={morphStage}
            morphExplode={morphExplode}
            portalOpen={portalOpen}
            candlesLit={candlesLit}
          />
        </CanvasBoundary>
      </div>

      {/* vignette halus supaya langit terasa lebih dalam */}
      <div
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background:
            'radial-gradient(ellipse at 50% 42%, transparent 30%, rgba(4,2,10,0.55) 100%)'
        }}
      />

      <TopBar chapter={chapter} onSelect={goTo} />

      <AnimatePresence mode="wait">
        <motion.section
          key={chapter}
          className="absolute inset-0 z-20"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        >
          {overlay}
        </motion.section>
      </AnimatePresence>

      {/* navigasi bawah */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex items-end justify-between px-3 pb-3 sm:px-6 sm:pb-5">
        <button
          type="button"
          onClick={goPrev}
          disabled={index === 0}
          className="glass-soft pointer-events-auto flex h-9 items-center gap-1.5 rounded-full px-3 text-[10px] uppercase tracking-[0.18em] text-white/60 transition disabled:opacity-25"
          aria-label="Chapter sebelumnya"
        >
          ← <span className="hidden sm:inline">{CHAPTERS[Math.max(0, index - 1)]?.nav}</span>
        </button>

        <p className="pointer-events-none mb-1 text-center text-[9px] uppercase tracking-[0.3em] text-white/20">
          geser untuk lanjut ♡
        </p>

        <button
          type="button"
          onClick={goNext}
          disabled={index === CHAPTERS.length - 1}
          className="glass-soft pointer-events-auto flex h-9 items-center gap-1.5 rounded-full px-3 text-[10px] uppercase tracking-[0.18em] text-white/60 transition disabled:opacity-25"
          aria-label="Chapter berikutnya"
        >
          <span className="hidden sm:inline">{CHAPTERS[Math.min(CHAPTERS.length - 1, index + 1)]?.nav}</span> →
        </button>
      </div>

      <Confetti active={chapter === 'birthday' && celebrating} intensity={quality.reduced ? 0.6 : 1} />

      {!booted && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-[#06030d]"
          style={{
            opacity: bootFade ? 0 : 1,
            transition: 'opacity 780ms ease',
            pointerEvents: bootFade ? 'none' : 'auto'
          }}
          aria-hidden={bootFade}
        >
          <div className="animate-heartpulse text-3xl text-blush">♡</div>
          <p className="text-[10px] uppercase tracking-[0.4em] text-white/35">
            menyiapkan universe
          </p>
        </div>
      )}
    </main>
  );
}
