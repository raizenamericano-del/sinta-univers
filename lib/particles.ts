/**
 * Particle geometry generators.
 * Semua fungsi mengembalikan Float32Array berisi posisi (x,y,z) dalam ruang
 * "unit": lebar maksimum ≈ 1.0. Komponen 3D lalu mengalikannya dengan scale
 * sesuai ukuran layar.
 */

export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Titik pada kurva hati 2D klasik (skala ~32 unit lebar). */
export function heartCurve(t: number): [number, number] {
  const x = 16 * Math.pow(Math.sin(t), 3);
  const y =
    13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
  return [x, y + 2.2];
}

/**
 * Hati 3D "empuk" (puffy heart) — dipakai untuk morph target, heartbeat galaxy,
 * portal, dan finale.
 */
export function makeHeartPoints(
  count: number,
  opts: { thickness?: number; seed?: number; fill?: number } = {}
): Float32Array {
  const { thickness = 0.26, seed = 7, fill = 0.55 } = opts;
  const rnd = mulberry32(seed);
  const out = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const t = rnd() * Math.PI * 2;
    const [hx, hy] = heartCurve(t);
    const shell = rnd() > fill;
    let s: number;
    let z: number;
    if (shell) {
      s = 1 + (rnd() - 0.5) * 0.035;
      z = (rnd() - 0.5) * thickness * 0.7;
    } else {
      s = Math.pow(rnd(), 0.42);
      z = (rnd() - 0.5) * 2 * thickness * Math.sqrt(Math.max(0, 1 - s * s * 0.85));
    }
    const jitter = shell ? 0.005 : 0.02;
    out[i * 3] = (hx * s) / 32 + (rnd() - 0.5) * jitter;
    out[i * 3 + 1] = (hy * s) / 32 + (rnd() - 0.5) * jitter;
    out[i * 3 + 2] = z;
  }
  return out;
}

/** Kerangka hati (outline) di bidang XY — untuk cincin partikel portal. */
export function makeHeartOutline(count: number, thickness = 0.03, seed = 3): Float32Array {
  const rnd = mulberry32(seed);
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const t = (i / count) * Math.PI * 2 + (rnd() - 0.5) * 0.01;
    const [hx, hy] = heartCurve(t);
    out[i * 3] = hx / 32 + (rnd() - 0.5) * thickness;
    out[i * 3 + 1] = hy / 32 + (rnd() - 0.5) * thickness;
    out[i * 3 + 2] = (rnd() - 0.5) * thickness * 2;
  }
  return out;
}

/** Galaksi spiral 3D (dipakai untuk latar morph & heartbeat). */
export function makeSpiralPoints(
  count: number,
  opts: { arms?: number; radius?: number; spin?: number; seed?: number; flat?: number } = {}
): Float32Array {
  const { arms = 3, radius = 0.5, spin = 2.4, seed = 11, flat = 0.05 } = opts;
  const rnd = mulberry32(seed);
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const r = Math.pow(rnd(), 0.62) * radius;
    const arm = Math.floor(rnd() * arms);
    const angle = (arm / arms) * Math.PI * 2 + r * spin * 6.2 + (rnd() - 0.5) * 0.55;
    const spread = 0.02 + r * 0.35;
    out[i * 3] = Math.cos(angle) * r + (rnd() - 0.5) * spread;
    out[i * 3 + 1] = (rnd() - 0.5) * flat * (1 + r * 2);
    out[i * 3 + 2] = Math.sin(angle) * r + (rnd() - 0.5) * spread;
  }
  return out;
}

/** Bola bintang di dalam shell — starfield. */
export function makeStarfield(count: number, radius = 26, seed = 5): Float32Array {
  const rnd = mulberry32(seed);
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const u = rnd() * 2 - 1;
    const theta = rnd() * Math.PI * 2;
    const r = radius * (0.55 + Math.pow(rnd(), 0.7) * 0.45);
    const s = Math.sqrt(1 - u * u);
    out[i * 3] = Math.cos(theta) * s * r;
    out[i * 3 + 1] = u * r;
    out[i * 3 + 2] = Math.sin(theta) * s * r;
  }
  return out;
}

/** Cincin partikel (untuk orbit planet / ring portal). */
export function makeRingPoints(
  count: number,
  opts: { inner?: number; outer?: number; flat?: number; seed?: number } = {}
): Float32Array {
  const { inner = 0.42, outer = 0.62, flat = 0.012, seed = 23 } = opts;
  const rnd = mulberry32(seed);
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const a = rnd() * Math.PI * 2;
    const r = inner + rnd() * (outer - inner);
    out[i * 3] = Math.cos(a) * r;
    out[i * 3 + 1] = (rnd() - 0.5) * flat;
    out[i * 3 + 2] = Math.sin(a) * r;
  }
  return out;
}

/**
 * Sampling teks dari canvas 2D menjadi titik-titik partikel.
 * Lebar hasil dinormalisasi ke 1.0 (x ∈ [-0.5, 0.5]).
 */
export function sampleTextPoints(
  text: string,
  count: number,
  opts: {
    fontSize?: number;
    weight?: number | string;
    family?: string;
    letterSpacing?: number;
    seed?: number;
    jitter?: number;
  } = {}
): Float32Array {
  const {
    fontSize = 180,
    weight = 800,
    family = 'Inter, system-ui, -apple-system, "Segoe UI", sans-serif',
    letterSpacing = 0,
    seed = 42,
    jitter = 0.0025
  } = opts;

  const fallback = makeSpiralPoints(count, { radius: 0.45, seed });
  if (typeof document === 'undefined') return fallback;

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return fallback;

  const font = `${weight} ${fontSize}px ${family}`;
  ctx.font = font;
  const spacing = letterSpacing * fontSize;

  // dukung teks multi-baris dengan pemisah \n
  const lines = text.split('\n');
  const lineHeight = fontSize * 1.06;
  const measure = (line: string) => {
    let w = 0;
    for (const ch of line) w += ctx.measureText(ch).width + spacing;
    return Math.max(8, w);
  };
  const widths = lines.map(measure);
  const maxLineWidth = Math.max(...widths);
  const height = Math.ceil(lineHeight * lines.length + fontSize * 0.5);

  canvas.width = Math.ceil(maxLineWidth + fontSize * 0.35);
  canvas.height = height;
  ctx.fillStyle = '#fff';
  ctx.textBaseline = 'middle';
  ctx.font = font;

  lines.forEach((line, li) => {
    let x = (canvas.width - widths[li]) / 2;
    const y = fontSize * 0.32 + lineHeight * (li + 0.5);
    for (const ch of line) {
      ctx.fillText(ch, x, y);
      x += ctx.measureText(ch).width + spacing;
    }
  });

  const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  const candidates: number[] = [];
  const step = 2;
  for (let py = 0; py < canvas.height; py += step) {
    for (let px = 0; px < canvas.width; px += step) {
      const alpha = data[(py * canvas.width + px) * 4 + 3];
      if (alpha > 140) candidates.push(px, py);
    }
  }
  if (candidates.length < 6) return fallback;

  const totalPixels = candidates.length / 2;
  const out = new Float32Array(count * 3);
  const scale = 1 / canvas.width;
  const rnd = mulberry32(seed);

  let maxAbsX = 0.0001;
  let maxAbsY = 0.0001;
  for (let i = 0; i < count; i++) {
    const idx = Math.floor(rnd() * totalPixels) * 2;
    const px = candidates[idx];
    const py = candidates[idx + 1];
    const x = (px - canvas.width / 2) * scale;
    const y = -(py - canvas.height / 2) * scale;
    out[i * 3] = x + (rnd() - 0.5) * jitter;
    out[i * 3 + 1] = y + (rnd() - 0.5) * jitter;
    out[i * 3 + 2] = (rnd() - 0.5) * 0.05;
    if (Math.abs(x) > maxAbsX) maxAbsX = Math.abs(x);
    if (Math.abs(y) > maxAbsY) maxAbsY = Math.abs(y);
  }

  // normalisasi supaya lebar tinta selalu = 1.0 unit, apa pun font/device-nya
  const norm = 0.5 / Math.max(maxAbsX, maxAbsY);
  for (let i = 0; i < count; i++) {
    out[i * 3] *= norm;
    out[i * 3 + 1] *= norm;
    out[i * 3 + 2] *= norm;
  }
  return out;
}

/** Re-sample a shorter array into a longer one (untuk menyamakan jumlah partikel). */
export function resample(src: Float32Array, count: number, seed = 1): Float32Array {
  const srcCount = src.length / 3;
  if (srcCount === count) return src;
  const rnd = mulberry32(seed);
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const j = Math.floor(rnd() * srcCount);
    out[i * 3] = src[j * 3];
    out[i * 3 + 1] = src[j * 3 + 1];
    out[i * 3 + 2] = src[j * 3 + 2];
  }
  return out;
}

export function makeHeartShape2DOutline(steps = 64): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i < steps; i++) {
    const [x, y] = heartCurve((i / steps) * Math.PI * 2);
    pts.push([x / 32, y / 32]);
  }
  return pts;
}
