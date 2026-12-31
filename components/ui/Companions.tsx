'use client';

import { motion, useReducedMotion } from 'framer-motion';

/** Karakter pendamping chibi — digambar langsung sebagai SVG (original). */

const float = (delay: number) => ({
  animate: { y: [0, -9, 0], rotate: [-2, 2, -2] },
  transition: { duration: 6 + delay, repeat: Infinity, ease: 'easeInOut' as const, delay }
});

export function Teddy({ className = '', delay = 0 }: { className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.svg
      viewBox="0 0 64 64"
      className={className}
      {...(reduce ? {} : float(delay))}
      aria-hidden
    >
      <circle cx="18" cy="18" r="8" fill="#e6c3a5" />
      <circle cx="46" cy="18" r="8" fill="#e6c3a5" />
      <circle cx="18" cy="18" r="4" fill="#ffd9c2" />
      <circle cx="46" cy="18" r="4" fill="#ffd9c2" />
      <circle cx="32" cy="34" r="18" fill="#f0d0b3" />
      <ellipse cx="32" cy="40" rx="10" ry="8" fill="#ffe6d2" />
      <circle cx="25" cy="30" r="2.4" fill="#3a2438" />
      <circle cx="39" cy="30" r="2.4" fill="#3a2438" />
      <ellipse cx="32" cy="37" rx="3" ry="2.4" fill="#3a2438" />
      <path d="M29 42q3 3 6 0" stroke="#3a2438" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <circle cx="21" cy="37" r="3" fill="#ffb7d5" opacity="0.8" />
      <circle cx="43" cy="37" r="3" fill="#ffb7d5" opacity="0.8" />
    </motion.svg>
  );
}

export function Bunny({ className = '', delay = 0.4 }: { className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.svg viewBox="0 0 64 64" className={className} {...(reduce ? {} : float(delay))} aria-hidden>
      <ellipse cx="22" cy="16" rx="5" ry="13" fill="#fff0f7" stroke="#ffcfe6" strokeWidth="1.5" />
      <ellipse cx="42" cy="16" rx="5" ry="13" fill="#fff0f7" stroke="#ffcfe6" strokeWidth="1.5" />
      <ellipse cx="22" cy="17" rx="2" ry="8" fill="#ffc0dc" />
      <ellipse cx="42" cy="17" rx="2" ry="8" fill="#ffc0dc" />
      <circle cx="32" cy="38" r="16" fill="#fff7fc" stroke="#ffd6ec" strokeWidth="1.5" />
      <circle cx="26" cy="35" r="2.3" fill="#3a2438" />
      <circle cx="38" cy="35" r="2.3" fill="#3a2438" />
      <ellipse cx="32" cy="41" rx="2.6" ry="2" fill="#ff9ec4" />
      <path d="M32 43v2M32 45q-3 2-5 0M32 45q3 2 5 0" stroke="#ff9ec4" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      <circle cx="21" cy="41" r="2.8" fill="#ffb7d5" opacity="0.85" />
      <circle cx="43" cy="41" r="2.8" fill="#ffb7d5" opacity="0.85" />
    </motion.svg>
  );
}

export function PlanetFace({ className = '', delay = 0.9 }: { className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.svg viewBox="0 0 64 64" className={className} {...(reduce ? {} : float(delay))} aria-hidden>
      <ellipse cx="32" cy="32" rx="30" ry="9" fill="none" stroke="#c9a7ff" strokeWidth="2" opacity="0.7" transform="rotate(-18 32 32)" />
      <circle cx="32" cy="32" r="17" fill="#ffc3e0" />
      <circle cx="32" cy="32" r="17" fill="url(#pf)" />
      <defs>
        <radialGradient id="pf" cx="35%" cy="30%">
          <stop offset="0" stopColor="#fff2fa" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ff8ec9" stopOpacity="0.15" />
        </radialGradient>
      </defs>
      <circle cx="26" cy="30" r="2.2" fill="#3a2438" />
      <circle cx="38" cy="30" r="2.2" fill="#3a2438" />
      <path d="M28 37q4 3.4 8 0" stroke="#3a2438" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <circle cx="22" cy="35" r="2.6" fill="#ff9ec4" opacity="0.75" />
      <circle cx="42" cy="35" r="2.6" fill="#ff9ec4" opacity="0.75" />
    </motion.svg>
  );
}

export function HappyStar({ className = '', delay = 1.3 }: { className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.svg viewBox="0 0 64 64" className={className} {...(reduce ? {} : float(delay))} aria-hidden>
      <path
        d="M32 6l7.4 15.6 17 2.3-12.4 11.9 3.1 16.9L32 44.6 16.9 52.7 20 35.8 7.6 23.9l17-2.3z"
        fill="#ffe6a7"
        stroke="#ffcf7a"
        strokeWidth="1.6"
      />
      <circle cx="27" cy="28" r="2.1" fill="#4a3050" />
      <circle cx="37" cy="28" r="2.1" fill="#4a3050" />
      <path d="M28 34q4 3.2 8 0" stroke="#4a3050" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <circle cx="22" cy="32" r="2.3" fill="#ffb7d5" opacity="0.9" />
      <circle cx="42" cy="32" r="2.3" fill="#ffb7d5" opacity="0.9" />
    </motion.svg>
  );
}
