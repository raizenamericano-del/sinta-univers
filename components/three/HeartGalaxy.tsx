'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { MorphParticles } from './MorphParticles';
import { makeHeartPoints, makeSpiralPoints, mulberry32 } from '@/lib/particles';
import { makeGlowTexture } from '@/lib/textures';

const emitVertex = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  varying float vLife;
  attribute float aSeed;
  attribute vec3 aDir;

  void main() {
    float life = fract(uTime * 0.16 + aSeed);
    vec3 p = aDir * (0.06 + life * 0.95);
    p.y += sin(life * 6.2831 + aSeed * 9.0) * 0.12;
    p.x += cos(life * 5.0 + aSeed * 6.0) * 0.06;
    vLife = life;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = (1.6 - life) * 9.0 * uPixelRatio * (1.0 / max(0.001, -mv.z));
  }
`;

const emitFragment = /* glsl */ `
  varying float vLife;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5) discard;
    float core = smoothstep(0.5, 0.0, d);
    float fade = pow(1.0 - vLife, 1.6);
    vec3 col = mix(vec3(1.0, 0.62, 0.82), vec3(0.85, 0.7, 1.0), vLife);
    gl_FragColor = vec4(col, core * fade * 0.9);
  }
`;

function HeartEmission({ count = 900 }: { count?: number }) {
  const { geometry, uniforms } = useMemo(() => {
    const rnd = mulberry32(77);
    const dir = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const u = rnd() * 2 - 1;
      const theta = rnd() * Math.PI * 2;
      const s = Math.sqrt(1 - u * u);
      dir[i * 3] = Math.cos(theta) * s;
      dir[i * 3 + 1] = u * 0.8;
      dir[i * 3 + 2] = Math.sin(theta) * s;
      seed[i] = rnd();
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    geo.setAttribute('aDir', new THREE.BufferAttribute(dir, 3));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    const uniforms = {
      uTime: { value: 0 },
      uPixelRatio: {
        value: Math.min(2, typeof window !== 'undefined' ? window.devicePixelRatio : 1)
      }
    };
    return { geometry: geo, uniforms };
  }, [count]);

  useFrame((state) => {
    uniforms.uTime.value = state.clock.elapsedTime;
  });

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        vertexShader={emitVertex}
        fragmentShader={emitFragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

function OrbitingPlanets({ radius = 1.9 }: { radius?: number }) {
  const group = useRef<THREE.Group>(null);
  const inner = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (group.current) group.current.rotation.z = state.clock.elapsedTime * 0.12;
    if (inner.current) inner.current.rotation.y = state.clock.elapsedTime * 0.26;
  });

  return (
    <group ref={group} rotation={[0.42, 0, 0.22]}>
      <group ref={inner}>
        {[
          { a: 0, size: 0.1, color: '#ffd0e8', r: radius },
          { a: 2.1, size: 0.07, color: '#c9b6ff', r: radius * 0.82 },
          { a: 4.3, size: 0.055, color: '#ffe6a7', r: radius * 1.12 }
        ].map((p, i) => (
          <mesh
            key={i}
            position={[Math.cos(p.a) * p.r, Math.sin(p.a) * p.r * 0.28, Math.sin(p.a) * p.r]}
          >
            <sphereGeometry args={[p.size, 20, 20]} />
            <meshStandardMaterial
              color={p.color}
              emissive={new THREE.Color(p.color)}
              emissiveIntensity={0.6}
              roughness={0.55}
              metalness={0.1}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export function HeartGalaxy({ count = 9000, scale = 5 }: { count?: number; scale?: number }) {
  const heart = useMemo(() => [makeHeartPoints(count, { thickness: 0.3, seed: 12 })], [count]);
  const spiral = useMemo(() => makeSpiralPoints(Math.floor(count * 0.35), { radius: 0.62, arms: 2, flat: 0.1 }), [count]);
  const glow = useMemo(() => makeGlowTexture('#fff2fb', '#ff8ec9'), []);
  const spiralRef = useRef<THREE.Points>(null);

  const spiralGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(spiral, 3));
    const sizes = new Float32Array(spiral.length / 3);
    for (let i = 0; i < sizes.length; i++) sizes[i] = 0.6 + Math.random() * 1.6;
    g.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    return g;
  }, [spiral]);

  useFrame((state) => {
    if (spiralRef.current) {
      spiralRef.current.rotation.y = state.clock.elapsedTime * 0.06;
      spiralRef.current.rotation.x = -0.34 + Math.sin(state.clock.elapsedTime * 0.1) * 0.05;
    }
  });

  return (
    <group>
      <MorphParticles
        targets={heart}
        stage={0}
        scale={scale}
        size={13}
        swirl={0.4}
        duration={2.4}
        autoRotate={0.1}
        pulse={0.035}
        colors={['#ff8ec9', '#c9a7ff', '#ffffff']}
      />

      {/* debu spiral di belakang hati */}
      <points ref={spiralRef} geometry={spiralGeo} frustumCulled={false} position={[0, 0, -0.6]}>
        <pointsMaterial
          size={0.028}
          color="#c9a7ff"
          transparent
          opacity={0.55}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          sizeAttenuation
        />
      </points>

      <HeartEmission count={700} />
      <OrbitingPlanets radius={scale * 0.52} />

      {/* inti cahaya */}
      {glow ? (
        <sprite scale={[scale * 0.75, scale * 0.75, 1]} position={[0, 0, 0.1]}>
          <spriteMaterial
            map={glow}
            transparent
            opacity={0.5}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>
      ) : null}
      <ambientLight intensity={0.6} />
      <pointLight position={[2, 3, 4]} intensity={18} color="#ffd2ea" distance={14} />
    </group>
  );
}
