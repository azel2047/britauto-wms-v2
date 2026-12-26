import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { apiFetch } from '../../lib/api';
import { useRealtimeSse } from '../../lib/sse';
import { formatDateTimeId } from '../../lib/format';
import { BritLogo } from '../../components/domain/BritLogo';

const PROGRESS_LABELS = ['Menunggu', 'Dikerjakan', 'Diperiksa', 'Siap'];

function getProgressIndex(status: string): number {
  if (status === 'DIPERIKSA' || status === 'DITUTUP') return 3;
  if (status === 'SELESAI_DIKERJAKAN') return 2;
  if (status === 'DIKERJAKAN') return 1;
  return 0;
}

export const WaitingRoomDisplayPage: React.FC = () => {
  const { lastUpdatedId } = useRealtimeSse();

  const { data } = useQuery<{ updatedAt: string; items: any[] }>({
    queryKey: ['waiting-room'],
    queryFn: () => apiFetch('/public/waiting-room'),
    refetchInterval: 5000,
  });

  const items = data?.items || [];

  return (
    <div className="min-h-screen bg-[#F4F3F1] text-[#111111] p-6 sm:p-10 flex flex-col justify-between">
      <div className="max-w-[1440px] w-full mx-auto space-y-8">
        <header className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#E7E5E2]">
          <div className="flex items-center gap-4">
            <BritLogo size={44} showText={false} />
            <div>
              <h1 className="text-[28px] sm:text-[34px] font-bold text-[#111111] tracking-tight">
                Status Servis Kendaraan
              </h1>
              <p className="text-[14px] font-medium text-[#5B5B5B]">
                Layar Informasi Ruang Tunggu
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <span className="font-mono text-[16px] text-[#5B5B5B] tabular-nums">
              {data?.updatedAt ? formatDateTimeId(data.updatedAt) : '-'}
            </span>
            <Link
              to="/"
              className="inline-flex items-center gap-2 h-9 px-3.5 rounded-[8px] border border-[var(--ba-border)] bg-[var(--ba-surface)] text-[13px] font-semibold text-[var(--ba-ink)] hover:bg-[var(--ba-inset)] transition-colors"
            >
              <ArrowLeft className="w-4 h-4 stroke-[2]" aria-hidden="true" />
              <span>Kembali</span>
            </Link>
          </div>
        </header>

        {items.length === 0 ? (
          <div className="rounded-[12px] bg-[var(--ba-surface)] border border-[var(--ba-border)] p-16 text-center text-[22px] font-semibold text-[var(--ba-ink-muted)]">
            Belum ada antrean servis aktif.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {items.map(item => {
              const stepIdx = getProgressIndex(item.status);
              const isHighlighted = lastUpdatedId === item.id;
              return (
                <div
                  key={item.id}
                  className={`rounded-[12px] bg-[var(--ba-surface)] p-6 border transition-all flex flex-col justify-between gap-5 shadow-[var(--shadow-xs)] ${
                    isHighlighted ? 'border-[var(--ba-primary)] ring-2 ring-[var(--ba-accent-soft)]' : 'border-[var(--ba-border)]'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-mono text-[28px] sm:text-[32px] font-bold text-[#111111] tracking-wider tabular-nums px-3.5 py-1 rounded-[12px] bg-[#F3F2F0] border-l-4 border-l-[#F25C2A]">
                        {item.plateMasked}
                      </span>
                      <span className="font-mono text-[14px] font-semibold text-[#6B6B6B] tabular-nums">
                        {item.woNumber}
                      </span>
                    </div>
                    <div className="text-[20px] font-bold text-[#111111]">
                      {item.brand} {item.model} ({item.year})
                    </div>
                  </div>

                  <div className="space-y-4 pt-4 border-t border-[#E7E5E2]">
                    <div className="flex items-center justify-between">
                      <span className="text-[14px] font-medium text-[#5B5B5B]">Tahap</span>
                      <span className="text-[18px] font-bold text-[#CC4317]">
                        {PROGRESS_LABELS[stepIdx]}
                      </span>
                    </div>

                    <div className="grid grid-cols-4 gap-2" aria-label={`Tahap ${stepIdx + 1} dari 4`}>
                      {PROGRESS_LABELS.map((lbl, idx) => {
                        const active = idx <= stepIdx;
                        const current = idx === stepIdx;
                        return (
                          <div key={lbl} className="space-y-1.5">
                            <div className="flex items-center gap-1.5">
                              <span
                                className={`w-3.5 h-3.5 rounded-full shrink-0 transition-colors ${
                                  current
                                    ? 'bg-[#F25C2A] ring-2 ring-[#FDE6DD]'
                                    : active
                                    ? 'bg-[#166534]'
                                    : 'bg-[#E7E5E2]'
                                }`}
                              />
                              <div
                                className={`h-1.5 flex-1 rounded-full ${
                                  active ? 'bg-[#166534]' : 'bg-[#E7E5E2]'
                                }`}
                              />
                            </div>
                            <div
                              className={`text-[12px] font-semibold ${
                                current ? 'text-[#CC4317]' : active ? 'text-[#111111]' : 'text-[#8A8A8A]'
                              }`}
                            >
                              {lbl}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <footer className="mt-8 pt-4 border-t border-[#E7E5E2] text-center text-[13px] font-medium text-[#6B6B6B]">
        Data diperbarui secara langsung (real-time). Privasi pemilik kendaraan terlindungi.
      </footer>
    </div>
  );
};
