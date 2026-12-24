# Brit Auto WMS — Workshop Management System

**Brit Auto WMS** adalah sistem manajemen bengkel terintegrasi (*Workshop Management System*) khusus spesialis mobil mewah asal Inggris (**Jaguar, Land Rover, Bentley, Rolls-Royce**). Aplikasi ini mendigitalkan seluruh alur kerja operasional mulai dari penerimaan kendaraan & riwayat pergantian nomor polisi, manajemen Work Order (WO), penugasan teknisi, pencatatan jam kerja aktual (*clock on/off*), layar ruang tunggu pelanggan *real-time* (SSE), kontrol stok & *stock opname* suku cadang, faktur (*snapshot harga*), garansi & pengaduan, kalkulasi KPI & bonus teknisi, hingga laporan keuangan dan dasbor *mobile* (PWA) untuk pemilik.

---

## Cara Menjalankan

### 1. Pemasangan Dependensi (Install)
```bash
npm install --legacy-peer-deps
```
*(Gunakan bendera `--legacy-peer-deps` untuk keselarasan peer dependency plugin)*

### 2. Mode Pengembangan (Dev)
```bash
npm run dev
```
Server Express + Vite berjalan pada **http://localhost:3000**.

### 3. Database & Seeding (Seed)
Aplikasi secara otomatis membuat file SQLite `brit-auto.db` dan menjalankan *seeding* seluruh akun demo, master tarif, data kendaraan, suku cadang, dan riwayat WO saat pertama kali dijalankan. Untuk mengulang seed dari awal:
```bash
rm -f brit-auto.db*
npm run dev
```

### 4. Kompilasi & Pratinjau Produksi (Build & Preview)
```bash
npm run build
npm run preview
```
Output produksi tersimpan di direktori `dist/` dengan aset font `@fontsource` dan Service Worker PWA mandiri.

### 5. Pengujian Unit & Tipe (Test & Lint)
```bash
npm test            # 37 unit test domain murni (100% line coverage)
npx tsc --noEmit    # TypeScript strict check (0 error)
```

---

## Akun Demo (Semua Kata Sandi: `Brit2026!`)

Tersedia tombol pintas pemilihan akun instan di halaman login (`/login`):

| Peran | Kode | Username | Nama Lengkap | Hak Akses Utama |
|---|---|---|---|---|
| **Pemilik (Owner)** | `PM` | `agus` | Agus Darmawan | Akses penuh, Dasbor Mobile Owner (`/owner/mobile`), Laporan Bulanan, Ambang Bonus KPI |
| **Admin** | `AD` | `admin` | Rina Kartika | Akses penuh operasional, Faktur, Pengeluaran, Master Tarif & Pengguna, Audit Log |
| **Service Advisor** | `SA` | `sari` | Sari Wulandari | Penerimaan & WO baru, Riwayat Nopol Kendaraan, Komplain & Garansi, Pengingat Servis |
| **Kepala Regu** | `KR` | `hasan` | Hasan Basri | Papan Penugasan Teknisi (*Assignment Board*), Pemantauan Jam Kerja, Inventaris Alat |
| **Teknisi Senior** | `TK` | `andi` | Andi Pratama | Pekerjaan Saya (*Clock On / Pause / Clock Off* layar sentuh 64px) |
| **Teknisi** | `TK` | `budi` | Budi Santoso | Pekerjaan Saya (*Clock On / Pause / Clock Off*) |
| **Teknisi** | `TK` | `candra` | Candra Wijaya | Pekerjaan Saya (*Clock On / Pause / Clock Off*) |
| **Teknisi Junior** | `TK` | `dedi` | Dedi Kurniawan | Pekerjaan Saya (*Clock On / Pause / Clock Off*) |
| **Petugas Suku Cadang** | `SP` | `spare` | Hendra Wijaya | Katalog Suku Cadang, Pengeluaran Part ke WO, Penerimaan Stok, Stock Opname |

---

## Skenario Kriteria Penerimaan (PRD §15)

1. **Otentikasi & RBAC Enam Peran (PRD §15.1)**:
   - Masuk dengan masing-masing akun di halaman `/login`. Menu navigasi icon rail 88px otomatis menyesuaikan hak akses per peran. Akses tidak sah diblokir dengan `403 AKSES_DITOLAK` dan tercatat di `/audit-logs`.
2. **Pencarian Riwayat Nomor Polisi (PRD §15.2, BR-01, BR-02)**:
   - Buka menu **Kendaraan** (`/vehicles`) dan ketik nopol lama **`B 128 XL`**. Sistem menemukan Range Rover Autobiography yang kini bernopol **`B 21 XL`** lengkap dengan riwayat pergantiannya.
3. **Alur Work Order & Ruang Tunggu Real-Time (PRD §15.3)**:
   - Pembuatan WO di `/work-orders/new` (SA) → Penugasan di `/assignments` (KR) → Clock on di `/my-jobs` (TK) → Status di `/waiting-room` berpindah real-time via Server-Sent Events tanpa memaparkan data pribadi pelanggan.
4. **Kontrol Stok Suku Cadang (PRD §15.4, BR-04, BR-05)**:
   - Di tab Part detail WO (`/work-orders/:id`), pengeluaran melebihi stok ditolak dengan notifikasi *"Stok tidak cukup: tersisa N"*. Pengeluaran normal memotong stok dan memicu notifikasi bila mencapai batas minimum.
5. **Penutupan WO & Faktur Snapshot (PRD §15.5, BR-12)**:
   - WO tidak dapat ditutup jika ada pekerjaan belum `SELESAI` atau tanpa checklist part. Setelah tuntas dan diperiksa SA, faktur otomatis terbit dengan snapshot tarif permanen.
6. **Klasifikasi Komplain & Garansi (PRD §15.6, BR-09)**:
   - Pendaftaran komplain pada kendaraan dalam masa garansi aktif dengan komponen yang sama otomatis terklasifikasi sebagai **GARANSI** (jasa Rp0, part Rp0).
7. **Kinerja Teknisi & Ambang Bonus (PRD §15.7, BR-06, BR-07)**:
   - Buka `/performance`: menampilkan jam produktif, jam tersedia, persentase produktivitas, efisiensi waktu, dan status kelayakan bonus jika produktivitas > ambang (BR-06, default 40%).
8. **Dasbor Mobile Pemilik (PRD §15.8, FR-17)**:
   - Buka `/owner/mobile` pada viewport 390px: bebas scroll horizontal, memuat 6 komponen wajib FR-17 (WO aktif, selesai hari ini, pendapatan bulan ini, perlu perhatian, daftar WO aktif, dan 4 tombol navigasi bawah).
9. **Kualitas & Penanganan Status UI (PRD §15.9)**:
   - Bebas dari console error pada alur utama. Setiap daftar memiliki status pemuatan (*skeleton*), status kosong (*empty*), dan penanganan galat (*error card*) dengan tombol pemulihan *"Coba lagi"*.

---

## Arsitektur Teknis

- **Domain Layer (`server/domain/src/*`)**: Fungsi murni (*pure TypeScript*) tanpa dependensi basis data atau pustaka luar untuk kalkulasi aturan bisnis bengkel.
- **Backend (`server.ts`, `server/routes/api.ts`, `server/services/*`)**: Express + SQLite (`better-sqlite3` dalam mode WAL) + Server-Sent Events (`/api/events`) + Gemini API untuk wawasan eksekutif.
- **Frontend (`src/*`)**: React 19 + TypeScript + Tailwind CSS v4 + TanStack Query + Vite PWA + `@fontsource/plus-jakarta-sans` & `@fontsource/ibm-plex-mono`.
