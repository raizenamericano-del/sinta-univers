'use client';

import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { makeStarfield } from '@/lib/particles';

const vertex = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uSize;
  uniform float uOpacity;
  uniform float uTwinkle;
  attribute float aSize;
  attribute float aSeed;
  attribute vec3 aColor;
  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    float tw = 0.55 + 0.45 * sin(uTime * (0.6 + aSeed * 2.2) + aSeed * 40.0);
    vTwinkle = mix(1.0, tw, uTwinkle);
    vColor = aColor;
    gl_PointSize = aSize * uSize * uPixelRatio * (1.0 / max(0.001, -mv.z));
    gl_PointSize = clamp(gl_PointSize, 0.6, 18.0);
  }
`;

const fragment = /* glsl */ `
  uniform float uOpacity;
  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5) discard;
    float core = smoothstep(0.5, 0.06, d);
    float glow = pow(core, 2.4);
    vec3 col = vColor * (0.7 + glow * 0.9);
    gl_FragColor = vec4(col, (core * 0.75 + glow * 0.45) * uOpacity * vTwinkle);
  }
`;

type StarfieldProps = {
  count?: number;
  radius?: number;
  size?: number;
  opacity?: number;
  twinkle?: number;
  rotationSpeed?: number;
  drift?: boolean;
};

export function Starfield({
  count = 6000,
  radius = 30,
  size = 24,
  opacity = 1,
  twinkle = 0.75,
  rotationSpeed = 0.004,
  drift = true
}: StarfieldProps) {
  const group = useRef<THREE.Group>(null);
  const { viewport } = useThree();

  const { geometry, uniforms } = useMemo(() => {
    const positions = makeStarfield(count, radius, 1234);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const sizes = new Float32Array(count);
    const seeds = new Float32Array(count);
    const colors = new Float32Array(count * 3);
    const palette = [
      new THREE.Color('#ffffff'),
      new THREE.Color('#ffd6ec'),
      new THREE.Color('#d7c4ff'),
      new THREE.Color('#ffe9c4'),
      new THREE.Color('#bfe0ff')
    ];
    for (let i = 0; i < count; i++) {
      const r = Math.random();
      sizes[i] = 0.45 + Math.pow(Math.random(), 2.6) * 1.9 * (r > 0.97 ? 1.7 : 1);
      seeds[i] = Math.random();
      const c = palette[Math.floor(Math.random() * palette.length)];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
    geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));

    const uniforms = {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(2, typeof window !== 'undefined' ? window.devicePixelRatio : 1) },
      uSize: { value: size * (viewport.height < 720 ? 1.1 : 1) },
      uOpacity: { value: opacity },
      uTwinkle: { value: twinkle }
    };

    return { geometry: geo, uniforms };
  }, [count, radius, size, opacity, twinkle, viewport.height]);

  useFrame((state, delta) => {
    uniforms.uTime.value = state.clock.elapsedTime;
    if (group.current && drift) {
      group.current.rotation.y += delta * rotationSpeed;
      group.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.05) * 0.05;
    }
  });

  return (
    <group ref={group}>
      <points geometry={geometry} frustumCulled={false}>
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
