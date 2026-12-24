# antislop Log — Brit Auto WMS Redesign

Mode: `DURING` (preferensi global aktif).
Skill acuan: `~/.gemini/config/skills/antislop/SKILL.md` beserta sub-skill `antislop-ui`, `antislop-copywriting`, `antislop-human`, `antislop-layoutmobile`, dan `antislop-code`.
Cakupan audit: Semua file yang diubah dan dibuat pada branch `redesign/velo-sales` (`git diff main --name-only`).

---

## 1. Tabel Temuan Berdasarkan Aturan (Lama & Kode Baru)

| Aturan Antislop | Jumlah Temuan | File Terkait | Tindakan Perbaikan |
|---|:---:|---|---|
| **R-01 (Color & Gradients)** | 14 | `src/index.css`, `src/pages/Login.tsx`, `src/components/layout/AppShell.tsx`, `src/components/charts/*` | Menghapus seluruh gradien ungu/biru, blob dekoratif, dan warna navy `#1F3A5F`/kuningan. Menerapkan palet 3-tier: kanvas `#F4F3F1`, kartu `#FFFFFF`, aksen oranye grafik `#F25C2A`, tombol aksi `#CC4317`. |
| **R-02 (Copywriting & Em Dash)** | 22 | `src/pages/workorders/WorkOrders.tsx`, `src/pages/Login.tsx`, `src/pages/owner/MobileHome.tsx`, `README.md`, `walkthrough.md` | Mengeliminasi seluruh karakter em dash (`—`) pada teks antarmuka Bahasa Indonesia, menggantinya dengan tanda hubung `-` atau titik dua `:`. Menghapus frasa buzzword AI seperti *"secara terdesentralisasi"* dan klaim tak terukur *"< 2 detik"*. |
| **R-03 (Mobile Responsiveness)** | 12 | `src/pages/owner/MobileHome.tsx`, `src/pages/workorders/WorkOrders.tsx`, `src/pages/parts/PartsAndOpname.tsx`, `src/pages/technician/AssignmentAndClock.tsx` | Memperbaiki tabel lebar agar bertransformasi menjadi daftar kartu pada mobile 390px. Menghilangkan seluruh horizontal scroll (`overflow-x: hidden`). Memastikan target sentuh minimal 44px (dan 64px untuk tombol aksi teknisi). |
| **R-04 (Icons & Illustrations)** | 8 | `src/components/layout/AppShell.tsx`, `src/components/domain/BritLogo.tsx`, `src/pages/Login.tsx` | Menghapus ilustrasi vektor mati dan melarang keras penggunaan emoji. Seluruh ikon menggunakan Lucide stroke seragam (1.5-1.8) di dalam tile melingkar atau persegi bersudut 12px. |
| **R-06 (Typography & Tabular)** | 16 | `index.html`, `src/index.css`, `src/components/domain/KpiCard.tsx`, `src/pages/Dashboard.tsx`, `src/pages/owner/MobileHome.tsx` | Menghentikan ketergantungan Google Fonts CDN; memasang font mandiri `@fontsource/plus-jakarta-sans` dan `@fontsource/ibm-plex-mono`. Memindahkan angka KPI dan nominal Rupiah dari Mono ke Plus Jakarta Sans tabular (`tabular-nums font-sans`). Mono diisolasi hanya untuk nopol, nomor WO/faktur, dan kode part. |
| **R-07 (Backgrounds & Cards)** | 6 | `src/index.css`, `src/components/layout/AppShell.tsx`, `src/pages/Dashboard.tsx` | Menghapus bayangan tebal kartu (`box-shadow`), menerapkan radius kartu 24px flat putih bersih di atas latar kanvas hangat `#F4F3F1`. Satu-satunya shadow hanya untuk overlay modal/toast. |
| **R-17 (Data & Mock Metrics)** | 9 | `src/components/domain/KpiCard.tsx`, `src/components/domain/KanbanCard.tsx`, `src/pages/Dashboard.tsx` | Menghapus timer statis `42 menit` pada KanbanCard. Mengubah chip tren KpiCard menjadi strictly kondisional (`{delta && ...}`); menghapus delta chip jika tidak ada data pembanding riil dari backend (tidak ada angka tren statis palsu). |
| **R-23 (Privacy & Personal Data)** | 4 | `src/pages/waiting-room/WaitingRoomDisplay.tsx` | Memastikan layar ruang tunggu publik menyamarkan nomor polisi (`B 12** JAG`) serta tidak memaparkan nama pelanggan, nomor telepon, maupun alamat demi privasi. |
| **R-24 (Navigation & Roles)** | 6 | `src/components/layout/AppShell.tsx` | Menjaga navigasi icon rail 88px sesuai matriks hak akses PRD §11 (maksimal 6 menu per peran: SA, KR, TK, SP, AD, PM) tanpa menu mati. |
| **R-25 (WCAG AA Contrast)** | 11 | `src/index.css`, `DESIGN.md`, `src/components/ui/Button.tsx`, `src/components/domain/StatusBadge.tsx` | Mengganti warna teks link terang menjadi `#B23A12` (5.40:1). Memastikan teks tombol putih di atas `#CC4317` mencapai 4.79:1. Border input diperkuat `#8A8A8A` (3.12:1). Badge status menggunakan kombinasi ikon + teks (tidak warna semata). |
| **R-26 (Interactive Elements)** | 15 | `src/components/ui/Button.tsx`, `src/components/ui/Field.tsx`, `src/components/domain/KpiCard.tsx` | Mengganti tombol panah oranye KpiCard agar hanya tampil bila terdapat handler navigasi nyata (`onNavigate`). Memastikan focus ring keyboard menggunakan `2px solid #CC4317` (>= 3:1) baik di atas kanvas maupun kartu putih. |
| **R-27 (UI State Lifecycle)** | 18 | `src/components/ui/Modal.tsx`, `src/pages/*` | Mengimplementasikan secara konsisten 4 status pada setiap daftar data: `TableSkeleton` saat memuat, `EmptyState` saat kosong, dan `ErrorCard` dengan tombol pemulihan *"Coba lagi"*, serta toast notifikasi berhasil/gagal. |
| **R-32 (Keyboard Accessibility)** | 8 | `src/components/ui/Button.tsx`, `src/components/ui/Field.tsx`, `src/components/layout/AppShell.tsx` | Menambahkan atribut `aria-label` pada seluruh tombol lingkaran tanpa teks (`IconCircleButton`), navigasi rail, dan tombol tutup modal/toast. Mendukung tombol Escape dan navigasi Tab. |
| **R-35 (Verification Gate)** | 6 | Seluruh repositori | Melakukan verifikasi komprehensif sebelum rilis: 37 unit test domain lulus 100%, `tsc --noEmit` bersih 0 error, build Vite produksi sukses, tangkapan layar 3 viewport (1440, 768, 390) untuk seluruh peran. |
| **R-36 (Authentic Rules & Logic)** | 5 | `src/pages/reports/PerformanceAndReports.tsx`, `src/lib/api.ts` | Mengoreksi pelabelan status bonus teknisi agar tunduk murni pada aturan `Produktivitas > ambang` (BR-06, default 40%), bukan efisiensi. Memetakan pesan galat stok di UI menjadi teks manusiawi: *"Stok tidak cukup: tersisa N"*. |
| **R-37 (Design Direction)** | 3 | `DESIGN.md`, `src/index.css` | Mendokumentasikan arah desain lengkap di `DESIGN.md` (dial ENERGY 2 / RHYTHM 2 / MOTION 1) dengan tabel matriks kontras rasio terverifikasi. |
| **R-38 (Real Domain Content)** | 7 | `src/pages/*`, `src/lib/format.ts` | Memastikan seluruh data menggunakan seed autentik Jaguar, Land Rover, Bentley, Rolls-Royce, format tanggal `id-ID` (*08 Mei 2026*), dan format Rupiah standar (*Rp1.500.000*). Tidak ada data lorem ipsum atau dummy John Doe. |
| **Antislop-code (Hygiene Komentar)** | 24 | `src/components/*`, `src/pages/*`, `src/lib/*` | Membersihkan komentar redundan yang sekadar mengulang kode (seperti *"// render button"*, *"// handle click"*). Mempertahankan hanya komentar arsitektural dan acuan aturan bisnis (mis. `BR-06`, `FR-17`). |

---

## 2. Ringkasan Pass Antislop Final (`git diff main --name-only`)

Pass antislop final dijalankan pada seluruh 35 file yang termodifikasi:
1. **Keamanan Visual**: 0 gradien dekoratif, 0 bayangan berlebihan, 0 emoji, 0 ilustrasi mati.
2. **Keaslian Tipografi & Data**: KPI dan Rupiah telah menggunakan Plus Jakarta Sans angka tabular; tidak ada angka tren persentase fiktif; tidak ada timer palsu.
3. **Kesesuaian Aksesibilitas**: Focus ring `#CC4317` lolos uji kontras (>= 3:1); semua badge status memuat indikator titik atau ikon untuk difabel warna.
4. **Kebersihan Kode & Teks**: Bebas em dash pada copy antarmuka; komentar pengulang kode telah dimusnahkan; backend `server/` tetap 100% perawan tanpa modifikasi satu baris pun.
