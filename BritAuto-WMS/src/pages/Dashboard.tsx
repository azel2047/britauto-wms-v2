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
} from 'lucide-react';
import { apiFetch } from '../lib/api';
import { useAuth } from '../lib/auth';
import { PageLayout } from '../components/layout/PageLayout';
import { StatusBadge, PlateChip } from '../components/domain/StatusBadge';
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
        icon={UserCheck}
        primaryAction={
          <Button variant="primary" onClick={() => navigate('/assignments')}>
            <UserCheck className="w-4 h-4 stroke-[2]" aria-hidden="true" />
            <span>Papan Tugaskan</span>
          </Button>
        }
      >
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard
              label="Belum Ditugaskan"
              value={unassignedWos.length}
              icon={UserCheck}
              onNavigate={() => navigate('/assignments')}
            />
            <KpiCard
              label="Sedang Berjalan"
              value={otherActiveWos.length}
              icon={Clock}
              onNavigate={() => navigate('/work-orders')}
            />
          </div>

          <section className="rounded-[24px] bg-white border border-[#E7E5E2] p-6 space-y-4">
            <h2 className="text-[17px] font-bold text-[#111111]">Belum Ditugaskan ({unassignedWos.length})</h2>
            {unassignedWos.length === 0 ? (
              <div className="p-4 rounded-[16px] bg-[#E7F5EC] flex items-center gap-2 text-[14px] font-semibold text-[#166534]">
                <CheckCircle2 className="w-5 h-5 stroke-[2]" />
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
        icon={ClipboardCheck}
        primaryAction={
          <Button variant="primary" onClick={() => navigate('/opnames')}>
            <ClipboardCheck className="w-4 h-4 stroke-[2]" aria-hidden="true" />
            <span>Opname Stok</span>
          </Button>
        }
      >
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <KpiCard
              label="Stok Menipis"
              value={lowStockCount}
              icon={AlertTriangle}
              onNavigate={() => navigate('/parts')}
            />
            <KpiCard
              label="WO Butuh Part"
              value={activeWorkOrders.length}
              icon={ClipboardList}
              onNavigate={() => navigate('/work-orders')}
            />
            <KpiCard
              label="Opname Menunggu"
              value={pendingOpnames}
              icon={ClipboardCheck}
              onNavigate={() => navigate('/opnames')}
            />
          </div>

          <section className="rounded-[24px] bg-white border border-[#E7E5E2] p-6 space-y-4">
            <h2 className="text-[17px] font-bold text-[#111111]">Keluarkan Part ke Work Order</h2>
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

  // SA & AD: Bento Dashboard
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
      title="Dashboard Overview"
      icon={Car}
      primaryAction={
        <Button variant="primary" onClick={() => navigate('/work-orders/new')}>
          <Plus className="w-4 h-4 stroke-[2]" aria-hidden="true" />
          <span>Terima Kendaraan</span>
        </Button>
      }
    >
      <div className="space-y-6">
        {/* KPI Top Row: 4 big rounded cards with circular arrow buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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

        {/* Bento Grid: Recent Orders (8 cols) + Side Panel (4 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* WO Terbaru / Recent Orders Table */}
          <div className="lg:col-span-8 rounded-[24px] bg-white border border-[#E7E5E2] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[17px] font-bold text-[#111111]">WO Terbaru</h2>
              <button
                type="button"
                onClick={() => navigate('/work-orders')}
                className="text-[13px] font-semibold text-[#CC4317] hover:underline cursor-pointer"
              >
                Lihat Semua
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
                      className="cursor-pointer"
                    >
                      <td>
                        <div className="flex items-center gap-2.5">
                          <PlateChip plate={wo.plate_current} />
                          <span className="font-semibold text-[#111111]">
                            {wo.brand} {wo.model}
                          </span>
                        </div>
                      </td>
                      <td className="font-mono text-[13px] text-[#5B5B5B]">{wo.wo_number}</td>
                      <td className="text-[#111111]">{wo.customer_name}</td>
                      <td className="text-[#5B5B5B]">{wo.technician_names || 'Belum ditugaskan'}</td>
                      <td>
                        <StatusBadge status={wo.status} workOrder={wo} kind="wo" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="md:hidden space-y-2.5">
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

          {/* Right Column: Part Terlaris & Tren 5 Bulan */}
          <div className="lg:col-span-4 space-y-6">
            {/* Top Parts / Part Terlaris */}
            <div className="rounded-[24px] bg-white border border-[#E7E5E2] p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-[16px] font-bold text-[#111111]">Part Terlaris</h3>
                <span className="text-[12px] font-semibold text-[#6B6B6B]">Top 5</span>
              </div>
              <div className="space-y-2">
                {topParts.length === 0 ? (
                  <p className="text-[13px] text-[#6B6B6B] py-3 text-center">Belum ada pemakaian part.</p>
                ) : (
                  topParts.map((p: any) => (
                    <ListRow
                      key={p.part_code || p.name}
                      leading={
                        <div className="w-8 h-8 rounded-[10px] bg-[#FDE6DD] text-[#CC4317] flex items-center justify-center font-bold text-[12px]">
                          P
                        </div>
                      }
                      title={p.name}
                      subtitle={p.part_code}
                      trailing={
                        <span className="font-mono font-semibold text-[13px] text-[#111111]">
                          {p.total_qty || p.qty} pcs
                        </span>
                      }
                    />
                  ))
                )}
              </div>
            </div>

            {/* Pill Bar Chart: Tren 5 Bulan */}
            <div className="rounded-[24px] bg-white border border-[#E7E5E2] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-[#CC4317]" />
                  <h3 className="text-[16px] font-bold text-[#111111]">Tren Aktivitas</h3>
                </div>
                <span className="text-[12px] font-semibold text-[#6B6B6B]">5 Bulan</span>
              </div>
              <PillBarChart data={monthlyTrend} height={120} />
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
};
