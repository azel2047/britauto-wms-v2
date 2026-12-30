import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Play, Square, PauseCircle, UserCheck, Wrench, CheckCircle2, Hammer } from 'lucide-react';
import { apiFetch } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { PageLayout } from '../../components/layout/PageLayout';
import { StatusBadge, PlateChip } from '../../components/domain/StatusBadge';
import { EmptyState, TableSkeleton, ErrorCard } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { HeroArtworkBackdrop } from '../../components/domain/FamilyCharacters';

export const AssignmentBoardPage: React.FC = () => {
  const navigate = useNavigate();
  const [filterMode, setFilterMode] = useState<'UNASSIGNED' | 'ALL'>('UNASSIGNED');

  const {
    data: workOrders = [],
    isLoading,
    isError,
    refetch,
  } = useQuery<any[]>({
    queryKey: ['work-orders', 'ALL'],
    queryFn: () => apiFetch('/work-orders'),
  });

  const activeWos = workOrders.filter(w => w.status !== 'DITUTUP' && w.status !== 'DIBATALKAN');
  const unassignedCount = activeWos.filter(
    w => w.status === 'MENUNGGU_PENUGASAN' || !w.technician_names
  ).length;

  const displayedWos =
    filterMode === 'UNASSIGNED'
      ? activeWos.filter(w => w.status === 'MENUNGGU_PENUGASAN' || !w.technician_names)
      : activeWos;

  return (
    <PageLayout
      title="Tugaskan Teknisi"
      icon={UserCheck}
      primaryAction={
        <Button variant="secondary" onClick={() => navigate('/work-orders')}>
          <span>Semua Work Order</span>
        </Button>
      }
      toolbar={
        <div className="flex items-center gap-2">
          <Button
            variant={filterMode === 'UNASSIGNED' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setFilterMode('UNASSIGNED')}
          >
            Perlu ditugaskan ({unassignedCount})
          </Button>
          <Button
            variant={filterMode === 'ALL' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setFilterMode('ALL')}
          >
            Semua aktif ({activeWos.length})
          </Button>
        </div>
      }
    >
      {isLoading ? (
        <TableSkeleton rows={5} />
      ) : isError ? (
        <ErrorCard onRetry={() => refetch()} />
      ) : displayedWos.length === 0 ? (
        <EmptyState
          icon={UserCheck}
          message="Semua Work Order aktif sudah ditugaskan ke teknisi."
          actionLabel="Tampilkan Semua Aktif"
          onAction={() => setFilterMode('ALL')}
        />
      ) : (
        <div className="rounded-[20px] bg-[var(--ba-surface)] border border-[var(--ba-border)] p-0 overflow-hidden divide-y divide-[var(--ba-border-subtle)] shadow-[var(--shadow-xs)]">
          {displayedWos.map((wo: any) => (
            <div
              key={wo.id}
              className="px-4 py-3 flex flex-wrap items-center justify-between gap-3 hover:bg-[var(--ba-inset)] transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <PlateChip plate={wo.plate_current} />
                <div className="min-w-0">
                  <div className="text-[14px] font-bold text-[var(--ba-ink)]">
                    {wo.brand} {wo.model} ({wo.year})
                  </div>
                  <div className="text-[12px] font-medium text-[var(--ba-ink-muted)]">
                    <span className="font-mono">{wo.wo_number}</span> · Teknisi: {wo.technician_names || 'Belum ada'} · {wo.done_jobs}/{wo.total_jobs} selesai
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <StatusBadge status={wo.status} workOrder={wo} kind="wo" />
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => navigate(`/work-orders/${wo.id}`)}
                >
                  Tugaskan
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </PageLayout>
  );
};

const LiveDisplayTimer: React.FC<{ baseMinutes: number; running: boolean }> = ({ baseMinutes, running }) => {
  const [secs, setSecs] = useState(baseMinutes * 60 + 12);

  useEffect(() => {
    if (!running) {
      setSecs(baseMinutes * 60);
      return;
    }
    const id = setInterval(() => setSecs(s => s + 1), 1000);
    return () => clearInterval(id);
  }, [baseMinutes, running]);

  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  return (
    <div className="font-mono text-[24px] font-bold text-[var(--ba-ink)] tabular-nums">
      {String(h).padStart(2, '0')}:{String(m).padStart(2, '0')}:{String(s).padStart(2, '0')}
    </div>
  );
};

export const TechnicianJobsPage: React.FC = () => {
  const { user, showToast } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [selectedTechId, setSelectedTechId] = useState<string>('');

  const { data: technicians = [] } = useQuery<any[]>({
    queryKey: ['technicians'],
    queryFn: () => apiFetch('/users?role=TK'),
    enabled: user?.role !== 'TK',
  });

  const {
    data: jobs = [],
    isLoading,
    isError,
    refetch,
  } = useQuery<any[]>({
    queryKey: ['my-jobs', selectedTechId],
    queryFn: () => apiFetch(selectedTechId ? `/my-jobs?technicianId=${selectedTechId}` : '/my-jobs'),
  });

  const clockOnMutation = useMutation({
    mutationFn: (id: number) => apiFetch(`/wo-jobs/${id}/clock-on`, { method: 'POST' }),
    onSuccess: () => {
      showToast('Pekerjaan dimulai', 'success');
      queryClient.invalidateQueries({ queryKey: ['my-jobs'] });
      queryClient.invalidateQueries({ queryKey: ['work-orders'] });
    },
    onError: (err: any) => showToast(err.message, 'error'),
  });

  const waitingPartMutation = useMutation({
    mutationFn: (id: number) => apiFetch(`/wo-jobs/${id}/waiting-part`, { method: 'POST' }),
    onSuccess: () => {
      showToast('Status diubah ke Tunggu part', 'info');
      queryClient.invalidateQueries({ queryKey: ['my-jobs'] });
      queryClient.invalidateQueries({ queryKey: ['work-orders'] });
    },
    onError: (err: any) => showToast(err.message, 'error'),
  });

  const clockOffMutation = useMutation({
    mutationFn: (id: number) => apiFetch(`/wo-jobs/${id}/clock-off`, { method: 'POST' }),
    onSuccess: () => {
      showToast('Pekerjaan selesai', 'success');
      queryClient.invalidateQueries({ queryKey: ['my-jobs'] });
      queryClient.invalidateQueries({ queryKey: ['work-orders'] });
    },
    onError: (err: any) => showToast(err.message, 'error'),
  });

  return (
    <PageLayout
      title="Pekerjaan Saya"
      icon={Wrench}
      primaryAction={
        <Button variant="secondary" onClick={() => navigate('/tools')}>
          <Hammer className="w-4 h-4 stroke-[2]" aria-hidden="true" />
          <span>Alat Saya</span>
        </Button>
      }
      toolbar={
        user?.role !== 'TK' ? (
          <div className="flex items-center gap-3">
            <label htmlFor="tech-select" className="text-[14px] font-semibold text-[var(--ba-ink-secondary)]">
              Teknisi:
            </label>
            <select
              id="tech-select"
              value={selectedTechId}
              onChange={e => setSelectedTechId(e.target.value)}
              className="h-9 px-3 rounded-[14px] border border-[var(--ba-border)] bg-[var(--ba-surface)] text-[13px] font-medium"
            >
              <option value="">Semua teknisi</option>
              {technicians.map((t: any) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
        ) : undefined
      }
    >
      {isLoading ? (
        <TableSkeleton rows={4} />
      ) : (
        <div className="space-y-5">
          <section className="relative rounded-[28px] bg-[#F8F9FA] border border-[#ECEEF2] px-6 py-6 overflow-hidden no-print">
            <HeroArtworkBackdrop width={1180} className="opacity-85" />
            <div className="relative z-10 max-w-[500px] mx-auto text-center space-y-1.5 bg-white/85 backdrop-blur-[3px] rounded-[24px] px-6 py-4 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
              <h2 className="font-display text-[24px] sm:text-[28px] font-medium text-[#121212] tracking-[-0.03em]">
                Halo, {user?.name?.split(' ')[0] || 'Teknisi'}.
              </h2>
              <p className="text-[13.5px] text-[#5B616E]">
                {jobs.length} tugas bay aktif hari ini. Gunakan tombol Clock On dan Clock Off untuk mencatat jam kerja.
              </p>
            </div>
          </section>
          {isError ? (
            <ErrorCard onRetry={() => refetch()} />
          ) : jobs.length === 0 ? (
            <EmptyState icon={Wrench} message="Belum ada pekerjaan yang ditugaskan." />
          ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {jobs.map((j: any) => {
            const isRunning = j.status === 'BERJALAN';
            return (
              <div
                key={j.id}
                className={`rounded-[20px] bg-[var(--ba-surface)] p-5 border transition-all flex flex-col justify-between gap-4 shadow-[var(--shadow-xs)] ${
                  isRunning ? 'border-[var(--ba-primary)] ring-2 ring-[var(--ba-accent-soft)]' : 'border-[var(--ba-border)]'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <PlateChip plate={j.plate_current} />
                      <span className="font-mono text-[12px] text-[var(--ba-ink-muted)]">
                        {j.wo_number}
                      </span>
                    </div>
                    <StatusBadge status={j.status} kind="job" />
                  </div>

                  <div>
                    <h2 className="text-[18px] font-bold text-[var(--ba-ink)]">{j.job_name}</h2>
                    <div className="text-[14px] font-medium text-[var(--ba-ink-secondary)] mt-0.5">
                      {j.brand} {j.model} ({j.year})
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[var(--ba-border)] flex items-baseline justify-between gap-4">
                    <div>
                      <div className="text-[12px] font-medium text-[var(--ba-ink-muted)]">Durasi aktual</div>
                      <LiveDisplayTimer
                        baseMinutes={Number(j.total_productive_minutes || 0)}
                        running={isRunning}
                      />
                    </div>
                    <div className="text-right text-[12px] font-semibold text-[var(--ba-ink-muted)] tabular-nums">
                      Standar: {j.standard_minutes} mnt
                    </div>
                  </div>
                </div>

                {/* 64px big touch buttons for technicians */}
                <div className="space-y-2">
                  {j.status === 'MENUNGGU' || j.status === 'MENUNGGU_PART' ? (
                    <button
                      type="button"
                      onClick={() => clockOnMutation.mutate(j.id)}
                      disabled={clockOnMutation.isPending}
                      className="w-full h-14 rounded-[20px] bg-[var(--ba-primary)] hover:bg-[var(--ba-primary-text)] text-white text-[16px] font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-sm"
                    >
                      <Play className="w-5 h-5 stroke-[2.2]" />
                      <span>Mulai Kerja</span>
                    </button>
                  ) : j.status === 'BERJALAN' ? (
                    <div className="space-y-2">
                      <button
                        type="button"
                        onClick={() => clockOffMutation.mutate(j.id)}
                        disabled={clockOffMutation.isPending}
                        className="w-full h-14 rounded-[20px] bg-[var(--ba-success)] hover:bg-[var(--ba-success)] text-white text-[16px] font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-sm"
                      >
                        <Square className="w-5 h-5 stroke-[2.2]" />
                        <span>Selesai Kerja</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => waitingPartMutation.mutate(j.id)}
                        disabled={waitingPartMutation.isPending}
                        className="w-full h-10 rounded-[14px] bg-[var(--ba-inset)] hover:bg-[var(--ba-border)] text-[var(--ba-ink)] text-[14px] font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer border border-[var(--ba-border)]"
                      >
                        <PauseCircle className="w-4 h-4 stroke-[2]" />
                        <span>Tunggu Part</span>
                      </button>
                    </div>
                  ) : (
                    <div className="w-full h-11 rounded-[14px] bg-[var(--ba-success-bg)] text-[var(--ba-success)] font-bold text-[14px] flex items-center justify-center gap-2 tabular-nums">
                      <CheckCircle2 className="w-5 h-5 stroke-[2]" />
                      <span>Selesai ({j.total_productive_minutes} mnt)</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
        </div>
      )}
    </PageLayout>
  );
};
