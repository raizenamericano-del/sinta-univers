'use client';

import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { makeRingPoints, mulberry32 } from '@/lib/particles';

const planetVertex = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vPos;

  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vViewDir = normalize(-mv.xyz);
    vPos = position;
    gl_Position = projectionMatrix * mv;
  }
`;

const planetFragment = /* glsl */ `
  uniform vec3 uSeaLight;
  uniform vec3 uSeaDeep;
  uniform vec3 uLand;
  uniform vec3 uLandAlt;
  uniform vec3 uLightDir;
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vPos;

  float hash(vec3 p) {
    return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453);
  }
  float noise(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
      f.z
    );
  }
  float fbm(vec3 p) {
    float s = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      s += a * noise(p);
      p *= 2.03;
      a *= 0.5;
    }
    return s;
  }

  void main() {
    vec3 p = normalize(vPos);
    float n = fbm(p * 2.6 + vec3(0.0, uTime * 0.012, 0.0));
    float n2 = fbm(p * 6.0 + 8.0);

    float land = smoothstep(0.53, 0.63, n);
    vec3 base = mix(uSeaDeep, uSeaLight, n2);
    vec3 ground = mix(uLand, uLandAlt, smoothstep(0.4, 0.8, n2));
    vec3 color = mix(base, ground, land * 0.92);

    // bintik bunga / cahaya kecil di permukaan
    float flowers = smoothstep(0.86, 0.99, fbm(p * 16.0));
    color = mix(color, vec3(1.0, 0.96, 0.99), flowers * 0.55 * land);

    float diff = max(dot(normalize(vNormal), normalize(uLightDir)), 0.0);
    float ambient = 0.42;
    color *= ambient + diff * 1.05;

    // rim lavender
    float rim = pow(1.0 - max(dot(normalize(vNormal), normalize(vViewDir)), 0.0), 2.6);
    color += vec3(0.72, 0.6, 1.0) * rim * 0.85;

    gl_FragColor = vec4(color, 1.0);
  }
`;

const ringFragment = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    float r = length(vUv - 0.5) * 2.0;
    float bands = 0.5 + 0.5 * sin(r * 42.0 + uTime * 0.3);
    float mask = smoothstep(0.42, 0.62, r) * (1.0 - smoothstep(0.92, 1.0, r));
    vec3 col = mix(uColorA, uColorB, bands);
    gl_FragColor = vec4(col, mask * (0.32 + bands * 0.5));
  }
`;

function Flora({ radius = 1 }: { radius?: number }) {
  const trees = useRef<THREE.InstancedMesh>(null);
  const flowers = useRef<THREE.InstancedMesh>(null);
  const houses = useRef<THREE.InstancedMesh>(null);

  const data = useMemo(() => {
    const rnd = mulberry32(2027);
    const up = new THREE.Vector3(0, 1, 0);

    const make = (n: number, spread = 1) =>
      Array.from({ length: n }, () => {
        const u = rnd() * 2 - 1;
        const theta = rnd() * Math.PI * 2;
        const s = Math.sqrt(1 - u * u);
        const normal = new THREE.Vector3(Math.cos(theta) * s, u, Math.sin(theta) * s);
        const q = new THREE.Quaternion().setFromUnitVectors(up, normal);
        return {
          pos: normal.clone().multiplyScalar(radius * (1 - 0.002)),
          quat: q,
          scale: 0.6 + rnd() * 0.9 * spread
        };
      });

    return { trees: make(24), flowers: make(90), houses: make(6) };
  }, [radius]);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();

    const apply = (mesh: THREE.InstancedMesh | null, items: typeof data.trees, scl: [number, number, number]) => {
      if (!mesh) return;
      items.forEach((it, i) => {
        dummy.position.copy(it.pos);
        dummy.quaternion.copy(it.quat);
        dummy.scale.set(scl[0] * it.scale, scl[1] * it.scale, scl[2] * it.scale);
        dummy.translateY(scl[1] * it.scale * 0.5);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    };

    apply(trees.current, data.trees, [0.032, 0.072, 0.032]);
    apply(flowers.current, data.flowers, [0.014, 0.014, 0.014]);
    apply(houses.current, data.houses, [0.042, 0.038, 0.042]);
  }, [data]);

  return (
    <group>
      <instancedMesh ref={trees} args={[undefined, undefined, data.trees.length]}>
        <coneGeometry args={[1, 2.4, 7]} />
        <meshStandardMaterial color="#9be0c9" emissive="#2f7a63" emissiveIntensity={0.25} roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={flowers} args={[undefined, undefined, data.flowers.length]}>
        <sphereGeometry args={[1, 6, 6]} />
        <meshStandardMaterial color="#ffd7ec" emissive="#ff9ed0" emissiveIntensity={0.5} roughness={0.7} />
      </instancedMesh>
      <instancedMesh ref={houses} args={[undefined, undefined, data.houses.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#fff2fb" emissive="#ffc7e2" emissiveIntensity={0.22} roughness={0.8} />
      </instancedMesh>
    </group>
  );
}

export function SintaPlanet({ scale = 1.25 }: { scale?: number }) {
  const group = useRef<THREE.Group>(null);
  const orbitStars = useMemo(() => makeRingPoints(700, { inner: 1.5, outer: 1.95, flat: 0.22, seed: 8 }), []);

  const uniforms = useMemo(
    () => ({
      uSeaLight: { value: new THREE.Color('#ffd8ec') },
      uSeaDeep: { value: new THREE.Color('#c98ad6') },
      uLand: { value: new THREE.Color('#ffb7d5') },
      uLandAlt: { value: new THREE.Color('#fff0f8') },
      uLightDir: { value: new THREE.Vector3(2.2, 2.4, 3.4).normalize() },
      uTime: { value: 0 }
    }),
    []
  );

  const ringUniforms = useMemo(
    () => ({
      uColorA: { value: new THREE.Color('#ffd0ea') },
      uColorB: { value: new THREE.Color('#c0a2ff') },
      uTime: { value: 0 }
    }),
    []
  );

  const starGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(orbitStars, 3));
    return g;
  }, [orbitStars]);

  useFrame((state) => {
    uniforms.uTime.value = state.clock.elapsedTime;
    ringUniforms.uTime.value = state.clock.elapsedTime;
    if (group.current) {
      group.current.rotation.y = state.clock.elapsedTime * 0.11;
      group.current.rotation.x = 0.16 + Math.sin(state.clock.elapsedTime * 0.14) * 0.05;
    }
  });

  return (
    <group ref={group} scale={scale}>
      <mesh>
        <sphereGeometry args={[1, 96, 96]} />
        <shaderMaterial vertexShader={planetVertex} fragmentShader={planetFragment} uniforms={uniforms} />
      </mesh>

      {/* atmosfer */}
      <mesh scale={1.06}>
        <sphereGeometry args={[1, 48, 48]} />
        <meshBasicMaterial
          color="#e6c4ff"
          transparent
          opacity={0.12}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* cincin bercahaya */}
      <mesh rotation={[Math.PI / 2.35, 0, 0.18]}>
        <ringGeometry args={[1.34, 1.92, 128]} />
        <shaderMaterial
          vertexShader={`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`}
          fragmentShader={ringFragment}
          uniforms={ringUniforms}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      <Flora radius={1} />

      <points geometry={starGeo} frustumCulled={false}>
        <pointsMaterial
          size={0.022}
          color="#fff0fa"
          transparent
          opacity={0.8}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      <ambientLight intensity={0.85} color="#ffe4f4" />
      <directionalLight position={[3, 4, 5]} intensity={2.2} color="#fff0f8" />
      <pointLight position={[-3, -2, 2]} intensity={6} color="#a97bff" distance={10} />
    </group>
  );
}
