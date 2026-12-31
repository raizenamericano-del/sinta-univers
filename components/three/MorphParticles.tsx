'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { mulberry32 } from '@/lib/particles';

/**
 * MorphParticles
 * --------------
 * Sistem partikel yang benar-benar berubah bentuk (morph) antar beberapa target
 * point-cloud (hati → teks → tanggal → teks).
 *
 * Interpolasi dilakukan per-partikel dengan easing + stagger + swirl, lalu
 * posisi hasilnya ditulis ke buffer `position` setiap frame (CPU, 1 pass linear
 * yang murah) sehingga hasilnya deterministik di semua GPU/driver.
 * Glow, ukuran, dan warna tetap dikerjakan di shader.
 */

const vertex = /* glsl */ `
  uniform float uTime;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform float uOpacity;
  uniform float uScale;

  attribute float aSeed;
  attribute float aSize;

  varying float vAlpha;
  varying float vSeed;

  void main() {
    vec3 pos = position;

    // napas halus supaya terasa hidup
    pos += vec3(
      sin(uTime * 0.7 + aSeed * 6.2831),
      cos(uTime * 0.6 + aSeed * 4.7),
      sin(uTime * 0.5 + aSeed * 3.3)
    ) * 0.0035;

    vec4 mv = modelViewMatrix * vec4(pos * uScale, 1.0);
    gl_Position = projectionMatrix * mv;

    gl_PointSize = aSize * uSize * uPixelRatio * (1.0 / max(0.001, -mv.z));
    gl_PointSize = clamp(gl_PointSize, 0.7, 26.0);

    vSeed = aSeed;
    vAlpha = uOpacity;
  }
`;

const fragment = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uColorC;
  uniform float uTime;

  varying float vAlpha;
  varying float vSeed;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5) discard;

    float core = smoothstep(0.46, 0.13, d);
    float glow = pow(smoothstep(0.5, 0.0, d), 3.0);

    vec3 col = mix(uColorA, uColorB, vSeed);
    col = mix(col, uColorC, pow(vSeed, 3.0) * 0.7);

    float tw = 0.82 + 0.18 * sin(uTime * 2.4 + vSeed * 31.4);
    float alpha = (core * 0.9 + glow * 0.35) * vAlpha * tw;
    gl_FragColor = vec4(col * (1.05 + glow * 0.7), alpha);
  }
`;

export type MorphParticlesProps = {
  /** Daftar bentuk; semua harus punya jumlah titik yang sama. */
  targets: Float32Array[];
  /** Index bentuk aktif di `targets`. */
  stage: number;
  /** Lebar dunia untuk bentuk (unit bentuk = lebar 1). */
  scale?: number;
  size?: number;
  swirl?: number;
  duration?: number;
  opacity?: number;
  explode?: number;
  colors?: [string, string, string];
  autoRotate?: number;
  /** true = jangan berputar penuh (untuk teks), cukup goyang halus agar tetap terbaca. */
  readable?: boolean;
  pulse?: number;
  position?: [number, number, number];
};

export function MorphParticles({
  targets,
  stage,
  scale = 5,
  size = 15,
  swirl = 1,
  duration = 1.5,
  opacity = 1,
  explode = 0,
  colors = ['#ff9ed0', '#c9a7ff', '#ffffff'],
  autoRotate = 0.06,
  readable = false,
  pulse = 0,
  position = [0, 0, 0]
}: MorphParticlesProps) {
  const group = useRef<THREE.Group>(null);
  const points = useRef<THREE.Points>(null);
  const count = targets[0] ? targets[0].length / 3 : 0;

  const progress = useRef(1);
  const explodeRef = useRef(0);
  const prevStage = useRef(stage);

  const { geometry, seeds, sizes, uniforms, state } = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const first = targets[0] ?? new Float32Array(0);
    const current = Float32Array.from(first);

    geo.setAttribute('position', new THREE.BufferAttribute(current, 3));

    const rnd = mulberry32(99);
    const seedArr = new Float32Array(count);
    const sizeArr = new Float32Array(count);
    const delayArr = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      seedArr[i] = rnd();
      sizeArr[i] = 0.5 + Math.pow(rnd(), 1.8) * 2.2;
      delayArr[i] = rnd();
    }
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seedArr, 1));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizeArr, 1));

    const uniforms = {
      uTime: { value: 0 },
      uSize: { value: size },
      uPixelRatio: {
        value: Math.min(2, typeof window !== 'undefined' ? window.devicePixelRatio : 1)
      },
      uOpacity: { value: opacity },
      uScale: { value: scale },
      uColorA: { value: new THREE.Color(colors[0]) },
      uColorB: { value: new THREE.Color(colors[1]) },
      uColorC: { value: new THREE.Color(colors[2]) }
    };

    const st = {
      from: Float32Array.from(first),
      to: Float32Array.from(first),
      delay: delayArr,
      target: null as Float32Array | null
    };

    return { geometry: geo, seeds: seedArr, sizes: sizeArr, uniforms, state: st };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count]);

  // sinkronisasi uniform yang bisa berubah
  useEffect(() => {
    uniforms.uSize.value = size;
    uniforms.uScale.value = scale;
    uniforms.uOpacity.value = opacity;
    uniforms.uColorA.value.set(colors[0]);
    uniforms.uColorB.value.set(colors[1]);
    uniforms.uColorC.value.set(colors[2]);
  }, [uniforms, size, scale, opacity, colors]);

  // mulai transisi ke bentuk baru
  useEffect(() => {
    const to = targets[stage] ?? targets[0];
    if (!to) return;
    const posAttr = geometry.getAttribute('position') as THREE.BufferAttribute;
    const currentPositions = posAttr.array as Float32Array;

    state.from.set(currentPositions);
    state.to.set(to);
    state.target = null;
    prevStage.current = stage;
    progress.current = 0;
    uniforms.uSize.value = size;
  }, [stage, targets, geometry, state, size, uniforms]);

  useFrame((clock, delta) => {
    uniforms.uTime.value = clock.clock.elapsedTime;

    // ledakan radial halus
    explodeRef.current += (explode - explodeRef.current) * Math.min(1, delta * 3.2);

    if (progress.current < 1) {
      progress.current = Math.min(1, progress.current + delta / Math.max(0.2, duration));
    }

    const posAttr = geometry.getAttribute('position') as THREE.BufferAttribute;
    const pos = posAttr.array as Float32Array;
    const { from, to, delay } = state;
    const t = progress.current;
    const ex = explodeRef.current;

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      // stagger: tiap partikel berangkat di waktu yang sedikit berbeda
      let p = (t - delay[i] * 0.35) / 0.65;
      p = p < 0 ? 0 : p > 1 ? 1 : p;
      const e = p * p * (3 - 2 * p); // smoothstep

      let x = from[i3] + (to[i3] - from[i3]) * e;
      let y = from[i3 + 1] + (to[i3 + 1] - from[i3 + 1]) * e;
      let z = from[i3 + 2] + (to[i3 + 2] - from[i3 + 2]) * e;

      // swirl selama perpindahan
      const arc = Math.sin(p * Math.PI);
      if (arc > 0.0001) {
        const ang = arc * (0.5 + seeds[i] * 1.7) * swirl;
        const ca = Math.cos(ang);
        const sa = Math.sin(ang);
        const nx = x * ca - z * sa;
        const nz = x * sa + z * ca;
        x = nx;
        z = nz;
        y += arc * (seeds[i] - 0.5) * swirl * 0.3;
      }

      // ledakan
      if (ex > 0.0001) {
        const len = Math.hypot(x, y, z) || 1;
        const push = ex * (0.4 + seeds[i] * 1.2);
        x += (x / len) * push;
        y += (y / len) * push;
        z += (z / len) * push;
      }

      pos[i3] = x;
      pos[i3 + 1] = y;
      pos[i3 + 2] = z;
    }
    posAttr.needsUpdate = true;

    if (group.current) {
      const now = clock.clock.elapsedTime;
      if (readable) {
        // teks selalu menghadap kamera: hanya tilt kecil, tidak pernah edge-on
        group.current.rotation.y = Math.sin(now * 0.33) * 0.16 + Math.sin(now * 0.13) * 0.07;
        group.current.rotation.x = Math.sin(now * 0.26) * 0.045;
      } else if (autoRotate) {
        group.current.rotation.y += delta * autoRotate;
      }
      const beat = pulse ? 1 + Math.sin(clock.clock.elapsedTime * 1.35) * pulse : 1;
      group.current.scale.setScalar(beat);
    }
    if (points.current) points.current.frustumCulled = false;
    void sizes;
  });

  return (
    <group ref={group} position={position}>
      <points ref={points} geometry={geometry} frustumCulled={false}>
        <shaderMaterial
          vertexShader={vertex}
          fragmentShader={fragment}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}
