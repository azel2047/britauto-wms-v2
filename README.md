# Brit Auto WMS — Workshop Management System

Monorepo lengkap aplikasi operasional bengkel spesialis mobil Inggris (Jaguar, Land Rover, Bentley, Rolls-Royce).

## Isi Repositori

- `BritAuto-WMS/` — Aplikasi web fullstack (React + Vite + Tailwind + TanStack Query + Express + SQLite) dengan desain sistem Velo Sales (WCAG AA), 6 peran RBAC (`SA`, `KR`, `TK`, `SP`, `AD`, `PM`), layar TV ruang tunggu publik (SSE, plat tersamar), dan PWA mobile pemilik.
  - `BritAuto-WMS/DESIGN.md` — Dokumentasi 3-tier design tokens dan tabel kontras WCAG AA.
  - `BritAuto-WMS/docs/design/` — File desain lengkap & prototype interaktif (`brit-auto-wms.fig`, `brit-auto-wms.figcraft`, `brit-auto-tokens.json`).
  - `BritAuto-WMS/docs/brit-auto-demo.mp4` — Video demo lengkap 16 adegan (PRD v2.0) dengan narasi Bahasa Indonesia.
  - `BritAuto-WMS/docs/redesign-screenshots/` — Tangkapan layar UI pada viewport 1440px, 768px, dan 390px.
- `demo-video/` — Source code Remotion (16 adegan + voiceover Bahasa Indonesia) untuk merender ulang video demo.

## Cara Menjalankan Aplikasi

### Mode Lokal (Dev)

```bash
cd BritAuto-WMS
npm install --legacy-peer-deps
npm run dev
```

### Mode Docker Compose (Ringan & Produksi)

```bash
cp .env.example .env
# Edit JWT_SECRET di .env sebelum produksi
docker compose up -d --build
```

Buka `http://localhost:3000` (layar TV publik: `http://localhost:3000/waiting-room`).
Akun demo (sandi `Brit2026!`): `sari` (SA), `hasan` (KR), `andi`/`budi`/`candra`/`dedi` (TK), `spare` (SP), `admin` (AD), `agus` (PM).

## Cara Preview / Render Video Demo

```bash
cd demo-video
npm install --legacy-peer-deps
npm run dev
# atau render MP4:
npx remotion render BritAutoDemo out/brit-auto-demo.mp4
```

## Sinkron & Push dari Windows (via Server `s3`)

Jika tidak bisa `git push` langsung dari server `s3`, bungkus file yang berubah di server lalu tarik dan push dari PowerShell Windows:

### 1. Bungkus File Perubahan di Server `s3`

```bash
cd /home/aria/project/britauto-wms-v2
{ git diff --name-only; git ls-files --others --exclude-standard; } | sort -u | tar -czf /tmp/britauto-changes.tar.gz -T -
```

### 2. Tarik, Commit, dan Push di PowerShell Windows

```powershell
cd E:\_test
git clone https://github.com/azel2047/britauto-wms-v2.git
scp s3:/tmp/britauto-changes.tar.gz .
tar -xzf britauto-changes.tar.gz -C britauto-wms-v2

cd britauto-wms-v2
git status
git add -A
git commit -m "feat: update Brit Auto WMS"
git push origin main
```

### 3. Hapus File Sementara & Sinkronkan Server `s3`

```powershell
cd E:\_test
Remove-Item -Recurse -Force .\britauto-wms-v2, .\britauto-changes.tar.gz
ssh s3 "rm -f /tmp/britauto-changes.tar.gz"

# Opsional: rapikan git status di server agar mengikuti origin/main (_ref/, node_modules/, *.db tetap aman)
ssh s3 "cd /home/aria/project/britauto-wms-v2 && git fetch origin && git reset --hard origin/main"
```
