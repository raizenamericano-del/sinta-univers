# Sinta — You Are My Favorite Universe ♡

Website ulang tahun sinematik & interaktif untuk **Sinta** (3 Januari 2007 — 20 tahun pada 3 Januari 2027).

Bukan website ulang tahun biasa: pengunjung masuk lewat PIN, lalu menelusuri 10 chapter
seperti sebuah film animasi romantis — galaksi hidup, ribuan partikel yang benar-benar
bermorph jadi hati, tulisan, dan tanggal, karakter chibi original, portal hati 3D,
bintang jatuh, kue 20 lilin, dan finale yang menutup seluruh universe.

---

## ✧ Daftar Chapter

| # | Chapter | Isi |
|---|---------|-----|
| 01 | **A Universe Full of Stars** | Layar midnight purple, bintang muncul satu-satu, nebula, kamera menembus galaksi, tiga kalimat pembuka sinematik. |
| 02 | **Star Heart Formation** | Ribuan bintang menyusun hati → berdenyut → meledak → morph jadi `SINTA ♡` → `03.01.2007` → `HAPPY 20TH BIRTHDAY!` (particle morphing sungguhan). |
| 03 | **Constellation of Love** | Langit interaktif: sentuh 19 bintang, garis cahaya membentuk hati + huruf **S**, sparkle mengikuti jari/pointer, pesan penutup saat semua bintang tersentuh. |
| 04 | **A Letter Written in Light** | 5 beat animasi pesan: floating letters, stars-reveal text, floating hearts, shooting star message, moonlight message. |
| 05 | **The Heartbeat Galaxy** | Galaksi berbentuk hati yang berdenyut, debu spiral, planet kecil mengorbit, partikel pink keluar dari pusat hati. |
| 06 | **The Planet of Sinta** | Planet pastel dengan cincin bercahaya, bunga, pohon mini, rumah mungil, bintang mengorbit + chibi duduk di atasnya. Sentuh planet untuk pesan-pesan. |
| 07 | **3D Heart Portal** | Portal hati dari ribuan partikel, glowing rings, camera zoom, light streak, cinematic transition. |
| 08 | **Make a Wish** | Bintang jatuh melintas sambil membawa doa; tombol *MAKE A WISH ♡* memicu ledakan hati. |
| 09 | **The 20th Birthday** | Kue 3D dengan 20 lilin yang menyala satu per satu, chibi muncul dari balik kue, confetti, teks raksasa. |
| 10 | **Favorite Universe** | Semua elemen kembali: hati raksasa, planet, chibi, bintang; kamera menjauh dan universe menutup dengan tombol **REPLAY OUR LITTLE UNIVERSE**. |

PIN masuk: **312007** (divalidasi di server, session httpOnly cookie).

---

## ✧ Stack

- **Next.js 15** (App Router, TypeScript) + **Tailwind CSS**
- **Three.js** + **React Three Fiber** + **@react-three/postprocessing** (bloom, vignette)
- **Framer Motion** untuk tipografi & transisi DOM
- **Web Audio API** untuk seluruh musik & SFX (prosedural, tanpa file audio eksternal)
- Canvas 2D untuk konstelasi, bintang jatuh, dan confetti

### Yang benar-benar diimplementasikan (bukan mockup)

- **Particle morphing nyata** — satu `Points` system berisi ribuan partikel; posisi hasil
  interpolasi antar-bentuk dihitung per-partikel di CPU (stagger acak + easing smoothstep +
  swirl + `explode`), lalu ditulis ke buffer `position`, sementara pembesaran, warna, glow,
  dan flicker dikerjakan shader. Grup partikel teks sengaja tidak berputar penuh supaya
  tulisan selalu menghadap kamera dan tetap terbaca. Bentuk dibangkitkan dari:
  kurva hati parametrik 3D (puffy heart), sampling teks dari canvas 2D (mendukung multi-baris),
  dan galaksi spiral.
- **Custom GLSL shaders**: starfield berkelip, partikel morph, permukaan planet (fbm noise),
  cincin planet, emisi partikel hati.
- **PIN gate server-side**: `POST /api/auth` membandingkan PIN (constant-time), membuat token
  HMAC (`exp.sig`), disimpan sebagai cookie `httpOnly` + `sameSite=lax` + `secure` di production.
  Root page membaca cookie di server untuk memilih PIN screen atau experience. Ada rate-limit
  ringan (8 percobaan / menit / IP).
- **Audio engine prosedural**: pad ambient (progresi chord D–Bm–G–A), arpeggio lonceng,
  drone rendah, "space wind", plus SFX sparkle / heartbeat / shooting star / portal / fanfare.
  Bisa di-mute, diatur volume-nya, disimpan di `localStorage`, dan otomatis pause saat tab disembunyikan.
- **Mobile-first + performance fallback**: jumlah partikel, DPR, dan bloom menyesuaikan
  perangkat (`lib/quality.ts`). Ada **mode tenang** manual dan dukungan `prefers-reduced-motion`.
  Kalau WebGL gagal, ada `CanvasBoundary` dengan langit bintang CSS sebagai fallback.
- **Cleanup**: semua listener, timer, RAF, dan konteks canvas dibersihkan di `useEffect` return.

### Aset

- **Karakter chibi original** (astronaut pastel, 5 pose) dibuat khusus untuk proyek ini dengan
  AI image generation, lalu di-chroma-key menjadi WebP transparan (`public/art/*.webp`,
  skrip pemrosesan: `scripts/chromakey.py`, file mentah di `art/raw/`).
- Karakter pendamping (teddy, kelinci, planet bermata, bintang ceria) digambar sebagai SVG original
  di `components/ui/Companions.tsx`.
- Tidak ada foto, kenangan pribadi, atau aset eksternal pihak ketiga yang digunakan.

---

## ✧ Menjalankan

```bash
npm install
cp .env.example .env.local   # opsional: ganti PIN & secret
npm run dev                  # http://localhost:3000
```

Login: **312007**

### Environment variables

| Nama | Default | Keterangan |
|------|---------|------------|
| `SINTA_PIN` | `312007` | PIN 6 digit untuk membuka universe. |
| `SINTA_SESSION_SECRET` | dev secret | Rahasia HMAC untuk cookie session. **Wajib diganti di production** (min. 32 karakter acak). |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` | Dipakai untuk metadata OG/Twitter. |

### Build & production

```bash
npm run build
npm run start
```

---

## ✧ Deploy ke Vercel

1. Push repo ini ke GitHub.
2. Import project di Vercel (framework terdeteksi otomatis: Next.js). Panduan langkah-langkah
   lengkap + daftar env var ada di [`DEPLOY-VERCEL.md`](./DEPLOY-VERCEL.md).
3. Tambahkan environment variables:
   - `SINTA_PIN` → PIN rahasia
   - `SINTA_SESSION_SECRET` → string acak panjang (`openssl rand -hex 32`)
   - `NEXT_PUBLIC_SITE_URL` → `https://domain-kamu.vercel.app`
4. Deploy. Tidak ada konfigurasi tambahan (`next.config.mjs` sudah siap, `vercel.json` tidak diperlukan).

---

## ✧ Struktur

```
app/
  layout.tsx            metadata, viewport, font stack, globals
  page.tsx              cek session di server → PIN screen atau experience
  api/auth/route.ts     POST (validasi PIN + set cookie), DELETE (logout)
  globals.css           design tokens, glass, glow, animasi CSS
components/
  RootShell.tsx         switch PIN ⇄ experience
  PinGate.tsx           keypad glassmorphism + chibi penjaga portal
  Experience.tsx        state machine chapter, timeline morph, navigasi, confetti
  scenes/               overlay DOM tiap chapter (prologue, morph, constellation, dst.)
  three/                UniverseCanvas (Canvas + kamera), Starfield, Nebula,
                        MorphParticles, HeartGalaxy, SintaPlanet, HeartPortal,
                        BirthdayCake
  ui/                   TopBar, Chibi, Companions, TextReveal, Confetti, CanvasBoundary
lib/
  particles.ts          generator partikel (hati, spiral, starfield, sampling teks)
  audio.ts              mesin audio prosedural
  session.ts            HMAC session cookie + validasi PIN (server)
  quality.ts            deteksi kualitas perangkat & reduced motion
  settings.tsx          context settings (volume, mute, mode tenang)
  texts.ts              seluruh copy naratif
  chapters.ts           urutan chapter
  textures.ts           tekstur nebula & glow prosedural
```

## ✧ Catatan

- Musik tidak autoplay paksa: musik baru mulai setelah pengunjung berinteraksi (menyelesaikan PIN),
  dan selalu bisa dimatikan lewat tombol di kanan atas.
- Semua chapter bisa dilompati lewat menu **⚙ → lompat ke chapter**; panah keyboard ←/→ juga aktif.
- Di perangkat lama, otomatis turun ke profil partikel rendah; mode tenang mematikan animasi dekoratif.

**This universe is not infinite because of its stars. It is special because it was made for Sinta. ♡**
