'use client';

import { motion, useReducedMotion } from 'framer-motion';

export type ChibiPose = 'wave' | 'moon' | 'planet' | 'cake' | 'rocket';

const SRC: Record<ChibiPose, string> = {
  wave: '/art/chibi-wave.webp',
  moon: '/art/chibi-moon.webp',
  planet: '/art/chibi-planet.webp',
  cake: '/art/chibi-cake.webp',
  rocket: '/art/chibi-rocket.webp'
};

const ALT: Record<ChibiPose, string> = {
  wave: 'Chibi astronaut melambaikan tangan sambil membawa hati kecil bercahaya',
  moon: 'Chibi astronaut tidur di bulan sabit',
  planet: 'Chibi astronaut duduk di planet pastel',
  cake: 'Chibi astronaut membawa kue ulang tahun',
  rocket: 'Chibi astronaut terbang dengan roket kecil'
};

/**
 * Karakter chibi original (AI-generated, sudah di-chroma-key jadi PNG transparan).
 * Dipakai di banyak scene: PIN screen, planet, ulang tahun, finale.
 */
export function Chibi({
  pose = 'wave',
  className = '',
  float = true,
  delay = 0,
  glow = true,
  priority = false
}: {
  pose?: ChibiPose;
  className?: string;
  float?: boolean;
  delay?: number;
  glow?: boolean;
  priority?: boolean;
}) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      className={`pointer-events-none select-none ${className}`}
      initial={{ opacity: 0, y: 26, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 1.2, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className={float && !reduce ? 'animate-floaty' : ''}>
        <img
          src={SRC[pose]}
          alt={ALT[pose]}
          draggable={false}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          className="h-full w-full object-contain"
          style={
            glow
              ? {
                  filter:
                    'drop-shadow(0 18px 46px rgba(255,126,194,0.35)) drop-shadow(0 0 70px rgba(201,167,255,0.28))'
                }
              : undefined
          }
        />
      </div>
    </motion.div>
  );
}
