'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { makeGlowTexture } from '@/lib/textures';

const CANDLE_TOTAL = 20;

function candleLayout(): { pos: [number, number, number]; h: number }[] {
  const out: { pos: [number, number, number]; h: number }[] = [];
  // 12 di ring luar tier bawah, 8 di ring tier atas
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    out.push({ pos: [Math.cos(a) * 0.86, 0.24, Math.sin(a) * 0.86], h: 0.26 });
  }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.3;
    out.push({ pos: [Math.cos(a) * 0.46, 0.66, Math.sin(a) * 0.46], h: 0.24 });
  }
  return out;
}

export function BirthdayCake({ lit = 0, scale = 1.1 }: { lit?: number; scale?: number }) {
  const root = useRef<THREE.Group>(null);
  const flames = useRef<(THREE.Group | null)[]>([]);
  const glowTex = useMemo(() => makeGlowTexture('#fffbe8', '#ffb7d5'), []);
  const candles = useMemo(candleLayout, []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (root.current) {
      root.current.rotation.y = Math.sin(t * 0.25) * 0.16;
      root.current.position.y = Math.sin(t * 0.7) * 0.02;
    }
    flames.current.forEach((f, i) => {
      if (!f) return;
      const on = i < lit;
      const target = on ? 1 : 0;
      f.scale.y += (target - f.scale.y) * 0.12;
      f.scale.x = f.scale.z = f.scale.y * (0.9 + Math.sin(t * 9 + i) * 0.12);
      f.visible = f.scale.y > 0.02;
      f.position.x = candles[i].pos[0];
      f.position.z = candles[i].pos[2];
      f.position.y = candles[i].pos[1] + candles[i].h * 0.62 + 0.055 + Math.sin(t * 5 + i) * 0.006;
    });
  });

  return (
    <group ref={root} scale={scale} position={[0, -0.35, 0]}>
      {/* piring */}
      <mesh position={[0, -0.24, 0]} receiveShadow>
        <cylinderGeometry args={[1.28, 1.32, 0.05, 64]} />
        <meshStandardMaterial color="#f6e6ff" metalness={0.35} roughness={0.4} />
      </mesh>

      {/* tier bawah */}
      <mesh position={[0, -0.02, 0]}>
        <cylinderGeometry args={[1.02, 1.06, 0.44, 72]} />
        <meshStandardMaterial color="#ffc4e0" roughness={0.72} emissive="#ff8ec9" emissiveIntensity={0.08} />
      </mesh>
      <mesh position={[0, 0.2, 0]}>
        <torusGeometry args={[1.0, 0.06, 16, 72]} />
        <meshStandardMaterial color="#fff6fb" roughness={0.55} emissive="#ffd9ee" emissiveIntensity={0.18} />
      </mesh>

      {/* tier tengah */}
      <mesh position={[0, 0.38, 0]}>
        <cylinderGeometry args={[0.74, 0.78, 0.36, 64]} />
        <meshStandardMaterial color="#ffe0ef" roughness={0.7} emissive="#ffa8d4" emissiveIntensity={0.08} />
      </mesh>
      <mesh position={[0, 0.56, 0]}>
        <torusGeometry args={[0.72, 0.05, 16, 64]} />
        <meshStandardMaterial color="#fff6fb" roughness={0.55} emissive="#ffd9ee" emissiveIntensity={0.2} />
      </mesh>

      {/* tier atas */}
      <mesh position={[0, 0.74, 0]}>
        <cylinderGeometry args={[0.42, 0.46, 0.3, 48]} />
        <meshStandardMaterial color="#d9c4ff" roughness={0.7} emissive="#a97bff" emissiveIntensity={0.1} />
      </mesh>
      <mesh position={[0, 0.89, 0]}>
        <torusGeometry args={[0.4, 0.042, 16, 48]} />
        <meshStandardMaterial color="#fff6fb" roughness={0.5} emissive="#ffe6f4" emissiveIntensity={0.24} />
      </mesh>

      {/* cherry */}
      <mesh position={[0, 0.98, 0]}>
        <sphereGeometry args={[0.075, 20, 20]} />
        <meshStandardMaterial color="#ff6f9c" emissive="#ff4f86" emissiveIntensity={0.5} roughness={0.35} />
      </mesh>

      {/* lilin */}
      {candles.map((c, i) => (
        <group key={i}>
          <mesh position={[c.pos[0], c.pos[1] + c.h * 0.5, c.pos[2]]}>
            <cylinderGeometry args={[0.014, 0.016, c.h, 8]} />
            <meshStandardMaterial
              color={i % 3 === 0 ? '#fff6fb' : i % 3 === 1 ? '#ffb7d5' : '#d9c4ff'}
              roughness={0.6}
            />
          </mesh>
          <group
            ref={(el) => {
              flames.current[i] = el;
            }}
            position={[c.pos[0], c.pos[1] + c.h * 0.62 + 0.05, c.pos[2]]}
            scale={[0, 0, 0]}
          >
            <mesh>
              <sphereGeometry args={[0.026, 10, 10]} />
              <meshBasicMaterial color="#fff3c4" />
            </mesh>
            <mesh position={[0, 0.03, 0]}>
              <coneGeometry args={[0.018, 0.07, 8]} />
              <meshBasicMaterial color="#ffb066" transparent opacity={0.85} blending={THREE.AdditiveBlending} />
            </mesh>
            {glowTex ? (
              <sprite scale={[0.22, 0.22, 1]}>
                <spriteMaterial
                  map={glowTex}
                  transparent
                  opacity={0.7}
                  depthWrite={false}
                  blending={THREE.AdditiveBlending}
                />
              </sprite>
            ) : null}
          </group>
        </group>
      ))}

      <ambientLight intensity={0.9} color="#ffe8f6" />
      <directionalLight position={[2.5, 4, 3]} intensity={1.6} color="#fff2fb" />
      <pointLight position={[0, 1.35, 0]} intensity={lit > 0 ? 5 + lit * 0.5 : 0} color="#ffd9a8" distance={5} />
      <pointLight position={[-2, 0.4, 1.6]} intensity={3.2} color="#b98cff" distance={8} />
    </group>
  );
}

export { CANDLE_TOTAL };
