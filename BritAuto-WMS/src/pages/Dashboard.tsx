import React, { useMemo } from 'react';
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
} from 'lucide-react';
import { apiFetch } from '../lib/api';
import { useAuth } from '../lib/auth';
import { PageLayout } from '../components/layout/PageLayout';
import { StatusBadge, PlateChip, getWorkOrderRailClass } from '../components/domain/StatusBadge';
import { TableSkeleton, ErrorCard } from '../components/ui/Modal';
import { KpiCard } from '../components/domain/KpiCard';
import { ListRow } from '../components/domain/ListRow';
import { PillBarChart } from '../components/charts/PillBarChart';
import { Button } from '../components/ui/Button';
import { OwnerMobileHomePage } from './owner/MobileHome';
import { TechnicianJobsPage } from './technician/AssignmentAndClock';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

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
    enabled: user?.role === 'SA' || user?.role === 'AD',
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
          <Button variant="primary" size="sm" onClick={() => navigate('/assignments')}>
            <UserCheck className="w-3.5 h-3.5 stroke-[2]" aria-hidden="true" />
            <span>Papan Tugaskan</span>
          </Button>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <KpiCard
              label="Belum Ditugaskan"
              value={unassignedWos.length}
              icon={UserCheck}
              caption="Menunggu alokasi teknisi"
              onNavigate={() => navigate('/assignments')}
            />
            <KpiCard
              label="Sedang Berjalan"
              value={otherActiveWos.length}
              icon={Clock}
              caption="Dalam pengerjaan"
              onNavigate={() => navigate('/work-orders')}
            />
          </div>

          <section className="wc-card space-y-3">
            <h2 className="text-[14px] font-semibold text-[var(--ba-ink)]">
              Belum Ditugaskan ({unassignedWos.length})
            </h2>
            {unassignedWos.length === 0 ? (
              <div className="p-3 rounded-[8px] bg-[var(--ba-success-bg)] flex items-center gap-2 text-[13px] font-semibold text-[var(--ba-success)]">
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
          <Button variant="primary" size="sm" onClick={() => navigate('/opnames')}>
            <ClipboardCheck className="w-3.5 h-3.5 stroke-[2]" aria-hidden="true" />
            <span>Opname Stok</span>
          </Button>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <KpiCard
              label="Stok Menipis"
              value={lowStockCount}
              icon={AlertTriangle}
              caption="Di bawah batas minimum"
              onNavigate={() => navigate('/parts')}
            />
            <KpiCard
              label="WO Butuh Part"
              value={activeWorkOrders.length}
              icon={ClipboardList}
              caption="Work order aktif"
              onNavigate={() => navigate('/work-orders')}
            />
            <KpiCard
              label="Opname Menunggu"
              value={pendingOpnames}
              icon={ClipboardCheck}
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
  const monthlyTrend = monthlyReport?.trend || [
    { label: 'Jul', value: 12 },
    { label: 'Agu', value: 16 },
    { label: 'Sep', value: 14 },
    { label: 'Okt', value: 19 },
    { label: 'Nov', value: 22 },
  ];

  return (
    <PageLayout
      title="Ringkasan Bengkel"
      subtitle="Status work order, pengingat servis, dan tren operasional"
      icon={Car}
      primaryAction={
        <Button variant="primary" size="sm" onClick={() => navigate('/work-orders/new')}>
          <Plus className="w-3.5 h-3.5 stroke-[2.2]" aria-hidden="true" />
          <span>Terima Kendaraan</span>
        </Button>
      }
    >
      <div className="space-y-4">
        {/* Compact KPI Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <KpiCard
            label="WO Aktif"
            value={activeWorkOrders.length}
            icon={ClipboardList}
            caption="Total kendaraan berjalan"
            onNavigate={() => navigate('/work-orders')}
          />
          <KpiCard
            label="Siap Diperiksa"
            value={perluDiperiksaCount}
            icon={Clock}
            caption="Menunggu pemeriksaan SA"
            onNavigate={() => navigate('/work-orders?status=SELESAI_DIKERJAKAN')}
          />
          <KpiCard
            label="Siap Diserahkan"
            value={siapDiserahkanCount || selesaiHariIniCount}
            icon={CheckCircle}
            caption="Pekerjaan tuntas"
            onNavigate={() => navigate('/work-orders?status=DIPERIKSA')}
          />
          <KpiCard
            label="Jatuh Tempo"
            value={jatuhTempoCount}
            icon={AlertTriangle}
            caption="Perlu dihubungi"
            onNavigate={() => navigate('/reminders')}
          />
        </div>

        {/* Main 12-col Grid: Dense WO Table (8 cols) + Quick Actions / Side Panels (4 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* WO Terbaru Table */}
          <div className="lg:col-span-8 wc-card p-0 overflow-hidden">
            <div className="px-4 py-3 border-b border-[var(--ba-border-subtle)] flex items-center justify-between">
              <h2 className="text-[14px] font-semibold text-[var(--ba-ink)]">WO Terbaru</h2>
              <button
                type="button"
                onClick={() => navigate('/work-orders')}
                className="inline-flex items-center gap-1 text-[12px] font-semibold text-[var(--ba-primary-text)] hover:underline cursor-pointer"
              >
                <span>Lihat semua</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="hidden md:block overflow-x-auto">
              <table className="wc-table">
                <thead>
                  <tr>
                    <th>Kendaraan</th>
                    <th>No. WO</th>
                    <th>Pelanggan</th>
                    <th>Teknisi</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {activeWorkOrders.slice(0, 6).map((wo: any) => (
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
                      <td className="text-[var(--ba-ink-secondary)] max-w-[160px] truncate">
                        {wo.technician_names || 'Belum ditugaskan'}
                      </td>
                      <td>
                        <StatusBadge status={wo.status} workOrder={wo} kind="wo" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="md:hidden p-3 space-y-2">
              {activeWorkOrders.slice(0, 6).map((wo: any) => (
                <ListRow
                  key={wo.id}
                  onClick={() => navigate(`/work-orders/${wo.id}`)}
                  leading={<PlateChip plate={wo.plate_current} />}
                  title={`${wo.brand} ${wo.model}`}
                  subtitle={`${wo.wo_number} · ${wo.customer_name}`}
                  trailing={<StatusBadge status={wo.status} workOrder={wo} kind="wo" />}
                />
              ))}
            </div>
          </div>

          {/* Right Column: Aksi Cepat (2x2 ala _ref) + Part Terlaris + Tren */}
          <div className="lg:col-span-4 space-y-4">
            <div className="wc-card p-4 space-y-3">
              <h3 className="text-[14px] font-semibold text-[var(--ba-ink)]">Aksi Cepat</h3>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => navigate('/work-orders/new')}
                  className="flex items-center gap-2.5 p-2.5 rounded-[8px] border border-[var(--ba-border)] bg-[var(--ba-surface)] hover:bg-[var(--ba-inset)] text-left transition-colors cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-[6px] bg-[var(--ba-accent-soft)] text-[var(--ba-primary)] flex items-center justify-center shrink-0">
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
                  className="flex items-center gap-2.5 p-2.5 rounded-[8px] border border-[var(--ba-border)] bg-[var(--ba-surface)] hover:bg-[var(--ba-inset)] text-left transition-colors cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-[6px] bg-[var(--ba-accent-soft)] text-[var(--ba-primary)] flex items-center justify-center shrink-0">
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
                  className="flex items-center gap-2.5 p-2.5 rounded-[8px] border border-[var(--ba-border)] bg-[var(--ba-surface)] hover:bg-[var(--ba-inset)] text-left transition-colors cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-[6px] bg-[var(--ba-accent-soft)] text-[var(--ba-primary)] flex items-center justify-center shrink-0">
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
                  className="flex items-center gap-2.5 p-2.5 rounded-[8px] border border-[var(--ba-border)] bg-[var(--ba-surface)] hover:bg-[var(--ba-inset)] text-left transition-colors cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-[6px] bg-[var(--ba-accent-soft)] text-[var(--ba-primary)] flex items-center justify-center shrink-0">
                    <BellRing className="w-4 h-4 stroke-[1.9]" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[12.5px] font-semibold text-[var(--ba-ink)] truncate">Pengingat</div>
                    <div className="text-[11px] text-[var(--ba-ink-muted)] truncate">Jadwal servis</div>
                  </div>
                </button>
              </div>
            </div>

            <div className="wc-card p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-[14px] font-semibold text-[var(--ba-ink)]">Part Terlaris</h3>
                <span className="text-[11px] font-medium text-[var(--ba-ink-muted)]">Top 5</span>
              </div>
              <div className="space-y-1.5">
                {topParts.length === 0 ? (
                  <p className="text-[12.5px] text-[var(--ba-ink-muted)] py-3 text-center">
                    Belum ada pemakaian part.
                  </p>
                ) : (
                  topParts.map((p: any) => (
                    <ListRow
                      key={p.part_code || p.name}
                      leading={
                        <div className="w-7 h-7 rounded-[6px] bg-[var(--ba-accent-soft)] text-[var(--ba-primary)] flex items-center justify-center">
                          <Package className="w-3.5 h-3.5 stroke-[2]" />
                        </div>
                      }
                      title={p.name}
                      subtitle={p.part_code}
                      trailing={
                        <span className="font-mono font-semibold text-[12.5px] text-[var(--ba-ink)] tabular-nums">
                          {p.total_qty || p.qty} pcs
                        </span>
                      }
                    />
                  ))
                )}
              </div>
            </div>

            <div className="wc-card p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-[var(--ba-primary)]" />
                  <h3 className="text-[14px] font-semibold text-[var(--ba-ink)]">Tren Aktivitas</h3>
                </div>
                <span className="text-[11px] font-medium text-[var(--ba-ink-muted)]">5 Bulan</span>
              </div>
              <PillBarChart data={monthlyTrend} height={116} />
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
};
