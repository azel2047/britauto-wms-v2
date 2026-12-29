import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  Car,
  ClipboardList,
  Wrench,
  Package,
  FileText,
  BarChart3,
  Tv,
  ShieldCheck,
  Clock,
  CheckCircle2,
  Cpu,
  Gauge,
  Cog,
  Sparkles,
  ChevronDown,
  MapPin,
  CalendarClock,
} from 'lucide-react';
import { apiFetch } from '../lib/api';
import { useAuth } from '../lib/auth';
import { BritLogo } from '../components/domain/BritLogo';
import { Button } from '../components/ui/Button';
import { Card, CardHeader } from '../components/ui/Surface';
import { PlateChip, StatusBadge, getWorkOrderRailClass } from '../components/domain/StatusBadge';
import { CarBay3D } from '../components/domain/CarBay3D';
import { Reveal } from '../components/ui/Reveal';
import { ScrollProgressBar } from '../components/ui/ScrollProgressBar';
import { InfiniteGridBg } from '../components/ui/InfiniteGridBg';

const MARQUES = ['Jaguar', 'Land Rover', 'Bentley', 'Rolls-Royce'];

const STATS = [
  { value: '4.500+', label: 'Unit Tertangani' },
  { value: '15+ Thn', label: 'Pengalaman Spesialis' },
  { value: '6 Peran', label: 'Hak Akses RBAC' },
  { value: '90 Hari', label: 'Garansi Servis' },
];

const GALLERY_ITEMS = [
  {
    src: '/gallery/1.jpg',
    marque: 'Range Rover',
    models: 'SE P440e · L405 · L460',
    title: 'Inspeksi Presisi & Kalibrasi Suspensi',
  },
  {
    src: '/gallery/2.jpg',
    marque: 'Jaguar',
    models: 'F-Pace · XF · XJ · F-Type',
    title: 'Diagnosa ECU & Kelistrikan Modern',
  },
  {
    src: '/gallery/3.jpg',
    marque: 'Bentley',
    models: 'Continental GT · Bentayga · Flying Spur',
    title: 'Perawatan Mesin & Drivetrain',
  },
  {
    src: '/gallery/4.jpg',
    marque: 'Rolls-Royce',
    models: 'Ghost · Cullinan · Phantom · Wraith',
    title: 'Quality Control & Detail Akhir',
  },
];

const SCROLL_STAGES = [
  {
    step: '01',
    title: 'Bodi & Eksterior',
    desc: 'Inspeksi menyeluruh panel bodi, pintu, kaca, bumper, dan lampu untuk dokumentasi kondisi masuk yang akurat.',
    range: '0% — 25%',
  },
  {
    step: '02',
    title: 'Rangka, Roda & Rem',
    desc: 'Pemeriksaan sasis tangga, per suspensi, as roda, velg, serta ketebalan cakram dan kaliper rem depan.',
    range: '25% — 55%',
  },
  {
    step: '03',
    title: 'Blok Mesin & Transmisi',
    desc: 'Analisa blok mesin 4-silinder, radiator, kipas pendingin, serta rumah transmisi dan kelistrikan aki.',
    range: '55% — 80%',
  },
  {
    step: '04',
    title: 'Komponen Internal & QC',
    desc: 'Detail piston, stang seher, kruk as, hingga roda gigi transmisi terhubung langsung dengan permintaan spare part di WO.',
    range: '80% — 100%',
  },
];

const SERVICES = [
  {
    icon: Wrench,
    title: 'Servis Berkala & Tune-Up',
    desc: 'Perawatan rutin sesuai jadwal pabrikan dengan oli dan filter standar kendaraan Eropa & Inggris.',
  },
  {
    icon: Cpu,
    title: 'Diagnosa ECU & Kelistrikan',
    desc: 'Pemindaian modul elektronik, sensor mesin, sistem pengisian, dan troubleshooting wiring presisi.',
  },
  {
    icon: Gauge,
    title: 'Air Suspension & Kaki-Kaki',
    desc: 'Perbaikan kompresor suspensi udara, shock absorber, bushing, arm, dan sistem pengereman.',
  },
  {
    icon: Cog,
    title: 'Transmisi & Drivetrain',
    desc: 'Servis transmisi otomatis, penggantian oli ATF/gardan, serta pemeriksaan kopel dan diferensial.',
  },
  {
    icon: Car,
    title: 'Overhaul Mesin',
    desc: 'Rekondisi blok silinder, piston, gasket, dan sistem pendingin dengan pencatatan jam kerja terukur.',
  },
  {
    icon: Sparkles,
    title: 'QC Akhir & Garansi',
    desc: 'Pengecekan kualitas berlapis oleh Service Advisor sebelum serah terima, lengkap dengan garansi tertulis.',
  },
];

const WORKFLOW_STEPS = [
  { step: '01', title: 'Penerimaan Unit', desc: 'Catat keluhan, odometer, dan foto awal kendaraan. Plat lama & baru tetap terhubung.' },
  { step: '02', title: 'Diagnosa & Penugasan', desc: 'Kepala regu menugaskan teknisi spesialis sesuai beban bay dan estimasi jam kerja.' },
  { step: '03', title: 'Pengerjaan & Part', desc: 'Clock on/off real-time dengan permintaan suku cadang terintegrasi langsung ke gudang.' },
  { step: '04', title: 'QC & Faktur Snapshot', desc: 'Pemeriksaan akhir SA, penguncian harga faktur, aktivasi garansi, dan pengingat servis.' },
];

const FEATURES = [
  {
    icon: Car,
    title: 'Riwayat Nomor Polisi Utuh',
    desc: 'Cari kendaraan dengan plat lama atau baru tanpa kehilangan riwayat servis, klaim garansi, dan odometer.',
  },
  {
    icon: ClipboardList,
    title: 'Work Order Terstruktur',
    desc: 'Alur status jelas dari penerimaan, penugasan, pengerjaan, pemeriksaan SA, hingga siap diambil pelanggan.',
  },
  {
    icon: Wrench,
    title: 'Clock On / Off Teknisi',
    desc: 'Pencatatan jam kerja aktual langsung dari perangkat bengkel dengan jeda tunggu spare part otomatis.',
  },
  {
    icon: Package,
    title: 'Kontrol Stok & Opname',
    desc: 'Pengeluaran part langsung memotong stok, peringatan batas minimum otomatis, serta alur persetujuan opname.',
  },
  {
    icon: FileText,
    title: 'Faktur Snapshot & Garansi',
    desc: 'Tarif jasa dan harga part terkunci saat faktur terbit. Komplain dalam masa garansi terklasifikasi otomatis.',
  },
  {
    icon: BarChart3,
    title: 'KPI Teknisi & Laporan',
    desc: 'Hitung produktivitas, efisiensi waktu standar, kelayakan bonus, dan rekap bulanan secara real-time.',
  },
];

const ROLES = [
  { code: 'SA', name: 'Service Advisor', desc: 'Penerimaan unit, WO, faktur, pengingat, dan komplain.' },
  { code: 'KR', name: 'Kepala Regu', desc: 'Papan penugasan teknisi, pantau jam kerja, dan alat.' },
  { code: 'TK', name: 'Teknisi', desc: 'Eksekusi pekerjaan harian dengan tombol clock on/off.' },
  { code: 'SP', name: 'Spare Part', desc: 'Katalog suku cadang, pengeluaran WO, dan stock opname.' },
  { code: 'AD', name: 'Admin', desc: 'Master tarif, akun pengguna, pengeluaran, dan audit log.' },
  { code: 'PM', name: 'Pemilik', desc: 'Dasbor ringkasan eksekutif, kinerja KPI, dan persetujuan.' },
];

const FAQS = [
  {
    q: 'Apakah riwayat kendaraan tetap tersimpan jika plat nomor berganti?',
    a: 'Ya. Sistem menyimpan relasi plat lama dan plat baru pada satu ID kendaraan sehingga seluruh riwayat Work Order, faktur, odometer, dan garansi tetap utuh.',
  },
  {
    q: 'Apakah layar ruang tunggu menampilkan data pribadi pelanggan?',
    a: 'Tidak. Layar TV ruang tunggu hanya menampilkan nomor polisi yang disamarkan, merk/model kendaraan, nomor WO, dan status pengerjaan sesuai prinsip perlindungan data.',
  },
  {
    q: 'Bisakah model 3D diputar dan dibongkar manual?',
    a: 'Bisa. Selain mengikuti progres scroll secara otomatis di halaman utama, kamu juga bisa drag 360°, zoom dengan scroll mouse, klik komponen, atau geser tuas bongkar kapan saja.',
  },
  {
    q: 'Apakah invoice yang sudah terbit bisa berubah jika tarif master diubah?',
    a: 'Tidak. Brit Auto WMS memakai sistem Faktur Snapshot yang mengunci harga jasa dan suku cadang pada saat invoice diterbitkan.',
  },
];

export const LandingPage: React.FC = () => {
  const { user } = useAuth();
  const galleryScrollRef = useRef<HTMLDivElement>(null);
  const scrollSectionRef = useRef<HTMLDivElement>(null);
  const manualJumpUntilRef = useRef(0);
  const [scrollExplode, setScrollExplode] = useState(0);
  const [activeStage, setActiveStage] = useState(0);
  const [activeSlide, setActiveSlide] = useState(0);
  const [galleryProgress, setGalleryProgress] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const { data: queue } = useQuery<{ updatedAt: string; items: any[] }>({
    queryKey: ['public-landing-queue'],
    queryFn: () => apiFetch('/public/waiting-room'),
    refetchInterval: 15000,
    retry: 0,
  });

  useEffect(() => {
    let rafId = 0;
    const update = () => {
      rafId = 0;
      // 1) Scroll-driven full-screen Car Showcase (#galeri)
      const gal = galleryScrollRef.current;
      if (gal) {
        const rect = gal.getBoundingClientRect();
        const scrollable = Math.max(1, gal.offsetHeight - window.innerHeight);
        const raw = Math.min(1, Math.max(0, -rect.top / scrollable));
        const pct = Math.round(raw * 100) / 100;
        const slide = Math.min(GALLERY_ITEMS.length - 1, Math.floor(raw * GALLERY_ITEMS.length));
        setGalleryProgress(prev => (Math.abs(prev - pct) >= 0.01 ? pct : prev));
        setActiveSlide(prev => (prev !== slide ? slide : prev));
      }

      // 2) Scroll-driven pinned 3D CarBay3D (#bay3d)
      const el = scrollSectionRef.current;
      if (el && performance.now() > manualJumpUntilRef.current) {
        const rect = el.getBoundingClientRect();
        const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
        const raw = Math.min(1, Math.max(0, -rect.top / scrollable));
        const eased = raw * raw * (3 - 2 * raw);
        const pct = Math.round(eased * 100);
        const stage = Math.min(SCROLL_STAGES.length - 1, Math.floor(eased * SCROLL_STAGES.length));
        setScrollExplode(prev => (prev !== pct ? pct : prev));
        setActiveStage(prev => (prev !== stage ? stage : prev));
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const liveItems = Array.isArray(queue?.items) ? queue.items.slice(0, 5) : [];

  return (
    <div className="min-h-screen bg-[var(--ba-canvas)] text-[var(--ba-ink)] flex flex-col">
      <ScrollProgressBar />

      {/* Navbar */}
      <header className="sticky top-0 z-40 h-14 bg-[var(--ba-surface)]/95 backdrop-blur-[4px] border-b border-[var(--ba-border)]">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
          <Link to="/" className="shrink-0">
            <BritLogo size={28} showText={true} subtitle="Workshop WMS" />
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-[13px] font-medium text-[var(--ba-ink-secondary)]">
            <a href="#bay3d" className="hover:text-[var(--ba-ink)] transition-colors">
              Model 3D
            </a>
            <a href="#layanan" className="hover:text-[var(--ba-ink)] transition-colors">
              Layanan
            </a>
            <a href="#fitur" className="hover:text-[var(--ba-ink)] transition-colors">
              Modul
            </a>
            <a href="#peran" className="hover:text-[var(--ba-ink)] transition-colors">
              Peran
            </a>
            <a href="#faq" className="hover:text-[var(--ba-ink)] transition-colors">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <Link to="/waiting-room" className="hidden sm:inline-flex">
              <Button variant="secondary" size="sm" icon={Tv}>
                Layar TV
              </Button>
            </Link>
            <Link to={user ? '/dashboard' : '/login'}>
              <Button variant="primary" size="sm" trailingIcon={ArrowRight}>
                {user ? 'Dashboard' : 'Masuk'}
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero — Commanding full-viewport with mouse-reveal InfiniteGridBg */}
        <InfiniteGridBg className="border-b border-[var(--ba-border)] bg-[var(--ba-canvas)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 min-h-[calc(100vh-56px)] py-14 lg:py-20 flex items-center">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center w-full">
              <Reveal className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2.5 px-3 py-1 rounded-full bg-[var(--ba-surface)] border border-[var(--ba-border)] text-[12px] font-semibold text-[var(--ba-ink-secondary)] shadow-xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--ba-accent)]" />
                  <span>Workshop Management System · Mobil Inggris</span>
                </div>

                <h1 className="text-[36px] sm:text-[50px] lg:text-[58px] font-bold text-[var(--ba-ink)] leading-[1.08] tracking-[-0.025em]">
                  Kendali penuh operasional bengkel{' '}
                  <span className="text-[var(--ba-primary-text)]">dalam satu sistem.</span>
                </h1>

                <p className="text-[15.5px] sm:text-[17px] text-[var(--ba-ink-secondary)] leading-relaxed max-w-xl">
                  Dari penerimaan unit, alur Work Order, jam kerja teknisi, stok suku cadang,
                  hingga faktur snapshot — dirancang khusus untuk Jaguar, Land Rover, Bentley, dan
                  Rolls-Royce.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link to={user ? '/dashboard' : '/login'}>
                    <Button variant="primary" size="lg" trailingIcon={ArrowRight}>
                      {user ? 'Buka Dashboard' : 'Masuk ke Sistem'}
                    </Button>
                  </Link>
                  <a href="#bay3d">
                    <Button variant="secondary" size="lg">
                      Eksplor Model 3D
                    </Button>
                  </a>
                  <Link to="/waiting-room">
                    <Button variant="secondary" size="lg" icon={Tv}>
                      Layar TV
                    </Button>
                  </Link>
                </div>

                <div className="pt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-[12.5px] font-medium text-[var(--ba-ink-muted)] border-t border-[var(--ba-border-subtle)]">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[var(--ba-success)]" />
                    6 Peran RBAC
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-[var(--ba-primary)]" />
                    Antrean Real-Time
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[var(--ba-success)]" />
                    Plat Tersamar (UU PDP)
                  </span>
                </div>
              </Reveal>

              {/* Live Public Queue Panel */}
              <Reveal delay={100} className="lg:col-span-5">
                <Card padding="none" className="shadow-sm border-[var(--ba-border)]">
                  <CardHeader
                    title="Antrean Servis Live"
                    subtitle="Status publik tersamar real-time"
                    action={
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[var(--ba-success-bg)] text-[var(--ba-success)] text-[11px] font-semibold">
                        <span className="w-1.5 h-1.5 rounded-full bg-[var(--ba-success)] animate-pulse" />
                        Live
                      </span>
                    }
                  />

                  {liveItems.length === 0 ? (
                    <div className="p-8 text-center text-[13px] text-[var(--ba-ink-muted)]">
                      Belum ada antrean aktif saat ini.
                    </div>
                  ) : (
                    <div className="divide-y divide-[var(--ba-border-subtle)]">
                      {liveItems.map(item => (
                        <div
                          key={item.id}
                          className={`px-4 py-3 flex items-center justify-between gap-3 hover:bg-[var(--ba-inset)]/40 transition-colors ${getWorkOrderRailClass(item.status)}`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <PlateChip plate={item.plateMasked} />
                            <div className="min-w-0">
                              <div className="text-[13px] font-semibold text-[var(--ba-ink)] truncate">
                                {item.brand} {item.model}
                              </div>
                              <div className="text-[11px] font-mono text-[var(--ba-ink-muted)] tabular-nums">
                                {item.woNumber}
                              </div>
                            </div>
                          </div>
                          <StatusBadge status={item.status} kind="wo" />
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="px-4 py-3 bg-[var(--ba-inset)]/60 border-t border-[var(--ba-border-subtle)] flex items-center justify-between text-[12px]">
                    <span className="text-[var(--ba-ink-muted)]">Diperbarui otomatis (SSE)</span>
                    <Link
                      to="/waiting-room"
                      className="font-semibold text-[var(--ba-primary-text)] hover:underline inline-flex items-center gap-1"
                    >
                      Layar penuh
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </Card>
              </Reveal>
            </div>
          </div>
        </InfiniteGridBg>

        {/* Supported Marques & Stats Strip */}
        <section className="border-y border-[var(--ba-border)] bg-[var(--ba-surface)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-wrap items-center justify-between gap-6">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--ba-ink-muted)]">
                Spesialis
              </span>
              {MARQUES.map(m => (
                <span key={m} className="text-[14px] font-semibold text-[var(--ba-ink)]">
                  {m}
                </span>
              ))}
            </div>
            <div className="grid grid-cols-2 sm:flex items-center gap-x-8 gap-y-2">
              {STATS.map(s => (
                <div key={s.label} className="flex items-baseline gap-2">
                  <span className="text-[16px] font-bold text-[var(--ba-primary-text)] tabular-nums">
                    {s.value}
                  </span>
                  <span className="text-[11.5px] text-[var(--ba-ink-muted)]">{s.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* PINNED FULL-SCREEN Scroll-Driven Real Car Showcase (ala nxctf-site-main) */}
        <section
          id="galeri"
          ref={galleryScrollRef}
          className="relative w-full h-[320vh] bg-[var(--ba-ink)]"
        >
          <div className="sticky top-0 h-screen w-full overflow-hidden">
            {GALLERY_ITEMS.map((item, idx) => {
              const isActive = idx === activeSlide;
              return (
                <div
                  key={item.src}
                  className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                    isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                  }`}
                >
                  <img
                    src={item.src}
                    alt={item.marque}
                    className={`w-full h-full object-cover object-center transition-transform duration-[1200ms] ease-out ${
                      isActive ? 'scale-[1.05]' : 'scale-100'
                    }`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/25" />
                </div>
              );
            })}

            {/* Top subtle scroll indicator */}
            <div className="absolute top-18 right-4 sm:right-6 z-20 font-mono text-[11px] font-semibold text-white/75 tracking-widest uppercase">
              0{activeSlide + 1} / 0{GALLERY_ITEMS.length}
            </div>

            {/* Bottom overlay info & scroll progress marque bar */}
            <div className="relative z-20 max-w-7xl mx-auto h-full px-4 sm:px-6 pb-10 flex flex-col justify-end gap-5">
              <div className="text-white space-y-1.5 max-w-2xl">
                <div className="font-mono text-[12px] font-semibold uppercase tracking-[0.14em] text-[var(--ba-accent)]">
                  {GALLERY_ITEMS[activeSlide].models}
                </div>
                <h2 className="text-[36px] sm:text-[52px] lg:text-[64px] font-bold !text-white tracking-tight leading-none">
                  {GALLERY_ITEMS[activeSlide].marque}
                </h2>
                <p className="text-[14.5px] sm:text-[16px] text-white/80 pt-1">
                  {GALLERY_ITEMS[activeSlide].title}
                </p>
              </div>

              <div className="space-y-2.5 border-t border-white/20 pt-4">
                <div className="w-full h-[2px] bg-white/20 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[var(--ba-accent)] transition-[width] duration-100 ease-out"
                    style={{ width: `${Math.max(4, Math.round(galleryProgress * 100))}%` }}
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-5">
                    {GALLERY_ITEMS.map((item, idx) => (
                      <span
                        key={item.marque}
                        className={`text-[13px] font-semibold transition-colors ${
                          idx === activeSlide ? 'text-white' : 'text-white/45'
                        }`}
                      >
                        {item.marque}
                      </span>
                    ))}
                  </div>
                  <span className="text-[11px] font-mono uppercase tracking-[0.08em] text-white/60">
                    Scroll untuk mengganti unit ↓
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FULL-WIDTH PINNED Scrollytelling 3D CarBay3D Section */}
        <section id="bay3d" ref={scrollSectionRef} className="lg:h-[260vh] relative">
          <div className="lg:sticky lg:top-0 lg:h-screen flex flex-col justify-center max-w-[1400px] mx-auto w-full px-4 sm:px-6 lg:px-10 pt-16 pb-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5 min-w-0">
                <h2 className="text-[20px] sm:text-[24px] font-bold text-[var(--ba-ink)] tracking-tight leading-tight">
                  Inspeksi Bay 3D Interaktif
                </h2>
                <span className="text-[12.5px] text-[var(--ba-ink-muted)] hidden sm:inline">
                  Scroll untuk membongkar struktur kendaraan
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {SCROLL_STAGES.map((stage, idx) => {
                  const isActive = idx === activeStage;
                  return (
                    <button
                      key={stage.step}
                      type="button"
                      onClick={() => {
                        manualJumpUntilRef.current = performance.now() + 750;
                        setActiveStage(idx);
                        const targets = [0, 40, 72, 100];
                        setScrollExplode(targets[idx] ?? 0);
                        const el = scrollSectionRef.current;
                        if (el) {
                          const top = el.getBoundingClientRect().top + window.scrollY;
                          const scrollable = Math.max(0, el.offsetHeight - window.innerHeight);
                          const fraction = idx / (SCROLL_STAGES.length - 1);
                          window.scrollTo({
                            top: top + scrollable * fraction,
                            behavior: 'smooth',
                          });
                        }
                      }}
                      className={`px-2.5 py-1 rounded-[6px] border text-[11.5px] font-semibold transition-all duration-200 cursor-pointer ${
                        isActive
                          ? 'bg-[var(--ba-ink)] text-white border-[var(--ba-ink)] shadow-xs'
                          : 'bg-[var(--ba-surface)] text-[var(--ba-ink-secondary)] border-[var(--ba-border)] hover:border-[var(--ba-border-strong)]'
                      }`}
                    >
                      {stage.step} · {stage.title}
                    </button>
                  );
                })}
              </div>
            </div>

            <CarBay3D
              large
              label={`Range Rover L405 — ${SCROLL_STAGES[activeStage].title} (${scrollExplode}%)`}
              activeZones={['mesin', 'rem', 'listrik']}
              externalExplode={scrollExplode}
            />

            <div className="rounded-[8px] border border-[var(--ba-border)] bg-[var(--ba-surface)] px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-[12.5px]">
              <span className="font-semibold text-[var(--ba-ink)]">
                Tahap {SCROLL_STAGES[activeStage].step}: {SCROLL_STAGES[activeStage].title}
              </span>
              <span className="text-[var(--ba-ink-secondary)]">
                {SCROLL_STAGES[activeStage].desc}
              </span>
            </div>
          </div>
        </section>

        {/* Specialist Services */}
        <section id="layanan" className="border-t border-[var(--ba-border)] bg-[var(--ba-surface)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-7">
            <Reveal className="max-w-2xl">
              <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--ba-primary-text)]">
                Layanan Bengkel
              </span>
              <h2 className="text-[24px] sm:text-[30px] font-bold text-[var(--ba-ink)] tracking-tight mt-1">
                Penanganan spesialis untuk kendaraan Inggris
              </h2>
            </Reveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {SERVICES.map((srv, idx) => {
                const Icon = srv.icon;
                return (
                  <Reveal key={srv.title} delay={idx * 50}>
                    <Card padding="sm" className="h-full flex flex-col gap-2.5 hover:border-[var(--ba-border-strong)] transition-colors">
                      <div className="w-9 h-9 rounded-[8px] bg-[var(--ba-accent-soft)] text-[var(--ba-primary)] flex items-center justify-center">
                        <Icon className="w-4.5 h-4.5 stroke-[2]" aria-hidden="true" />
                      </div>
                      <h3 className="text-[14.5px] font-semibold text-[var(--ba-ink)]">{srv.title}</h3>
                      <p className="text-[13px] text-[var(--ba-ink-secondary)] leading-relaxed">
                        {srv.desc}
                      </p>
                    </Card>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* Workflow Process */}
        <section id="proses" className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-7">
          <Reveal className="max-w-xl">
            <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--ba-primary-text)]">
              Alur Servis
            </span>
            <h2 className="text-[24px] sm:text-[30px] font-bold text-[var(--ba-ink)] tracking-tight mt-1">
              Dari masuk bengkel hingga serah terima
            </h2>
          </Reveal>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {WORKFLOW_STEPS.map((item, idx) => (
              <Reveal key={item.step} delay={idx * 60}>
                <Card padding="sm" className="h-full flex flex-col gap-2">
                  <span className="font-mono text-[11px] font-bold text-[var(--ba-primary-text)]">
                    LANGKAH {item.step}
                  </span>
                  <h3 className="text-[14.5px] font-semibold text-[var(--ba-ink)]">{item.title}</h3>
                  <p className="text-[13px] text-[var(--ba-ink-secondary)] leading-relaxed">
                    {item.desc}
                  </p>
                </Card>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Features Grid */}
        <section id="fitur" className="border-t border-[var(--ba-border)] bg-[var(--ba-sidebar)]/40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-7">
            <Reveal className="max-w-xl">
              <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--ba-primary-text)]">
                Modul Utama
              </span>
              <h2 className="text-[24px] sm:text-[30px] font-bold text-[var(--ba-ink)] tracking-tight mt-1">
                Semua alur kerja bengkel dalam satu platform
              </h2>
            </Reveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {FEATURES.map((feat, idx) => {
                const Icon = feat.icon;
                return (
                  <Reveal key={feat.title} delay={idx * 45}>
                    <Card padding="sm" className="h-full flex flex-col gap-2.5">
                      <div className="w-8 h-8 rounded-[8px] bg-[var(--ba-accent-soft)] text-[var(--ba-primary)] flex items-center justify-center">
                        <Icon className="w-4 h-4 stroke-[2]" aria-hidden="true" />
                      </div>
                      <h3 className="text-[14px] font-semibold text-[var(--ba-ink)]">{feat.title}</h3>
                      <p className="text-[13px] text-[var(--ba-ink-secondary)] leading-relaxed">
                        {feat.desc}
                      </p>
                    </Card>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* Roles Section */}
        <section id="peran" className="border-t border-[var(--ba-border)] bg-[var(--ba-surface)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-7">
            <Reveal className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--ba-primary-text)]">
                  Hak Akses RBAC
                </span>
                <h2 className="text-[24px] sm:text-[30px] font-bold text-[var(--ba-ink)] tracking-tight mt-1">
                  Dirancang untuk 6 peran operasional
                </h2>
              </div>
              <Link to={user ? '/dashboard' : '/login'}>
                <Button variant="secondary" size="sm" trailingIcon={ArrowRight}>
                  {user ? 'Buka Dashboard' : 'Coba akun demo'}
                </Button>
              </Link>
            </Reveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {ROLES.map((r, idx) => (
                <Reveal key={r.code} delay={idx * 40}>
                  <Card padding="sm" className="h-full flex items-start gap-3">
                    <span className="font-mono text-[11px] font-bold px-2 py-1 rounded-[6px] bg-[var(--ba-inset)] border border-[var(--ba-border)] text-[var(--ba-ink)] shrink-0">
                      {r.code}
                    </span>
                    <div className="min-w-0">
                      <div className="text-[13.5px] font-semibold text-[var(--ba-ink)]">{r.name}</div>
                      <p className="text-[12.5px] text-[var(--ba-ink-secondary)] mt-0.5 leading-snug">
                        {r.desc}
                      </p>
                    </div>
                  </Card>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Interactive FAQ + Embedded Workshop Map (1-row header, tight padding) */}
        <section id="faq" className="border-t border-[var(--ba-border)] bg-[var(--ba-canvas)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-5">
            <Reveal className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-[22px] sm:text-[26px] font-bold text-[var(--ba-ink)] tracking-tight leading-tight">
                Lokasi Bengkel &amp; Pertanyaan Umum
              </h2>
              <span className="text-[12px] font-medium text-[var(--ba-ink-muted)] inline-flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[var(--ba-primary)]" />
                  Jakarta Selatan
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CalendarClock className="w-3.5 h-3.5 text-[var(--ba-primary)]" />
                  Senin–Sabtu · 08.00–17.00
                </span>
              </span>
            </Reveal>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <Reveal className="lg:col-span-5 flex flex-col">
                <div className="rounded-[12px] border border-[var(--ba-border)] bg-[var(--ba-surface)] overflow-hidden flex-1 min-h-[300px]">
                  <iframe
                    title="Lokasi Brit Auto Workshop Jakarta Selatan"
                    src="https://www.openstreetmap.org/export/embed.html?bbox=106.79%2C-6.29%2C106.84%2C-6.24&layer=mapnik&marker=-6.265%2C106.815"
                    className="w-full h-full min-h-[300px] border-0 block"
                    loading="lazy"
                  />
                </div>
              </Reveal>

              <div className="lg:col-span-7 space-y-2.5">
              {FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <Reveal key={item.q} delay={idx * 45}>
                    <div
                      className={`rounded-[10px] border bg-[var(--ba-surface)] overflow-hidden transition-colors ${
                        isOpen ? 'border-[var(--ba-accent)]/50 shadow-xs' : 'border-[var(--ba-border)] hover:border-[var(--ba-border-strong)]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                        aria-expanded={isOpen}
                        className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left text-[14.5px] font-semibold text-[var(--ba-ink)] hover:bg-[var(--ba-inset)]/35 transition-colors cursor-pointer"
                      >
                        <span className="leading-snug">{item.q}</span>
                        <ChevronDown
                          className={`w-4 h-4 shrink-0 text-[var(--ba-ink-muted)] transition-transform duration-200 ${
                            isOpen ? 'rotate-180 text-[var(--ba-primary-text)]' : ''
                          }`}
                        />
                      </button>
                      <div
                        className={`grid transition-[grid-template-rows,opacity] duration-250 ease-out ${
                          isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                        }`}
                      >
                        <div className="overflow-hidden">
                          <div className="px-5 pb-4 pt-3 text-[13.5px] text-[var(--ba-ink-secondary)] leading-relaxed border-t border-[var(--ba-border-subtle)]">
                            {item.a}
                          </div>
                        </div>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
              </div>
            </div>
          </div>
        </section>

        {/* CTA Banner */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16 pt-2">
          <Reveal>
            <div className="rounded-[14px] bg-[var(--ba-ink)] text-[var(--ba-surface)] p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-xl">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--ba-accent)]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--ba-accent)]" />
                  Brit Auto Workshop WMS
                </span>
                <h2 className="text-[22px] sm:text-[28px] font-bold !text-white tracking-tight leading-tight">
                  Siap mengelola bengkel lebih rapi?
                </h2>
                <p className="text-[13.5px] text-white/75 leading-relaxed">
                  Masuk ke dasbor operasional Brit Auto WMS atau buka tampilan antrean TV ruang
                  tunggu secara langsung.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <Link to={user ? '/dashboard' : '/login'}>
                  <Button variant="primary" size="lg" trailingIcon={ArrowRight}>
                    {user ? 'Ke Dashboard' : 'Masuk Sekarang'}
                  </Button>
                </Link>
                <Link
                  to="/waiting-room"
                  className="inline-flex items-center gap-2 h-11 px-5 rounded-[8px] border border-white/25 bg-white/10 text-white text-[14px] font-semibold hover:bg-white/20 transition-colors"
                >
                  <Tv className="w-4 h-4" />
                  <span>Layar TV</span>
                </Link>
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--ba-border)] bg-[var(--ba-surface)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-wrap items-center justify-between gap-3 text-[12.5px] text-[var(--ba-ink-muted)]">
          <div className="flex items-center gap-2.5">
            <BritLogo size={22} showText={true} />
            <span className="text-[var(--ba-border-strong)]">·</span>
            <span>Workshop Management System</span>
          </div>
          <div className="flex items-center gap-4">
            <a href="#bay3d" className="hover:text-[var(--ba-ink)] transition-colors">
              Model 3D
            </a>
            <Link to="/waiting-room" className="hover:text-[var(--ba-ink)] transition-colors">
              Layar Ruang Tunggu
            </Link>
            <Link
              to={user ? '/dashboard' : '/login'}
              className="font-semibold text-[var(--ba-primary-text)] hover:underline"
            >
              {user ? 'Dashboard' : 'Masuk Sistem'}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
