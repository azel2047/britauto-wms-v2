import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Plus,
  CheckCircle2,
  UserCheck,
  ClipboardCheck,
  ClipboardList,
  Clock,
  CheckCircle,
  TrendingUp,
  AlertTriangle,
  Car,
  FileText,
  BellRing,
  ArrowRight,
  Package,
  Eye,
} from 'lucide-react';
import { apiFetch } from '../lib/api';
import { useAuth } from '../lib/auth';
import { PageLayout } from '../components/layout/PageLayout';
import { StatusBadge, PlateChip, getWorkOrderRailClass } from '../components/domain/StatusBadge';
import { TableSkeleton, ErrorCard, Modal } from '../components/ui/Modal';
import { KpiCard } from '../components/domain/KpiCard';
import { HeroArtworkBackdrop } from '../components/domain/FamilyCharacters';
import { ListRow } from '../components/domain/ListRow';
import { PillBarChart } from '../components/charts/PillBarChart';
import { Button } from '../components/ui/Button';
import { runViewTransition } from '../components/ui/MotionPrimitives';
import { OwnerMobileHomePage } from './owner/MobileHome';
import { TechnicianJobsPage } from './technician/AssignmentAndClock';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [woFilter, setWoFilter] = useState<'ALL' | 'DIKERJAKAN' | 'MENUNGGU_PENUGASAN' | 'SELESAI_DIKERJAKAN'>('ALL');
  const [quickViewWo, setQuickViewWo] = useState<any | null>(null);

  const {
    data: summary,
    isLoading: summaryLoading,
    isError: summaryError,
    refetch: refetchSummary,
  } = useQuery<any>({
    queryKey: ['dashboard'],
    queryFn: () => apiFetch('/dashboard/summary'),
    enabled: user?.role !== 'TK' && user?.role !== 'PM',
  });

  const { data: allWorkOrders = [], isLoading: woLoading } = useQuery<any[]>({
    queryKey: ['work-orders', 'ALL'],
    queryFn: () => apiFetch('/work-orders?status=ALL&q='),
    enabled: user?.role !== 'TK' && user?.role !== 'PM',
  });

  const { data: monthlyReport } = useQuery<any>({
    queryKey: ['reports', 'monthly'],
    queryFn: () => apiFetch('/reports/monthly'),
    enabled: user?.role === 'AD',
  });

  const activeWorkOrders: any[] = useMemo(() => {
    const safeAll = Array.isArray(allWorkOrders) ? allWorkOrders : [];
    const raw = safeAll.filter(w => w.status !== 'DITUTUP' && w.status !== 'DIBATALKAN');
    if (raw.length > 0) return raw;
    return Array.isArray(summary?.activeWorkOrders) ? summary.activeWorkOrders : [];
  }, [allWorkOrders, summary]);

  if (user?.role === 'TK') {
    return <TechnicianJobsPage />;
  }

  if (user?.role === 'PM') {
    return <OwnerMobileHomePage />;
  }

  if (summaryLoading || woLoading) {
    return (
      <PageLayout title="Beranda" icon={Car}>
        <TableSkeleton rows={5} />
      </PageLayout>
    );
  }

  if (summaryError || !summary) {
    return (
      <PageLayout title="Beranda" icon={Car}>
        <ErrorCard onRetry={() => refetchSummary()} />
      </PageLayout>
    );
  }

  // Kepala Regu (KR)
  if (user?.role === 'KR') {
    const unassignedWos = activeWorkOrders.filter(
      w => w.status === 'MENUNGGU_PENUGASAN' || !w.technician_names
    );
    const otherActiveWos = activeWorkOrders.filter(
      w => w.status !== 'MENUNGGU_PENUGASAN' && Boolean(w.technician_names)
    );

    return (
      <PageLayout
        title="Perlu Ditugaskan"
        subtitle="Pantau antrean bengkel dan tugaskan teknisi"
        icon={UserCheck}
        primaryAction={
          <Button variant="primary" size="sm" shimmer onClick={() => navigate('/assignments')}>
            <UserCheck className="w-3.5 h-3.5 stroke-[2]" aria-hidden="true" />
            <span>Papan Tugaskan</span>
          </Button>
        }
      >
        <div className="space-y-5">
          <section className="relative rounded-[28px] bg-[#F8F9FA] border border-[#ECEEF2] px-6 py-6 overflow-hidden no-print">
            <HeroArtworkBackdrop width={1180} className="opacity-85" />
            <div className="relative z-10 max-w-[500px] mx-auto text-center space-y-2 bg-white/85 backdrop-blur-[3px] rounded-[24px] px-6 py-4 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
              <h2 className="font-display text-[24px] sm:text-[28px] font-medium text-[#121212] tracking-[-0.03em]">
                Halo, {user?.name?.split(' ')[0] || 'Kepala Regu'}.
              </h2>
              <p className="text-[13.5px] text-[#5B616E]">
                {unassignedWos.length} pekerjaan menunggu penugasan teknisi dan {otherActiveWos.length} sedang berjalan.
              </p>
            </div>
          </section>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <KpiCard
              label="Belum Ditugaskan"
              value={unassignedWos.length}
              character="yellow"
              caption="Menunggu alokasi teknisi"
              onNavigate={() => navigate('/assignments')}
            />
            <KpiCard
              label="Sedang Berjalan"
              value={otherActiveWos.length}
              character="blue"
              caption="Dalam pengerjaan"
              onNavigate={() => navigate('/work-orders')}
            />
          </div>

          <section className="wc-card space-y-3">
            <h2 className="text-[14px] font-semibold text-[var(--ba-ink)]">
              Belum Ditugaskan ({unassignedWos.length})
            </h2>
            {unassignedWos.length === 0 ? (
              <div className="p-3 rounded-[14px] bg-[var(--ba-success-bg)] flex items-center gap-2 text-[13px] font-semibold text-[var(--ba-success)]">
                <CheckCircle2 className="w-4 h-4 stroke-[2]" />
                <span>Semua pekerjaan sudah memiliki teknisi</span>
              </div>
            ) : (
              <div className="space-y-2">
                {unassignedWos.map((wo: any) => (
                  <ListRow
                    key={wo.id}
                    leading={<PlateChip plate={wo.plate_current} />}
                    title={`${wo.brand} ${wo.model} (${wo.year || '-'})`}
                    subtitle={`${wo.wo_number} · ${wo.total_jobs || 1} pekerjaan`}
                    trailing={
                      <Button size="sm" variant="primary" onClick={() => navigate(`/work-orders/${wo.id}`)}>
                        Tugaskan
                      </Button>
                    }
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      </PageLayout>
    );
  }

  // Spare Part (SP)
  if (user?.role === 'SP') {
    const lowStockCount = Number(summary.lowStockCount || 0);
    const pendingOpnames = Number(summary.pendingOpnames || 0);

    return (
      <PageLayout
        title="Beranda Suku Cadang"
        subtitle="Pantau stok minimum dan pengeluaran part ke WO"
        icon={ClipboardCheck}
        primaryAction={
          <Button variant="primary" size="sm" shimmer onClick={() => navigate('/opnames')}>
            <ClipboardCheck className="w-3.5 h-3.5 stroke-[2]" aria-hidden="true" />
            <span>Opname Stok</span>
          </Button>
        }
      >
        <div className="space-y-5">
          <section className="relative rounded-[28px] bg-[#F8F9FA] border border-[#ECEEF2] px-6 py-6 overflow-hidden no-print">
            <HeroArtworkBackdrop width={1180} className="opacity-85" />
            <div className="relative z-10 max-w-[500px] mx-auto text-center space-y-2 bg-white/85 backdrop-blur-[3px] rounded-[24px] px-6 py-4 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
              <h2 className="font-display text-[24px] sm:text-[28px] font-medium text-[#121212] tracking-[-0.03em]">
                Halo, {user?.name?.split(' ')[0] || 'Tim Spare Part'}.
              </h2>
              <p className="text-[13.5px] text-[#5B616E]">
                {lowStockCount} SKU berada di bawah batas minimum dan {pendingOpnames} opname menunggu persetujuan.
              </p>
            </div>
          </section>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <KpiCard
              label="Stok Menipis"
              value={lowStockCount}
              character="red"
              caption="Di bawah batas minimum"
              onNavigate={() => navigate('/parts')}
            />
            <KpiCard
              label="WO Butuh Part"
              value={activeWorkOrders.length}
              character="blue"
              caption="Work order aktif"
              onNavigate={() => navigate('/work-orders')}
            />
            <KpiCard
              label="Opname Menunggu"
              value={pendingOpnames}
              character="yellow"
              caption="Perlu persetujuan"
              onNavigate={() => navigate('/opnames')}
            />
          </div>

          <section className="wc-card space-y-3">
            <h2 className="text-[14px] font-semibold text-[var(--ba-ink)]">Keluarkan Part ke Work Order</h2>
            <div className="space-y-2">
              {activeWorkOrders.map((wo: any) => (
                <ListRow
                  key={wo.id}
                  onClick={() => navigate(`/work-orders/${wo.id}`)}
                  leading={<PlateChip plate={wo.plate_current} />}
                  title={`${wo.brand} ${wo.model}`}
                  subtitle={wo.wo_number}
                  trailing={<StatusBadge status={wo.status} workOrder={wo} kind="wo" />}
                />
              ))}
            </div>
          </section>
        </div>
      </PageLayout>
    );
  }

  // SA & AD: Dense Clean Dashboard (ala _ref)
  const perluDiperiksaCount = activeWorkOrders.filter(w => w.status === 'SELESAI_DIKERJAKAN').length;
  const siapDiserahkanCount = activeWorkOrders.filter(w => w.status === 'DIPERIKSA').length;
  const selesaiHariIniCount = activeWorkOrders.filter(w => w.status === 'DITUTUP').length;
  const jatuhTempoCount = Number(summary.dueRemindersCount || 0);

  const topParts = monthlyReport?.topParts?.slice(0, 5) || [];
  const monthlyTrend = Array.isArray(monthlyReport?.trend)
    ? monthlyReport.trend.map((t: any) => ({ label: t.period?.slice(5) || t.label, value: t.woCount ?? t.value ?? 0 }))
    : [];

  const filteredWos =
    woFilter === 'ALL' ? activeWorkOrders : activeWorkOrders.filter(w => w.status === woFilter);

  const WO_FILTER_TABS = [
    { id: 'ALL' as const, label: 'Semua' },
    { id: 'DIKERJAKAN' as const, label: 'Dikerjakan' },
    { id: 'MENUNGGU_PENUGASAN' as const, label: 'Menunggu' },
    { id: 'SELESAI_DIKERJAKAN' as const, label: 'Siap Diperiksa' },
  ];

  return (
    <PageLayout
      title="Ringkasan Bengkel"
      subtitle="Status work order, pengingat servis, dan tren operasional"
      icon={Car}
      primaryAction={
        <Button variant="primary" size="sm" shimmer onClick={() => navigate('/work-orders/new')}>
          <Plus className="w-3.5 h-3.5 stroke-[2.2]" aria-hidden="true" />
          <span>Terima Kendaraan</span>
        </Button>
      }
    >
      <div className="space-y-5">
        {/* Playful Family Hero Banner */}
        <section className="relative rounded-[28px] bg-[#F8F9FA] border border-[#ECEEF2] px-6 py-7 sm:px-8 sm:py-8 overflow-hidden no-print">
          <HeroArtworkBackdrop width={1180} className="opacity-85" />
          <div className="relative z-10 max-w-[520px] mx-auto text-center space-y-2.5 bg-white/85 backdrop-blur-[3px] rounded-[24px] px-6 py-4 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
            <h2 className="font-display text-[26px] sm:text-[32px] font-medium text-[#121212] tracking-[-0.03em] leading-[1.1]">
              Halo, {user?.name?.split(' ')[0] || 'Tim Brit Auto'}.
            </h2>
            <p className="text-[13.5px] sm:text-[14.5px] text-[#5B616E]">
              {activeWorkOrders.length} kendaraan sedang aktif di bengkel hari ini. Pantau progres bay dan tindak lanjut servis dengan mudah.
            </p>
            <div className="pt-1 flex items-center justify-center gap-2.5 flex-wrap">
              <Button variant="primary" size="sm" shimmer onClick={() => navigate('/work-orders/new')}>
                <Plus className="w-3.5 h-3.5 stroke-[2.2]" aria-hidden="true" />
                <span>Terima Kendaraan</span>
              </Button>
              <Button variant="secondary" size="sm" onClick={() => navigate('/waiting-room')}>
                <span>Buka Layar TV</span>
              </Button>
            </div>
          </div>
        </section>

        {/* Compact KPI Row with Family Characters, Rolling Numbers & Stagger */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div style={{ '--stagger-i': 0 } as React.CSSProperties} className="stagger-item">
            <KpiCard
              label="WO Aktif"
              value={activeWorkOrders.length}
              character="blue"
              caption="Total kendaraan berjalan"
              onNavigate={() => navigate('/work-orders')}
            />
          </div>
          <div style={{ '--stagger-i': 1 } as React.CSSProperties} className="stagger-item">
            <KpiCard
              label="Siap Diperiksa"
              value={perluDiperiksaCount}
              character="yellow"
              caption="Menunggu pemeriksaan SA"
              onNavigate={() => navigate('/work-orders?status=SELESAI_DIKERJAKAN')}
            />
          </div>
          <div style={{ '--stagger-i': 2 } as React.CSSProperties} className="stagger-item">
            <KpiCard
              label="Siap Diserahkan"
              value={siapDiserahkanCount || selesaiHariIniCount}
              character="green"
              caption="Pekerjaan tuntas"
              onNavigate={() => navigate('/work-orders?status=DIPERIKSA')}
            />
          </div>
          <div style={{ '--stagger-i': 3 } as React.CSSProperties} className="stagger-item">
            <KpiCard
              label="Jatuh Tempo"
              value={jatuhTempoCount}
              character="red"
              caption="Perlu dihubungi"
              onNavigate={() => navigate('/reminders')}
            />
          </div>
        </div>

        {/* Main 12-col Grid: Dense WO Table (8 cols) + Quick Actions / Side Panels (4 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* WO Terbaru Table with View-Transition Filter Tabs & Quick View */}
          <div className="lg:col-span-8 wc-card p-0 overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[var(--ba-border-subtle)] flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="font-display text-[16px] font-medium text-[var(--ba-ink)] tracking-[-0.02em]">WO Terbaru</h2>
                <div className="inline-flex items-center p-1 rounded-full border border-[var(--ba-border)] bg-[var(--ba-inset)] gap-0.5 overflow-x-auto max-w-full">
                  {WO_FILTER_TABS.map(tab => {
                    const active = woFilter === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => runViewTransition(() => setWoFilter(tab.id))}
                        className={`px-3 py-1 rounded-full text-[11.5px] font-semibold cursor-pointer spring-press transition-colors whitespace-nowrap shrink-0 ${
                          active
                            ? 'bg-[var(--ba-surface)] text-[var(--ba-ink)] shadow-xs'
                            : 'text-[var(--ba-ink-muted)] hover:text-[var(--ba-ink)]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate('/work-orders')}
                className="inline-flex items-center gap-1 text-[12px] font-semibold text-[var(--ba-primary-text)] hover:underline cursor-pointer"
              >
                <span>Lihat semua</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            {filteredWos.length === 0 ? (
              <div className="p-8 text-center text-[13px] text-[var(--ba-ink-muted)]">
                Tidak ada Work Order pada filter ini.
              </div>
            ) : (
              <>
                <div className="hidden md:block overflow-x-auto">
                  <table className="wc-table">
                    <thead>
                      <tr>
                        <th>Kendaraan</th>
                        <th>No. WO</th>
                        <th>Pelanggan</th>
                        <th>Teknisi</th>
                        <th>Status</th>
                        <th className="w-10 text-right">Intip</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredWos.slice(0, 6).map((wo: any) => (
                        <tr
                          key={wo.id}
                          onClick={() => navigate(`/work-orders/${wo.id}`)}
                          className={`cursor-pointer ${getWorkOrderRailClass(wo.status, wo)}`}
                        >
                          <td>
                            <div className="flex items-center gap-2.5 min-w-0">
                              <PlateChip plate={wo.plate_current} />
                              <span className="font-semibold text-[var(--ba-ink)] truncate">
                                {wo.brand} {wo.model}
                              </span>
                            </div>
                          </td>
                          <td className="font-mono text-[12px] text-[var(--ba-ink-secondary)] whitespace-nowrap">
                            {wo.wo_number}
                          </td>
                          <td className="text-[var(--ba-ink)] whitespace-nowrap">{wo.customer_name}</td>
                          <td className="text-[var(--ba-ink-secondary)] max-w-[150px] truncate">
                            {wo.technician_names || 'Belum ditugaskan'}
                          </td>
                          <td>
                            <StatusBadge status={wo.status} workOrder={wo} kind="wo" />
                          </td>
                          <td className="text-right">
                            <button
                              type="button"
                              aria-label={`Quick view ${wo.wo_number}`}
                              title="Quick View WO"
                              onClick={e => {
                                e.stopPropagation();
                                setQuickViewWo(wo);
                              }}
                              className="w-8 h-8 rounded-[10px] inline-flex items-center justify-center text-[var(--ba-ink-muted)] hover:text-[var(--ba-ink)] hover:bg-[var(--ba-surface)] border border-transparent hover:border-[var(--ba-border)] cursor-pointer spring-press"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Card List */}
                <div className="md:hidden p-3 space-y-2.5">
                  {filteredWos.slice(0, 6).map((wo: any) => (
                    <button
                      key={wo.id}
                      type="button"
                      onClick={() => setQuickViewWo(wo)}
                      className="w-full text-left rounded-[16px] border border-[var(--ba-border)] bg-[var(--ba-surface)] p-3.5 space-y-2 spring-press cursor-pointer hover:border-[var(--ba-border-strong)]"
                    >
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <PlateChip plate={wo.plate_current} />
                        <StatusBadge status={wo.status} workOrder={wo} kind="wo" />
                      </div>
                      <div className="font-semibold text-[14px] text-[var(--ba-ink)] leading-snug">
                        {wo.brand} {wo.model}
                      </div>
                      <div className="flex items-center justify-between gap-2 text-[12px] text-[var(--ba-ink-muted)] flex-wrap">
                        <span className="font-mono">{wo.wo_number}</span>
                        <span>{wo.customer_name}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Right Column: Aksi Cepat (2x2 with spring micro-interaction) + Part Terlaris + Tren */}
          <div className="lg:col-span-4 space-y-4">
            <div className="wc-card p-4 space-y-3">
              <h3 className="text-[14px] font-semibold text-[var(--ba-ink)]">Aksi Cepat</h3>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => navigate('/work-orders/new')}
                  className="flex items-center gap-2.5 p-2.5 min-h-[52px] rounded-[14px] border border-[var(--ba-border)] bg-[var(--ba-surface)] hover:bg-[var(--ba-inset)] text-left spring-card spring-press cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-[10px] bg-[var(--ba-accent-soft)] text-[var(--ba-primary)] flex items-center justify-center shrink-0">
                    <Plus className="w-4 h-4 stroke-[2]" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[12.5px] font-semibold text-[var(--ba-ink)] truncate">WO Baru</div>
                    <div className="text-[11px] text-[var(--ba-ink-muted)] truncate">Terima unit</div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/vehicles')}
                  className="flex items-center gap-2.5 p-2.5 min-h-[52px] rounded-[14px] border border-[var(--ba-border)] bg-[var(--ba-surface)] hover:bg-[var(--ba-inset)] text-left spring-card spring-press cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-[10px] bg-[var(--ba-accent-soft)] text-[var(--ba-primary)] flex items-center justify-center shrink-0">
                    <Car className="w-4 h-4 stroke-[1.9]" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[12.5px] font-semibold text-[var(--ba-ink)] truncate">Kendaraan</div>
                    <div className="text-[11px] text-[var(--ba-ink-muted)] truncate">Riwayat plat</div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/invoices')}
                  className="flex items-center gap-2.5 p-2.5 min-h-[52px] rounded-[14px] border border-[var(--ba-border)] bg-[var(--ba-surface)] hover:bg-[var(--ba-inset)] text-left spring-card spring-press cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-[10px] bg-[var(--ba-accent-soft)] text-[var(--ba-primary)] flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4 stroke-[1.9]" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[12.5px] font-semibold text-[var(--ba-ink)] truncate">Invoice</div>
                    <div className="text-[11px] text-[var(--ba-ink-muted)] truncate">Faktur servis</div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/reminders')}
                  className="flex items-center gap-2.5 p-2.5 min-h-[52px] rounded-[14px] border border-[var(--ba-border)] bg-[var(--ba-surface)] hover:bg-[var(--ba-inset)] text-left spring-card spring-press cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-[10px] bg-[var(--ba-accent-soft)] text-[var(--ba-primary)] flex items-center justify-center shrink-0">
                    <BellRing className="w-4 h-4 stroke-[1.9]" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[12.5px] font-semibold text-[var(--ba-ink)] truncate">Pengingat</div>
                    <div className="text-[11px] text-[var(--ba-ink-muted)] truncate">Jadwal servis</div>
                  </div>
                </button>
              </div>
            </div>

            {topParts.length > 0 && (
              <div className="wc-card p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-[14px] font-semibold text-[var(--ba-ink)]">Part Terlaris</h3>
                  <span className="text-[11px] font-medium text-[var(--ba-ink-muted)]">Top 5</span>
                </div>
                <div className="space-y-1.5">
                  {topParts.map((p: any) => (
                    <ListRow
                      key={p.code || p.part_code || p.name}
                      leading={
                        <div className="w-7 h-7 rounded-[10px] bg-[var(--ba-accent-soft)] text-[var(--ba-primary)] flex items-center justify-center">
                          <Package className="w-3.5 h-3.5 stroke-[2]" />
                        </div>
                      }
                      title={p.name}
                      subtitle={p.code || p.part_code}
                      trailing={
                        <span className="font-mono font-semibold text-[12.5px] text-[var(--ba-ink)] tabular-nums">
                          {p.total_qty || p.qty} pcs
                        </span>
                      }
                    />
                  ))}
                </div>
              </div>
            )}

            {monthlyTrend.length > 0 && (
              <div className="wc-card p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <TrendingUp className="w-3.5 h-3.5 text-[var(--ba-primary)]" />
                    <h3 className="text-[14px] font-semibold text-[var(--ba-ink)]">Tren Work Order</h3>
                  </div>
                  <span className="text-[11px] font-medium text-[var(--ba-ink-muted)]">5 Bulan</span>
                </div>
                <PillBarChart data={monthlyTrend} height={116} />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick View WO Modal (native <dialog> with entry/exit animation) */}
      <Modal
        open={Boolean(quickViewWo)}
        onClose={() => setQuickViewWo(null)}
        title={quickViewWo ? `Quick View: ${quickViewWo.wo_number}` : 'Detail Work Order'}
        maxWidth="max-w-lg"
      >
        {quickViewWo && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <PlateChip plate={quickViewWo.plate_current} />
                <div>
                  <div className="text-[14.5px] font-bold text-[var(--ba-ink)]">
                    {quickViewWo.brand} {quickViewWo.model}
                  </div>
                  <div className="text-[12px] text-[var(--ba-ink-muted)]">
                    Pelanggan: {quickViewWo.customer_name}
                  </div>
                </div>
              </div>
              <StatusBadge status={quickViewWo.status} workOrder={quickViewWo} kind="wo" />
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-[12.5px]">
              <div className="wc-tile">
                <div className="text-[11px] text-[var(--ba-ink-muted)]">Teknisi</div>
                <div className="font-semibold text-[var(--ba-ink)] mt-0.5">
                  {quickViewWo.technician_names || 'Belum ditugaskan'}
                </div>
              </div>
              <div className="wc-tile">
                <div className="text-[11px] text-[var(--ba-ink-muted)]">Progres Pekerjaan</div>
                <div className="font-mono font-semibold text-[var(--ba-ink)] mt-0.5 tabular-nums">
                  {quickViewWo.done_jobs || 0} / {quickViewWo.total_jobs || 0} selesai
                </div>
              </div>
            </div>

            {quickViewWo.issue_summary && (
              <div className="wc-tile">
                <div className="text-[11px] text-[var(--ba-ink-muted)]">Keluhan Utama</div>
                <div className="text-[13px] text-[var(--ba-ink)] mt-0.5">{quickViewWo.issue_summary}</div>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-1">
              <Button variant="secondary" onClick={() => setQuickViewWo(null)}>
                Tutup
              </Button>
              <Button
                variant="primary"
                shimmer
                trailingIcon={ArrowRight}
                onClick={() => {
                  const id = quickViewWo.id;
                  setQuickViewWo(null);
                  navigate(`/work-orders/${id}`);
                }}
              >
                Buka Detail WO
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </PageLayout>
  );
};
