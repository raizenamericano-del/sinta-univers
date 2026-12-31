'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { useMemo } from 'react';

const EASE = [0.22, 1, 0.36, 1] as const;

/** Satu baris teks yang muncul kata per kata dengan blur halus. */
export function WordsReveal({
  text,
  className = '',
  delay = 0,
  stagger = 0.09,
  once = true,
  y = 18
}: {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
  once?: boolean;
  y?: number;
}) {
  const reduce = useReducedMotion();
  const words = useMemo(() => text.split(' '), [text]);

  if (reduce) return <p className={className}>{text}</p>;

  return (
    <p className={className} aria-label={text}>
      {words.map((word, i) => (
        <motion.span
          key={`${word}-${i}`}
          className="inline-block whitespace-pre"
          initial={{ opacity: 0, y, filter: 'blur(10px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 0.9, delay: delay + i * stagger, ease: EASE }}
        >
          {word}
          {i < words.length - 1 ? ' ' : ''}
        </motion.span>
      ))}
    </p>
  );
}

/** Huruf muncul satu per satu, seperti ditulis oleh cahaya. */
export function LetterByLetter({
  text,
  className = '',
  delay = 0,
  stagger = 0.045,
  glow = true
}: {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
  glow?: boolean;
}) {
  const reduce = useReducedMotion();
  if (reduce) return <p className={className}>{text}</p>;
  return (
    <p className={className} aria-label={text}>
      {text.split('').map((ch, i) => (
        <motion.span
          key={i}
          className={glow ? 'inline-block glow-soft' : 'inline-block'}
          initial={{ opacity: 0, filter: 'blur(8px)', scale: 0.9 }}
          animate={{ opacity: 1, filter: 'blur(0px)', scale: 1 }}
          transition={{ duration: 0.7, delay: delay + i * stagger, ease: EASE }}
        >
          {ch === ' ' ? '\u00A0' : ch}
        </motion.span>
      ))}
    </p>
  );
}

/** Judul sinematik: mask reveal dari bawah disertai garis cahaya. */
export function CinematicLine({
  children,
  className = '',
  delay = 0,
  duration = 1.1
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
}) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <div className="overflow-hidden">
      <motion.div
        className={className}
        initial={{ y: '110%', opacity: 0 }}
        animate={{ y: '0%', opacity: 1 }}
        transition={{ duration, delay, ease: EASE }}
      >
        {children}
      </motion.div>
    </div>
  );
}

export function Kicker({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  return (
    <motion.p
      className="text-[10px] uppercase tracking-widest-xl text-blush/70 sm:text-xs"
      initial={{ opacity: 0, letterSpacing: '0.8em' }}
      animate={{ opacity: 1, letterSpacing: '0.42em' }}
      transition={{ duration: 1.4, delay, ease: EASE }}
    >
      {children}
    </motion.p>
  );
}

export function FadeIn({
  children,
  delay = 0,
  y = 16,
  className = '',
  duration = 0.9
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  duration?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

/** Teks yang dibentuk dari bintang-bintang (untuk pesan "stars reveal"). */
export function StarsRevealText({
  text,
  className = '',
  delay = 0
}: {
  text: string;
  className?: string;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  const stars = useMemo(
    () =>
      Array.from({ length: 46 }, (_, i) => ({
        top: `${(i * 37) % 100}%`,
        left: `${(i * 61) % 100}%`,
        size: 1 + ((i * 13) % 3),
        delay: (i % 12) * 0.08
      })),
    []
  );

  return (
    <div className="relative inline-block">
      {!reduce && (
        <div className="pointer-events-none absolute -inset-8">
          {stars.map((s, i) => (
            <motion.span
              key={i}
              className="absolute rounded-full bg-white"
              style={{ top: s.top, left: s.left, width: s.size, height: s.size }}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: [0, 1, 0.55], scale: [0, 1.5, 1] }}
              transition={{
                duration: 2.4,
                delay: delay + s.delay,
                repeat: Infinity,
                repeatType: 'reverse'
              }}
            />
          ))}
        </div>
      )}
      <motion.p
        className={className}
        initial={{ opacity: 0, filter: 'blur(14px)' }}
        animate={{ opacity: 1, filter: 'blur(0px)' }}
        transition={{ duration: 1.6, delay, ease: EASE }}
      >
        {text}
      </motion.p>
    </div>
  );
}
