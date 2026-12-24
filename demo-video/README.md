# Brit Auto WMS — Demo Video (Remotion Framework)

Proyek video demo aplikasi **Brit Auto Workshop Management System (WMS)** yang dibangun secara menyeluruh menggunakan framework [Remotion](https://www.remotion.dev) dan mencakup keseluruhan dokumen **Product Requirements Document (PRD) v2.0**.

---

## 1. Alur Storyboard & Cakupan PRD (16 Adegan)

| # | Adegan & Komponen | Cakupan PRD | Durasi | Aset / Mockup Visual |
|---|---|---|---|---|
| 01 | `Scene01Intro` | §1 Ringkasan Eksekutif & Mobil Inggris | 497f (~16.5s) | Brand cards: Jaguar, Land Rover, Bentley, Rolls-Royce |
| 02 | `Scene02Problems` | §2 Latar Belakang & 6 Masalah Excel | 555f (~18.5s) | 6 Problem & Solution Cards (§2 PRD) |
| 03 | `Scene03Roles` | §4 Pengguna & §9 Matriks Hak Akses | 473f (~15.7s) | 6 User Roles (SA, KR, TK, SP, AD, PM) |
| 04 | `Scene04Vehicles` | FR-02 & BR-01 Riwayat Multi-Plat | 458f (~15.2s) | `vehicles_1440.png`, `vehicle_detail_1440.png` |
| 05 | `Scene05WorkOrders` | FR-03, BR-02, BR-08 Wizard WO | 464f (~15.4s) | `wo_new_1440.png`, `work_orders_1440.png` |
| 06 | `Scene06Assignments` | FR-04, FR-05, BR-02 Penugasan & Job Card | 439f (~14.6s) | `assignments_1440.png`, `job_card_print_1440.png` |
| 07 | `Scene07Technician` | FR-05, BR-06, BR-07 Clock Sentuh Teknisi | 409f (~13.6s) | `dashboard_TK_390.png`, `technician_jobs_390.png` (Mobile Frame) |
| 08 | `Scene08WaitingRoom` | FR-06 Layar TV Ruang Tunggu (SSE) | 406f (~13.5s) | `waiting_room_1440.png` (TV Display + Masked Plate) |
| 09 | `Scene09Parts` | FR-07, BR-04, BR-05 Stok & Anti-Negatif | 416f (~13.8s) | `parts_1440.png`, `stock_error_toast.png` |
| 10 | `Scene10Opname` | FR-08, BR-11 Stock Opname Bulanan | 420f (~13.9s) | `opnames_1440.png` & Alur Approval AD/PM |
| 11 | `Scene11Invoices` | FR-09, BR-12 Review & Invoice Snapshot | 402f (~13.3s) | `invoices_1440.png`, `invoice_print_1440.png` |
| 12 | `Scene12Complaints` | FR-10, BR-09 Klasifikasi Garansi | 412f (~13.7s) | `complaints_1440.png` & Logika Garansi/Non-Garansi |
| 13 | `Scene13RemindersTools` | FR-11, FR-16, BR-10 Reminder & Alat | 421f (~14.0s) | `reminders_1440.png`, `tools_1440.png` |
| 14 | `Scene14Kpi` | FR-12, BR-06, BR-07 Kinerja & Bonus | 435f (~14.4s) | `performance_1440.png` & Rumus Produktivitas/Efisiensi |
| 15 | `Scene15OwnerReports` | FR-13, FR-14, FR-17 Pemilik Mobile & Rekap | 433f (~14.4s) | `owner_mobile_390.png`, `reports_1440.png` |
| 16 | `Scene16Outro` | §13 & §15 Kriteria Penerimaan & Arsitektur | 445f (~14.8s) | 4 Metrik Kualitas (9/9 Lolos, 37 Test, WCAG AA, PWA) |

Total Durasi: **6.785 frame** (226 detik / ~3 menit 46 detik pada 30 fps), dengan transisi halus 20 frame per adegan.

---

## 2. Struktur Proyek

```
demo-video/
├── public/
│   ├── audio/                # 16 File Voiceover Narasi Bahasa Indonesia (WAV)
│   └── screenshots/          # Seluruh tangkapan layar UI aplikasi (1440, 768, 390, print)
├── scripts/
│   └── generate-voiceovers.js# Skrip otomasi TTS macOS (say -v Damayanti) + afconvert
├── src/
│   ├── components/
│   │   ├── BrowserFrame.tsx  # Mockup browser desktop dengan URL bar
│   │   ├── MobileFrame.tsx   # Mockup smartphone 390px (Dynamic Island)
│   │   └── SceneHeader.tsx   # Header adegan konsisten (WCAG AA)
│   ├── scenes/
│   │   ├── Scene01Intro.tsx
│   │   ├── Scene02Problems.tsx
│   │   ├── Scene03Roles.tsx
│   │   ├── Scene04Vehicles.tsx
│   │   ├── Scene05WorkOrders.tsx
│   │   ├── Scene06Assignments.tsx
│   │   ├── Scene07Technician.tsx
│   │   ├── Scene08WaitingRoom.tsx
│   │   ├── Scene09Parts.tsx
│   │   ├── Scene10Opname.tsx
│   │   ├── Scene11Invoices.tsx
│   │   ├── Scene12Complaints.tsx
│   │   ├── Scene13RemindersTools.tsx
│   │   ├── Scene14Kpi.tsx
│   │   ├── Scene15OwnerReports.tsx
│   │   └── Scene16Outro.tsx
│   ├── Composition.tsx       # Timeline master menggunakan TransitionSeries
│   ├── Root.tsx              # Root registrasi Remotion
│   ├── constants.ts          # Token warna & typography (Plus Jakarta Sans, IBM Plex Mono)
│   └── voiceover-config.json # Konfigurasi durasi & metadata audio per adegan
└── package.json
```

---

## 3. Cara Menjalankan

### Preview Interaktif di Remotion Studio
```bash
npm run dev
# Atau: npx remotion studio --port 3100
```
Buka `http://localhost:3100` di peramban untuk melihat timeline interaktif, scrub per frame, dan dengarkan voiceover per scene.

### Render Video MP4
```bash
npx remotion render BritAutoDemo out/brit-auto-demo.mp4
```

### Regenerasi Voiceover (Opsional)
```bash
node scripts/generate-voiceovers.js
```
