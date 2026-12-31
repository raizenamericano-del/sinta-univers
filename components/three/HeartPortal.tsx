'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { makeHeartOutline, makeHeartPoints, makeSpiralPoints } from '@/lib/particles';
import { makeGlowTexture } from '@/lib/textures';

export function HeartPortal({ open = 0, scale = 3.1 }: { open?: number; scale?: number }) {
  const root = useRef<THREE.Group>(null);
  const swirl = useRef<THREE.Points>(null);
  const outline = useRef<THREE.Points>(null);
  const glowRef = useRef<THREE.Sprite>(null);
  const ringRefs = useRef<(THREE.Mesh | null)[]>([]);
  const openRef = useRef(0);

  const glowTex = useMemo(() => makeGlowTexture('#fff4ff', '#ff7ec2'), []);

  const outlineGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(makeHeartOutline(3400, 0.035), 3));
    return g;
  }, []);

  const swirlGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(makeHeartPoints(2600, { thickness: 0.22, seed: 31 }), 3));
    return g;
  }, []);

  const dustGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(makeSpiralPoints(1400, { radius: 0.8, arms: 2, flat: 0.02 }), 3));
    return g;
  }, []);

  useFrame((state, delta) => {
    openRef.current += (open - openRef.current) * Math.min(1, delta * 2.4);
    const o = openRef.current;
    const t = state.clock.elapsedTime;

    if (root.current) {
      root.current.rotation.y = Math.sin(t * 0.22) * 0.18;
      root.current.rotation.x = Math.cos(t * 0.17) * 0.06;
      root.current.scale.setScalar(scale * (1 + o * 0.28));
    }
    if (swirl.current) {
      swirl.current.rotation.z -= delta * (0.28 + o * 1.4);
      const m = swirl.current.material as THREE.PointsMaterial;
      m.opacity = 0.75 + o * 0.25;
      m.size = 0.028 + o * 0.02;
    }
    if (outline.current) {
      outline.current.rotation.z += delta * 0.06;
      const m = outline.current.material as THREE.PointsMaterial;
      m.opacity = 0.9;
    }
    ringRefs.current.forEach((ring, i) => {
      if (!ring) return;
      ring.rotation.z = t * (0.24 + i * 0.18) * (i % 2 === 0 ? 1 : -1);
      const s = 1 + o * (0.5 + i * 0.22);
      ring.scale.setScalar(s);
      const mat = ring.material as THREE.MeshBasicMaterial;
      mat.opacity = (0.5 - i * 0.1) * (1 + o * 0.7);
    });
    if (glowRef.current) {
      const pulse = 1 + Math.sin(t * 1.6) * 0.05 + o * 0.9;
      glowRef.current.scale.setScalar(scale * 1.15 * pulse);
      const m = glowRef.current.material as THREE.SpriteMaterial;
      m.opacity = 0.34 + o * 0.5;
    }
  });

  return (
    <group ref={root}>
      <points ref={outline} geometry={outlineGeo} frustumCulled={false}>
        <pointsMaterial
          map={glowTex ?? undefined}
          size={0.13}
          color="#ffc2e4"
          transparent
          opacity={0.9}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          sizeAttenuation
        />
      </points>

      <points ref={swirl} geometry={swirlGeo} frustumCulled={false}>
        <pointsMaterial
          map={glowTex ?? undefined}
          size={0.05}
          color="#d8b6ff"
          transparent
          opacity={0.8}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          sizeAttenuation
        />
      </points>

      <points geometry={dustGeo} frustumCulled={false}>
        <pointsMaterial
          size={0.02}
          color="#fff2fb"
          transparent
          opacity={0.6}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          ref={(el) => {
            ringRefs.current[i] = el;
          }}
          rotation={[0.2 + i * 0.16, i * 0.5, 0]}
        >
          <torusGeometry args={[0.86 + i * 0.16, 0.004 + i * 0.002, 8, 168]} />
          <meshBasicMaterial
            color={i === 1 ? '#c9a7ff' : '#ff9ed0'}
            transparent
            opacity={0.45 - i * 0.08}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      ))}

      {glowTex ? (
        <sprite ref={glowRef} scale={scale}>
          <spriteMaterial
            map={glowTex}
            transparent
            opacity={0.35}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>
      ) : null}

      <ambientLight intensity={1} />
    </group>
  );
}
