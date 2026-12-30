import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { BarChart3, Check, X, CheckCircle2, ClipboardList, AlertTriangle, TrendingUp } from 'lucide-react';
import { apiFetch } from '../../lib/api';
import { formatRupiah } from '../../lib/format';
import { useAuth } from '../../lib/auth';
import { PageLayout } from '../../components/layout/PageLayout';
import { PlateChip } from '../../components/domain/StatusBadge';
import { TableSkeleton, ErrorCard } from '../../components/ui/Modal';
import { KpiCard } from '../../components/domain/KpiCard';
import { HeroArtworkBackdrop } from '../../components/domain/FamilyCharacters';
import { ListRow } from '../../components/domain/ListRow';
import { Button } from '../../components/ui/Button';

export const OwnerMobileHomePage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useAuth();
  const queryClient = useQueryClient();

  const {
    data: summary,
    isLoading,
    isError,
    refetch,
  } = useQuery<any>({
    queryKey: ['dashboard'],
    queryFn: () => apiFetch('/dashboard/summary'),
  });

  const { data: opnames = [] } = useQuery<any[]>({
    queryKey: ['stock-opnames'],
    queryFn: () => apiFetch('/stock-opnames'),
  });

  const approveMutation = useMutation({
    mutationFn: ({ id, approved }: { id: number; approved: boolean }) =>
      apiFetch(`/stock-opnames/${id}/approve`, {
        method: 'POST',
        body: JSON.stringify({ approved }),
      }),
    onSuccess: () => {
      showToast('Persetujuan opname disimpan', 'success');
      queryClient.invalidateQueries({ queryKey: ['stock-opnames'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['parts'] });
    },
    onError: (err: any) => showToast(err.message, 'error'),
  });

  if (isLoading) {
    return (
      <PageLayout title="Ringkasan" icon={BarChart3}>
        <TableSkeleton rows={4} />
      </PageLayout>
    );
  }

  if (isError || !summary) {
    return (
      <PageLayout title="Ringkasan" icon={BarChart3}>
        <ErrorCard onRetry={() => refetch()} />
      </PageLayout>
    );
  }

  const safeOpnames = Array.isArray(opnames) ? opnames : [];
  const submittedOpnames = safeOpnames.filter(o => o.status === 'SUBMITTED');
  const lowStockParts = Array.isArray(summary.lowStockParts) ? summary.lowStockParts : [];
  const dueReminders = Array.isArray(summary.dueReminders) ? summary.dueReminders : [];
  const activeWorkOrders = Array.isArray(summary.activeWorkOrders) ? summary.activeWorkOrders : [];

  const attentionItems: Array<{
    key: string;
    label: string;
    meta: string;
    plate?: string;
    to: string;
  }> = [];

  for (const p of lowStockParts.slice(0, 2)) {
    attentionItems.push({
      key: `part-${p.id}`,
      label: `Stok tipis: ${p.name}`,
      meta: `Sisa ${p.stock_qty} ${p.unit || 'pcs'}`,
      to: '/parts',
    });
  }

  for (const r of dueReminders.slice(0, 2)) {
    attentionItems.push({
      key: `rem-${r.id}`,
      plate: r.plate_current,
      label: `${r.brand} ${r.model}`,
      meta: 'Jatuh tempo servis',
      to: '/reminders',
    });
  }

  for (const wo of activeWorkOrders) {
    if (attentionItems.length >= 5) break;
    if (wo.status === 'MENUNGGU_PENUGASAN' || wo.status === 'SELESAI_DIKERJAKAN') {
      attentionItems.push({
        key: `wo-${wo.id}`,
        plate: wo.plate_current,
        label: `${wo.brand} ${wo.model}`,
        meta: wo.status === 'MENUNGGU_PENUGASAN' ? 'Perlu ditugaskan' : 'Perlu diperiksa',
        to: `/work-orders/${wo.id}`,
      });
    }
  }

  const topFiveAttention = attentionItems.slice(0, 5);

  return (
    <PageLayout
      title="Ringkasan Pemilik"
      icon={BarChart3}
      primaryAction={
        <Button variant="primary" onClick={() => navigate('/reports')}>
          <BarChart3 className="w-4 h-4 stroke-[2]" aria-hidden="true" />
          <span>Laporan Keuangan</span>
        </Button>
      }
    >
      <div className="space-y-6">
        <section className="relative rounded-[28px] bg-[#F8F9FA] border border-[#ECEEF2] px-6 py-7 overflow-hidden no-print">
          <HeroArtworkBackdrop width={1180} className="opacity-85" />
          <div className="relative z-10 max-w-[520px] mx-auto text-center space-y-2 bg-white/85 backdrop-blur-[3px] rounded-[24px] px-6 py-4 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
            <h2 className="font-display text-[26px] sm:text-[30px] font-medium text-[#121212] tracking-[-0.03em]">
              Ringkasan Eksekutif Brit Auto.
            </h2>
            <p className="text-[13.5px] text-[#5B616E]">
              Periode {summary.currentPeriod} · {summary.activeWoCount ?? 0} Work Order aktif dan {summary.doneTodayCount ?? 0} selesai hari ini.
            </p>
          </div>
        </section>

        {/* KPI Top 3 cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <KpiCard
            label="WO Aktif"
            value={summary.activeWoCount ?? 0}
            character="blue"
            caption={`${summary.doneTodayCount ?? 0} selesai hari ini`}
            onNavigate={() => navigate('/work-orders')}
          />
          <KpiCard
            label="Pendapatan Bulan Ini"
            value={formatRupiah(summary.revenueMonth)}
            character="green"
            caption={`Periode ${summary.currentPeriod}`}
            onNavigate={() => navigate('/reports')}
          />
          <KpiCard
            label="Stok Menipis"
            value={summary.lowStockCount ?? 0}
            character="red"
            caption="Perlu pemesanan ulang"
            onNavigate={() => navigate('/parts')}
          />
        </div>

        {/* Persetujuan Opname (BR-11) */}
        {submittedOpnames.length > 0 && (
          <section className="wc-card space-y-3">
            <h2 className="text-[14px] font-semibold text-[var(--ba-ink)]">
              Persetujuan Opname ({submittedOpnames.length})
            </h2>
            <div className="space-y-2">
              {submittedOpnames.map(op => (
                <div
                  key={op.id}
                  className="p-3.5 rounded-[14px] bg-[var(--ba-inset)] border border-[var(--ba-border-subtle)] flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="text-[14px] font-bold text-[var(--ba-ink)]">
                      Periode {op.period} · Oleh {op.created_by_name}
                    </div>
                    <div className="text-[12px] font-medium text-[var(--ba-ink-secondary)]">
                      {op.items?.map((it: any) => `${it.part_name} (${it.diff > 0 ? `+${it.diff}` : it.diff})`).join(', ')}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => approveMutation.mutate({ id: op.id, approved: false })}
                    >
                      <X className="w-3.5 h-3.5 stroke-[2]" />
                      <span>Tolak</span>
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => approveMutation.mutate({ id: op.id, approved: true })}
                    >
                      <Check className="w-3.5 h-3.5 stroke-[2]" />
                      <span>Setujui</span>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Daftar Perlu Perhatian */}
        <section className="wc-card space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[14px] font-semibold text-[var(--ba-ink)]">Perlu Perhatian</h2>
            <span className="text-[11.5px] font-medium text-[var(--ba-ink-muted)]">Maksimal 5</span>
          </div>

          {topFiveAttention.length === 0 ? (
            <div className="p-3 rounded-[14px] bg-[var(--ba-success-bg)] flex items-center gap-2 text-[13px] font-semibold text-[var(--ba-success)]">
              <CheckCircle2 className="w-4 h-4 stroke-[2]" />
              <span>Semua operasional berjalan lancar</span>
            </div>
          ) : (
            <div className="space-y-2">
              {topFiveAttention.map(item => (
                <ListRow
                  key={item.key}
                  onClick={() => navigate(item.to)}
                  leading={item.plate ? <PlateChip plate={item.plate} /> : undefined}
                  title={item.label}
                  subtitle={item.meta}
                />
              ))}
            </div>
          )}
        </section>

        {/* Daftar WO Aktif (FR-17) */}
        <section className="wc-card space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[14px] font-semibold text-[var(--ba-ink)]">Daftar WO Aktif ({activeWorkOrders.length})</h2>
            <button
              type="button"
              onClick={() => navigate('/work-orders')}
              className="text-[12px] font-semibold text-[var(--ba-primary-text)] hover:underline cursor-pointer"
            >
              Lihat Semua
            </button>
          </div>

          {activeWorkOrders.length === 0 ? (
            <div className="p-3 rounded-[14px] bg-[var(--ba-success-bg)] flex items-center gap-2 text-[13px] font-semibold text-[var(--ba-success)]">
              <CheckCircle2 className="w-4 h-4 stroke-[2]" />
              <span>Tidak ada WO yang sedang berjalan</span>
            </div>
          ) : (
            <div className="space-y-2">
              {activeWorkOrders.slice(0, 5).map((wo: any) => (
                <ListRow
                  key={wo.id}
                  onClick={() => navigate(`/work-orders/${wo.id}`)}
                  leading={<PlateChip plate={wo.plate_current} />}
                  title={`${wo.brand} ${wo.model}`}
                  subtitle={`${wo.wo_number} · ${wo.technician_names || 'Belum ditugaskan'}`}
                  trailing={<span className="text-[12px] font-semibold text-[var(--ba-ink)]">{wo.status}</span>}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </PageLayout>
  );
};
