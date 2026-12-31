'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { makeNebulaTexture } from '@/lib/textures';

type NebulaProps = {
  opacity?: number;
  scale?: number;
  speed?: number;
};

const PALETTES: [string, string, string][] = [
  ['#ff8ec9', '#a06bff', '#5f2fd6'],
  ['#7b4dff', '#ff5fa8', '#2b1360'],
  ['#ffd6f2', '#9d6bff', '#3b1a72'],
  ['#59b0ff', '#a06bff', '#ff7ec2']
];

const LAYOUT: { pos: [number, number, number]; scale: number; rot: number }[] = [
  { pos: [-6, 2.2, -13], scale: 26, rot: 0.2 },
  { pos: [7.5, -3.4, -16], scale: 30, rot: -0.4 },
  { pos: [1.5, 5.2, -20], scale: 34, rot: 0.8 },
  { pos: [-9, -6, -22], scale: 38, rot: 1.4 }
];

export function Nebula({ opacity = 0.3, scale = 0.92, speed = 0.012 }: NebulaProps) {
  const group = useRef<THREE.Group>(null);

  const textures = useMemo(
    () =>
      PALETTES.map((p, i) => {
        const tex = makeNebulaTexture(31 + i * 17, p);
        if (tex) {
          tex.wrapS = THREE.ClampToEdgeWrapping;
          tex.wrapT = THREE.ClampToEdgeWrapping;
        }
        return tex;
      }),
    []
  );

  useFrame((state, delta) => {
    if (!group.current) return;
    group.current.rotation.z += delta * speed;
    group.current.children.forEach((child, i) => {
      child.position.y =
        LAYOUT[i % LAYOUT.length].pos[1] + Math.sin(state.clock.elapsedTime * (0.08 + i * 0.02) + i) * 0.6;
    });
  });

  return (
    <group ref={group}>
      {textures.map((tex, i) =>
        tex ? (
          <sprite
            key={i}
            position={LAYOUT[i].pos}
            scale={[LAYOUT[i].scale * scale, LAYOUT[i].scale * scale, 1]}
          >
            <spriteMaterial
              map={tex}
              transparent
              opacity={opacity}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
              color={new THREE.Color('#ffffff')}
            />
          </sprite>
        ) : null
      )}
    </group>
  );
}
