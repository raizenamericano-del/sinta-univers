'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Chibi } from './ui/Chibi';
import { Bunny, HappyStar, PlanetFace, Teddy } from './ui/Companions';
import { PIN_SCREEN } from '@/lib/texts';
import { useSettings } from '@/lib/settings';

const LENGTH = 6;
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'enter'];

export function PinGate({ onUnlocked }: { onUnlocked: () => void }) {
  const [digits, setDigits] = useState('');
  const [status, setStatus] = useState<'idle' | 'checking' | 'error' | 'success'>('idle');
  const [message, setMessage] = useState('');
  const [attempts, setAttempts] = useState(0);
  const reduce = useReducedMotion();
  const { play, startMusic, quality } = useSettings();
  const busy = status === 'checking' || status === 'success';
  const submitted = useRef(false);

  const submit = useCallback(
    async (pin: string) => {
      if (submitted.current) return;
      submitted.current = true;
      setStatus('checking');
      setMessage('');
      try {
        const res = await fetch('/api/auth', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ pin })
        });
        const data = (await res.json()) as { ok?: boolean; message?: string };
        if (res.ok && data.ok) {
          setStatus('success');
          play('unlock');
          startMusic();
          setTimeout(() => onUnlocked(), reduce ? 300 : 1650);
        } else {
          setStatus('error');
          setMessage(data.message ?? PIN_SCREEN.error);
          setAttempts((a) => a + 1);
          play('error');
          setTimeout(() => {
            setDigits('');
            setStatus('idle');
          }, 900);
          submitted.current = false;
        }
      } catch {
        setStatus('error');
        setMessage('Koneksi ke portal terputus. Coba lagi ya ♡');
        play('error');
        submitted.current = false;
        setTimeout(() => {
          setDigits('');
          setStatus('idle');
        }, 1000);
      }
    },
    [onUnlocked, play, reduce, startMusic]
  );

  const press = useCallback(
    (key: string) => {
      if (busy) return;
      if (status === 'error') {
        setStatus('idle');
        setDigits('');
      }
      if (key === 'del') {
        play('click');
        setDigits((d) => d.slice(0, -1));
        return;
      }
      if (key === 'enter') {
        if (digits.length === LENGTH) void submit(digits);
        return;
      }
      play('sparkle');
      setDigits((d) => {
        const next = (d + key).slice(0, LENGTH);
        return next;
      });
    },
    [busy, digits, play, status, submit]
  );

  // auto submit ketika 6 digit terisi
  useEffect(() => {
    if (digits.length === LENGTH && status === 'idle') {
      const t = setTimeout(() => void submit(digits), 260);
      return () => clearTimeout(t);
    }
  }, [digits, status, submit]);

  // dukungan keyboard
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/^[0-9]$/.test(e.key)) press(e.key);
      else if (e.key === 'Backspace') press('del');
      else if (e.key === 'Enter') press('enter');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [press]);

  const dots = useMemo(() => Array.from({ length: LENGTH }), []);
  const error = status === 'error';

  return (
    <main className="relative flex min-h-[100svh] w-full items-center justify-center overflow-hidden bg-[#07030f] px-4 py-8">
      {/* latar: gradasi + bintang CSS + nebula blur */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_20%,#26124d_0%,#0d0620_45%,#06030d_100%)]" />
        <div className="css-stars absolute inset-0 opacity-70" />
        <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-blush/20 blur-[90px]" />
        <div className="absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-lav/20 blur-[100px]" />
        {!reduce &&
          Array.from({ length: 16 }).map((_, i) => (
            <span
              key={i}
              className="absolute h-1 w-1 rounded-full bg-white"
              style={{
                top: `${(i * 37) % 92 + 4}%`,
                left: `${(i * 53) % 94 + 3}%`,
                animation: `twinkle ${3 + (i % 5)}s ease-in-out ${i * 0.3}s infinite`
              }}
            />
          ))}
      </div>

      {/* karakter penjaga portal */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between px-2 sm:px-10">
        <Teddy className="h-12 w-12 opacity-80 sm:h-20 sm:w-20" />
        <Bunny className="h-12 w-12 opacity-80 sm:h-20 sm:w-20" />
      </div>
      <PlanetFace className="pointer-events-none absolute right-4 top-16 h-10 w-10 opacity-70 sm:right-16 sm:top-24 sm:h-16 sm:w-16" />
      <HappyStar className="pointer-events-none absolute left-4 top-20 h-9 w-9 opacity-70 sm:left-20 sm:top-28 sm:h-14 sm:w-14" />

      <motion.div
        className="relative z-10 w-full max-w-[26rem]"
        initial={{ opacity: 0, y: 28, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="relative">
          <Chibi
            pose="wave"
            priority
            className="absolute -top-[5.6rem] left-1 h-[5.4rem] w-20 sm:-top-[7rem] sm:h-28 sm:w-24"
            float={!reduce}
          />

          <div
            className={`glass relative overflow-hidden rounded-[2rem] px-5 pb-6 pt-8 sm:px-7 ${
              error && !reduce ? 'animate-shake' : ''
            }`}
          >
            <div className="pointer-events-none absolute inset-x-6 top-0 h-px shimmer-line" />
            <div className="pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full bg-blush/20 blur-3xl" />

            <p className="text-center text-[10px] uppercase tracking-widest-xl text-blush/80">
              ✧ private universe ✧
            </p>
            <h1 className="mt-3 text-center font-display text-3xl tracking-wide text-white glow-text sm:text-4xl">
              {PIN_SCREEN.title}
            </h1>
            <p className="mx-auto mt-2 max-w-[19rem] text-center text-[12.5px] leading-relaxed text-white/60">
              {PIN_SCREEN.subtitle}
            </p>

            {/* indikator PIN */}
            <div className="mt-6 flex items-center justify-center gap-2.5 sm:gap-3">
              {dots.map((_, i) => {
                const filled = i < digits.length;
                return (
                  <motion.div
                    key={i}
                    className="relative flex h-10 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 sm:h-11 sm:w-10"
                    animate={
                      filled
                        ? { borderColor: 'rgba(255,158,208,0.75)', boxShadow: '0 0 22px rgba(255,126,194,0.45)' }
                        : { borderColor: 'rgba(255,255,255,0.12)', boxShadow: 'none' }
                    }
                    transition={{ duration: 0.3 }}
                  >
                    <AnimatePresence>
                      {filled && (
                        <motion.span
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0, opacity: 0 }}
                          className="h-2.5 w-2.5 rounded-full bg-blush shadow-[0_0_12px_3px_rgba(255,158,208,0.7)]"
                        />
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </div>

            {/* pesan status */}
            <div className="mt-3 h-9">
              <AnimatePresence mode="wait">
                {error && (
                  <motion.p
                    key="err"
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="text-center text-[12px] leading-snug text-rose"
                  >
                    {message || PIN_SCREEN.error}
                  </motion.p>
                )}
                {status === 'checking' && (
                  <motion.p
                    key="chk"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-center text-[12px] text-lav"
                  >
                    {PIN_SCREEN.unlocking}
                  </motion.p>
                )}
                {status === 'idle' && attempts > 0 && (
                  <motion.p
                    key="hint"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center text-[11px] text-white/35"
                  >
                    Pelan-pelan ya, pintunya tidak ke mana-mana ♡
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            {/* keypad */}
            <div className="mt-1 grid grid-cols-3 gap-2 sm:gap-2.5">
              {KEYS.map((key) => {
                const isDel = key === 'del';
                const isEnter = key === 'enter';
                return (
                  <motion.button
                    key={key}
                    type="button"
                    onClick={() => press(key)}
                    disabled={busy}
                    whileTap={reduce ? undefined : { scale: 0.93 }}
                    className={`key-btn flex h-12 items-center justify-center rounded-2xl border text-[17px] font-medium sm:h-[3.25rem] ${
                      isEnter
                        ? 'border-blush/40 bg-gradient-to-br from-rose/40 to-lav/30 text-white'
                        : isDel
                          ? 'border-white/10 bg-white/5 text-white/60'
                          : 'border-white/12 bg-white/[0.07] text-white/90 hover:bg-white/[0.12]'
                    }`}
                    aria-label={isDel ? 'Hapus' : isEnter ? 'Buka portal' : `Angka ${key}`}
                  >
                    {isDel ? (
                      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        <path d="M20 5H9.5L3 12l6.5 7H20a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1Z" />
                        <path d="m12.5 9.5 5 5m0-5-5 5" />
                      </svg>
                    ) : isEnter ? (
                      '♡'
                    ) : (
                      key
                    )}
                  </motion.button>
                );
              })}
            </div>

            <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-[10.5px] text-white/35">
              <span>♡</span> {PIN_SCREEN.guardian}
            </p>
          </div>
        </div>

        <p className="mt-5 text-center text-[10px] uppercase tracking-[0.3em] text-white/20">
          made with a whole galaxy
        </p>
      </motion.div>

      {/* transisi membuka portal */}
      <AnimatePresence>
        {status === 'success' && (
          <motion.div
            className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,158,208,0.35),transparent_60%)]"
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1.6, opacity: 1 }}
              transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
            />
            <motion.p
              className="relative font-display text-lg tracking-[0.3em] text-white/80"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.8 }}
            >
              UNIVERSE TERBUKA ♡
            </motion.p>
            {quality.bloom && !reduce && (
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.12),transparent_45%)]" />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
