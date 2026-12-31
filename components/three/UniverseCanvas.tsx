'use client';

import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { Starfield } from './Starfield';
import { Nebula } from './Nebula';
import { MorphParticles } from './MorphParticles';
import { HeartGalaxy } from './HeartGalaxy';
import { SintaPlanet } from './SintaPlanet';
import { HeartPortal } from './HeartPortal';
import { BirthdayCake, CANDLE_TOTAL } from './BirthdayCake';
import { makeHeartPoints, makeSpiralPoints, sampleTextPoints } from '@/lib/particles';
import type { ChapterId } from '@/lib/chapters';
import { useSettings } from '@/lib/settings';

export function fitScale(viewport: { width: number; height: number }, w = 0.78, h = 0.86) {
  return Math.min(viewport.width * w, viewport.height * h);
}

/* ------------------------------------------------------------------ camera */
const CAM: Record<ChapterId, { pos: [number, number, number]; lookY: number; drift?: number }> = {
  prologue: { pos: [0, 0.2, 10.5], lookY: 0, drift: 0.1 },
  morph: { pos: [0, 0, 7.4], lookY: 0 },
  constellation: { pos: [0, 0, 10], lookY: 0 },
  letter: { pos: [0, 0.1, 7.2], lookY: 0 },
  heartbeat: { pos: [0, 0.5, 7.6], lookY: 0.1 },
  planet: { pos: [0, 0.45, 7.0], lookY: 0.12 },
  portal: { pos: [0, 0, 6.4], lookY: 0 },
  wishes: { pos: [0, 0.3, 9.4], lookY: 0 },
  birthday: { pos: [0, 0.95, 5.3], lookY: 0.22 },
  finale: { pos: [0, 0.2, 8.6], lookY: 0, drift: 0.22 }
};

function CameraRig({ chapter, portalOpen }: { chapter: ChapterId; portalOpen: number }) {
  const { camera } = useThree();
  const { quality } = useSettings();
  const pointer = useRef({ x: 0, y: 0 });
  const desired = useRef(new THREE.Vector3(...CAM[chapter].pos));
  const look = useRef(0);

  useEffect(() => {
    if (quality.reduced) return;
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [quality.reduced]);

  useFrame((state, delta) => {
    const cfg = CAM[chapter];
    const t = state.clock.elapsedTime;
    const target = desired.current;
    target.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);

    if (cfg.drift) target.z += Math.min(3.6, t * cfg.drift * 0.32) * (quality.reduced ? 0.3 : 1);
    if (chapter === 'portal') target.z -= portalOpen * 2.6;
    if (chapter === 'birthday') target.z -= Math.min(0.9, t * 0.05);

    // parallax lembut mengikuti pointer
    if (!quality.reduced) {
      target.x += pointer.current.x * 0.42;
      target.y += -pointer.current.y * 0.28;
    }

    const k = 1 - Math.exp(-delta * 2.1);
    camera.position.lerp(target, k);

    look.current += (cfg.lookY - look.current) * k;
    camera.lookAt(0, look.current, 0);
  });

  return null;
}

/* ------------------------------------------------------------- morph scene */
function MorphScene({ stage, explode }: { stage: number; explode: number }) {
  const { viewport } = useThree();
  const { quality } = useSettings();
  const count = quality.morphCount;

  const targets = useMemo(
    () => [
      makeHeartPoints(count, { thickness: 0.28, seed: 4 }),
      sampleTextPoints('SINTA ♡', count, { fontSize: 220, weight: 800, seed: 8 }),
      sampleTextPoints('03.01.2007', count, { fontSize: 190, weight: 800, seed: 12 }),
      sampleTextPoints('HAPPY 20TH\nBIRTHDAY!', count, { fontSize: 150, weight: 800, seed: 16 })
    ],
    [count]
  );

  return (
    <MorphParticles
      targets={targets}
      stage={Math.min(stage, targets.length - 1)}
      scale={fitScale(viewport, 0.8, 0.8)}
      size={quality.tier === 'low' ? 13 : 10}
      duration={1.45}
      swirl={1.1}
      explode={explode}
      autoRotate={0}
      readable
      colors={['#ff9ed0', '#c9a7ff', '#ffffff']}
    />
  );
}

/* ---------------------------------------------------------- letter in light */
function LetterScene() {
  const { viewport } = useThree();
  const { quality } = useSettings();
  const count = Math.floor(quality.morphCount * 0.55);
  const target = useMemo(
    () => makeSpiralPoints(count, { radius: 0.9, arms: 4, flat: 0.18, seed: 21 }),
    [count]
  );
  const ref = useRef<THREE.Points>(null);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(target, 3));
    return g;
  }, [target]);

  useFrame((state) => {
    if (!ref.current) return;
    ref.current.rotation.y = state.clock.elapsedTime * 0.05;
    ref.current.rotation.x = 0.4 + Math.sin(state.clock.elapsedTime * 0.1) * 0.06;
  });

  return (
    <points ref={ref} geometry={geo} scale={fitScale(viewport, 1.1, 1)} frustumCulled={false}>
      <pointsMaterial
        size={0.02}
        color="#ffe3f2"
        transparent
        opacity={0.55}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

/* ------------------------------------------------------------------- finale */
function FinaleScene() {
  const { viewport } = useThree();
  const { quality } = useSettings();
  const count = quality.morphCount;
  const heart = useMemo(() => [makeHeartPoints(count, { thickness: 0.26, seed: 44 })], [count]);
  const scale = fitScale(viewport, 0.86, 1.0) * 1.1;
  const planetRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!planetRef.current) return;
    planetRef.current.rotation.y = state.clock.elapsedTime * 0.16;
  });

  return (
    <group>
      <MorphParticles
        targets={heart}
        stage={0}
        scale={scale}
        size={quality.tier === 'low' ? 14 : 11}
        duration={2.6}
        swirl={0.5}
        autoRotate={0.08}
        pulse={0.045}
        colors={['#ff9ed0', '#c9a7ff', '#ffffff']}
      />
      <group position={[scale * 0.58, -scale * 0.5, -1.4]} scale={0.36}>
        <group ref={planetRef}>
          <SintaPlanet scale={0.62} />
        </group>
      </group>
    </group>
  );
}

/* ---------------------------------------------------------------- the canvas */
export function UniverseCanvas({
  chapter,
  morphStage,
  morphExplode,
  portalOpen,
  candlesLit
}: {
  chapter: ChapterId;
  morphStage: number;
  morphExplode: number;
  portalOpen: number;
  candlesLit: number;
}) {
  const { quality } = useSettings();

  const showMorph = chapter === 'morph';
  const showGalaxy = chapter === 'heartbeat';
  const showPlanet = chapter === 'planet';
  const showPortal = chapter === 'portal';
  const showCake = chapter === 'birthday';
  const showFinale = chapter === 'finale';
  const showLetter = chapter === 'letter';

  return (
    <Canvas
      dpr={quality.dpr}
      camera={{ position: [0, 0, 10], fov: 52, near: 0.1, far: 160 }}
      gl={{
        antialias: false,
        alpha: false,
        powerPreference: 'high-performance',
        stencil: false,
        depth: true
      }}
      frameloop="always"
    >
      <color attach="background" args={['#06030d']} />
      <fogExp2 attach="fog" args={['#06030d', 0.012]} />

      <CameraRig chapter={chapter} portalOpen={portalOpen} />
      <Starfield count={quality.stars} rotationSpeed={quality.reduced ? 0 : 0.006} />
      <Nebula opacity={chapter === 'constellation' || chapter === 'wishes' ? 0.18 : 0.3} />

      {showLetter ? <LetterScene /> : null}
      {showMorph ? <MorphScene stage={morphStage} explode={morphExplode} /> : null}
      {showGalaxy ? <GalaxyLayer /> : null}
      {showPlanet ? <SintaPlanet /> : null}
      {showPortal ? <HeartPortal open={portalOpen} /> : null}
      {showCake ? <BirthdayCake lit={Math.min(candlesLit, CANDLE_TOTAL)} /> : null}
      {showFinale ? <FinaleScene /> : null}

      {quality.bloom && !quality.reduced ? (
        <EffectComposer multisampling={0} enableNormalPass={false}>
          <Bloom
            intensity={showMorph && morphStage > 0 ? 0.26 : 0.5}
            luminanceThreshold={0.42}
            luminanceSmoothing={0.45}
            mipmapBlur
            radius={0.62}
          />
          <Vignette eskil={false} offset={0.24} darkness={0.68} />
        </EffectComposer>
      ) : null}
    </Canvas>
  );
}

/** Heart galaxy butuh skala dari viewport, dihitung lewat komponen kecil. */
function GalaxyLayer() {
  const { viewport } = useThree();
  const { quality } = useSettings();
  return (
    <HeartGalaxy
      count={quality.galaxyCount}
      scale={fitScale(viewport, 0.74, 0.78)}
    />
  );
}
