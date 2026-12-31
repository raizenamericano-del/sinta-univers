# Deploy ke Vercel — panduan cepat

## 1. Isi Environment Variables (WAJIB)
Di dashboard Vercel → **Project → Settings → Environment Variables**, tambahkan:

| Key | Value | Catatan |
| --- | --- | --- |
| `SINTA_PIN` | `312007` | PIN 6 angka pembuka universe (bebas diganti) |
| `SINTA_SESSION_SECRET` | string acak ≥ 32 karakter | dipakai untuk tanda tangan HMAC cookie sesi |

Cara cepat bikin secret acak (jalankan di terminal):

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Kalau `SINTA_SESSION_SECRET` tidak diisi, build tetap jalan tapi cookie sesi pakai fallback
internal — sebaiknya tetap diisi supaya tokennya unik untuk situsmu.

## 2. Upload / import
Dua cara, pilih salah satu:

**A. Drag & drop (paling cepat)**
1. Extract `sinta-universe-vercel.zip`.
2. Buka <https://vercel.com/new> → tab **Deploy** → drag folder hasil extract (atau zip-nya).
3. Tambahkan env var di langkah konfigurasi sebelum klik Deploy.

**B. Via GitHub (disarankan, biar gampang update)**
```bash
cd sinta-universe
git init -b main && git add -A && git commit -m "Sinta Universe"
gh repo create sinta-universe --private --source=. --push
```
Lalu di Vercel: **Add New → Project → Import Git Repository → sinta-universe**.
Next.js terdeteksi otomatis, tidak perlu ubah Build Command / Output Directory.

## 3. Setelah deploy
- Buka domain `*.vercel.app` → muncul layar PIN → masukkan `312007`.
- Sesi berlaku 12 jam (cookie `httpOnly`), jadi besoknya akan diminta PIN lagi.
- Musik butuh satu klik/tap dulu (kebijakan autoplay browser) — tombol ♪ di kanan atas.
- Tombol ⚙ di kanan atas untuk lompat antar chapter (10 chapter) saat testing.

## 4. Catatan teknis
- Node runtime: Vercel default (18/20/22) — proyek ini minta Node ≥ 20 lewat `engines`.
- `.npmrc` sudah berisi `legacy-peer-deps=true` supaya `npm install` di Vercel tidak
  gagal karena peer dependency `three` ↔ `@react-three/fiber` ↔ React 19.
- `art/raw/*.png` (sumber gambar 5 MB) sengaja tidak ikut di zip; yang dipakai hanya
  `public/art/*.webp`. Kalau mau ikut, salin dari workspace.
- Kalau mau PIN berbeda, ubah `SINTA_PIN` lalu **Redeploy** (env var dibaca saat build).
