import React from 'react';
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
} from 'lucide-react';
import { apiFetch } from '../lib/api';
import { BritLogo } from '../components/domain/BritLogo';
import { Button } from '../components/ui/Button';
import { Card, CardHeader } from '../components/ui/Surface';
import { PlateChip, StatusBadge, getWorkOrderRailClass } from '../components/domain/StatusBadge';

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

const MARQUES = ['Jaguar', 'Land Rover', 'Bentley', 'Rolls-Royce'];

export const LandingPage: React.FC = () => {
  const { data: queue } = useQuery<{ updatedAt: string; items: any[] }>({
    queryKey: ['public-landing-queue'],
    queryFn: () => apiFetch('/public/waiting-room'),
    refetchInterval: 15000,
    retry: 0,
  });

  const liveItems = Array.isArray(queue?.items) ? queue.items.slice(0, 5) : [];

  return (
    <div className="min-h-screen bg-[var(--ba-canvas)] text-[var(--ba-ink)] flex flex-col">
      {/* Navbar */}
      <header className="sticky top-0 z-30 h-14 bg-[var(--ba-surface)]/95 backdrop-blur-[2px] border-b border-[var(--ba-border)]">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
          <Link to="/" className="shrink-0">
            <BritLogo size={28} showText={true} subtitle="Workshop WMS" />
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-[13px] font-medium text-[var(--ba-ink-secondary)]">
            <a href="#fitur" className="hover:text-[var(--ba-ink)] transition-colors">
              Fitur
            </a>
            <a href="#peran" className="hover:text-[var(--ba-ink)] transition-colors">
              Peran
            </a>
            <a href="#antrean" className="hover:text-[var(--ba-ink)] transition-colors">
              Antrean Live
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <Link to="/waiting-room" className="hidden sm:inline-flex">
              <Button variant="secondary" size="sm" icon={Tv}>
                Layar TV
              </Button>
            </Link>
            <Link to="/login">
              <Button variant="primary" size="sm" trailingIcon={ArrowRight}>
                Masuk
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-14 lg:pt-16 lg:pb-18">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-[6px] bg-[var(--ba-surface)] border border-[var(--ba-border)] text-[11.5px] font-semibold text-[var(--ba-ink-secondary)]">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--ba-accent)]" />
                <span>Sistem Manajemen Bengkel Spesialis Mobil Inggris</span>
              </div>

              <h1 className="text-[30px] sm:text-[40px] font-bold text-[var(--ba-ink)] leading-[1.15] tracking-tight">
                Operasional bengkel lebih rapi, transparan, dan terukur.
              </h1>

              <p className="text-[14.5px] sm:text-[15px] text-[var(--ba-ink-secondary)] leading-relaxed max-w-xl">
                Brit Auto WMS menyatukan penerimaan kendaraan, alur Work Order, pencatatan jam kerja
                teknisi, kontrol suku cadang, faktur snapshot, hingga laporan eksekutif dalam satu
                sistem ringan berbasis web dan PWA.
              </p>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <Link to="/login">
                  <Button variant="primary" size="lg" trailingIcon={ArrowRight}>
                    Masuk ke Sistem
                  </Button>
                </Link>
                <Link to="/waiting-room">
                  <Button variant="secondary" size="lg" icon={Tv}>
                    Buka Layar Ruang Tunggu
                  </Button>
                </Link>
              </div>

              <div className="pt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12.5px] font-medium text-[var(--ba-ink-muted)] border-t border-[var(--ba-border-subtle)]">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[var(--ba-success)]" />
                  6 Peran RBAC
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-[var(--ba-primary)]" />
                  Antrean Real-Time (SSE)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[var(--ba-success)]" />
                  Plat Tersamar (UU PDP)
                </span>
              </div>
            </div>

            {/* Live Public Queue Preview */}
            <div id="antrean" className="lg:col-span-5">
              <Card padding="none">
                <CardHeader
                  title="Antrean Servis Live"
                  subtitle="Data publik tanpa informasi pribadi pelanggan"
                  action={
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[4px] bg-[var(--ba-success-bg)] text-[var(--ba-success)] text-[11px] font-semibold">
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
                        className={`px-4 py-3 flex items-center justify-between gap-3 ${getWorkOrderRailClass(item.status)}`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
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

                <div className="px-4 py-2.5 bg-[var(--ba-inset)]/60 border-t border-[var(--ba-border-subtle)] flex items-center justify-between text-[12px]">
                  <span className="text-[var(--ba-ink-muted)]">Diperbarui otomatis</span>
                  <Link
                    to="/waiting-room"
                    className="font-semibold text-[var(--ba-primary-text)] hover:underline inline-flex items-center gap-1"
                  >
                    Tampilan layar penuh
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </Card>
            </div>
          </div>
        </section>

        {/* Supported Marques Bar */}
        <section className="border-y border-[var(--ba-border)] bg-[var(--ba-surface)]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
            <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--ba-ink-muted)]">
              Spesialis Kendaraan
            </span>
            <div className="flex flex-wrap items-center gap-x-8 gap-y-2">
              {MARQUES.map(m => (
                <span key={m} className="text-[13.5px] font-semibold text-[var(--ba-ink-secondary)]">
                  {m}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section id="fitur" className="max-w-6xl mx-auto px-4 sm:px-6 py-14 space-y-6">
          <div className="max-w-xl">
            <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--ba-primary-text)]">
              Modul Utama
            </span>
            <h2 className="text-[22px] sm:text-[26px] font-bold text-[var(--ba-ink)] tracking-tight mt-1">
              Semua alur kerja bengkel dalam satu platform
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {FEATURES.map(feat => {
              const Icon = feat.icon;
              return (
                <Card key={feat.title} padding="sm" className="flex flex-col gap-2.5">
                  <div className="w-8 h-8 rounded-[8px] bg-[var(--ba-accent-soft)] text-[var(--ba-primary)] flex items-center justify-center">
                    <Icon className="w-4 h-4 stroke-[2]" aria-hidden="true" />
                  </div>
                  <h3 className="text-[14px] font-semibold text-[var(--ba-ink)]">{feat.title}</h3>
                  <p className="text-[13px] text-[var(--ba-ink-secondary)] leading-relaxed">
                    {feat.desc}
                  </p>
                </Card>
              );
            })}
          </div>
        </section>

        {/* Roles Section */}
        <section id="peran" className="border-t border-[var(--ba-border)] bg-[var(--ba-sidebar)]/55">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--ba-primary-text)]">
                  Hak Akses RBAC
                </span>
                <h2 className="text-[22px] sm:text-[26px] font-bold text-[var(--ba-ink)] tracking-tight mt-1">
                  Dirancang untuk 6 peran operasional
                </h2>
              </div>
              <Link to="/login">
                <Button variant="secondary" size="sm" trailingIcon={ArrowRight}>
                  Coba akun demo
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {ROLES.map(r => (
                <Card key={r.code} padding="sm" className="flex items-start gap-3">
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
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--ba-border)] bg-[var(--ba-surface)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-wrap items-center justify-between gap-3 text-[12.5px] text-[var(--ba-ink-muted)]">
          <div className="flex items-center gap-2.5">
            <BritLogo size={22} showText={true} />
            <span className="text-[var(--ba-border-strong)]">·</span>
            <span>Workshop Management System</span>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/waiting-room" className="hover:text-[var(--ba-ink)] transition-colors">
              Layar Ruang Tunggu
            </Link>
            <Link to="/login" className="font-semibold text-[var(--ba-primary-text)] hover:underline">
              Masuk Sistem
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
