import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { apiFetch } from '../../lib/api';
import { useRealtimeSse } from '../../lib/sse';
import { formatDateTimeId } from '../../lib/format';
import { BritLogo } from '../../components/domain/BritLogo';
import {
  FamilyCharacter,
  FAMILY_CHARACTER_THEMES,
  HeroArtworkBackdrop,
  type FamilyCharacterKind,
} from '../../components/domain/FamilyCharacters';

const PROGRESS_LABELS = ['Menunggu', 'Dikerjakan', 'Diperiksa', 'Siap'];

const STAGE_STYLES: { label: string; note: string; kind: FamilyCharacterKind }[] = [
  { label: 'Menunggu', note: 'Unit masuk antrean bay', kind: 'yellow' },
  { label: 'Dikerjakan', note: 'Sedang ditangani teknisi', kind: 'blue' },
  { label: 'Diperiksa', note: 'Tahap pemeriksaan QC akhir', kind: 'red' },
  { label: 'Siap', note: 'Kendaraan siap diserahkan!', kind: 'green' },
];

function getProgressIndex(status: string): number {
  if (status === 'DIPERIKSA' || status === 'DITUTUP') return 3;
  if (status === 'SELESAI_DIKERJAKAN') return 2;
  if (status === 'DIKERJAKAN') return 1;
  return 0;
}

export const WaitingRoomDisplayPage: React.FC = () => {
  const navigate = useNavigate();
  const { lastUpdatedId } = useRealtimeSse();

  const { data } = useQuery<{ updatedAt: string; items: any[] }>({
    queryKey: ['waiting-room'],
    queryFn: () => apiFetch('/public/waiting-room'),
    refetchInterval: 5000,
  });

  const items = data?.items || [];

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#121212] flex flex-col justify-between overflow-x-clip">
      <style>{`
        @keyframes wr-bob {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-4px) rotate(2deg); }
        }
        .wr-bob { animation: wr-bob 3s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .wr-bob { animation: none !important; }
        }
      `}</style>

      <div>
        <div className="max-w-[1440px] w-full mx-auto px-6 sm:px-10 pt-5 pb-2 flex flex-wrap items-center justify-between gap-4 relative z-20">
          <div className="flex items-center gap-3">
            <BritLogo size={30} showText />
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8FAEF] text-[#009E52] text-[12px] font-semibold">
              <span className="w-2 h-2 rounded-full bg-[#00C94D] animate-pulse" />
              Live Real-Time
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-mono text-[13.5px] font-medium text-[#5B616E] tabular-nums px-3.5 py-2 rounded-full bg-[#F5F6F8]">
              {data?.updatedAt ? formatDateTimeId(data.updatedAt) : '-'}
            </span>
            <button
              type="button"
              onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/'))}
              className="inline-flex items-center gap-2 h-9.5 px-4 rounded-full border border-[#E6E8EC] bg-white text-[13px] font-semibold text-[#121212] shadow-[var(--shadow-xs)] hover:bg-[#F5F6F8] transition-all active:scale-[0.97] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 stroke-[2]" aria-hidden="true" />
              <span>Kembali</span>
            </button>
          </div>
        </div>

        <header className="relative py-12 sm:py-16 px-6 overflow-hidden">
          <HeroArtworkBackdrop width={1440} className="opacity-95" />
          <div className="relative z-10 max-w-[540px] mx-auto text-center space-y-3 bg-white/80 backdrop-blur-[2px] rounded-[28px] px-6 py-5">
            <h1 className="font-display text-[38px] sm:text-[50px] font-medium text-[#121212] tracking-[-0.035em] leading-[1.06]">
              Status Servis Kendaraan.
            </h1>
            <p className="text-[16px] sm:text-[17px] text-[#5B616E] leading-relaxed">
              Pantau progres pengerjaan unit Anda secara langsung dari ruang tunggu. Nomor polisi disamarkan demi privasi.
            </p>
          </div>
        </header>

        <main className="max-w-[1320px] w-full mx-auto px-6 sm:px-10 pb-10 relative z-10">
          {items.length === 0 ? (
            <div className="rounded-[28px] bg-[#F8F9FA] border border-[#ECEEF2] p-16 text-center space-y-3">
              <div className="wr-bob inline-flex justify-center">
                <FamilyCharacter kind="green" className="w-14 h-14" />
              </div>
              <div className="font-display text-[24px] font-medium text-[#121212] tracking-[-0.02em]">
                Semua unit sudah selesai diservis
              </div>
              <p className="text-[15px] text-[#5B616E]">
                Belum ada antrean aktif di ruang tunggu saat ini.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {items.map((item, cardIdx) => {
                const stepIdx = getProgressIndex(item.status);
                const stage = STAGE_STYLES[stepIdx];
                const theme = FAMILY_CHARACTER_THEMES[stage.kind];
                const isHighlighted = lastUpdatedId === item.id;
                return (
                  <div
                    key={item.id}
                    className={`rounded-[28px] bg-white p-6 sm:p-7 border transition-all duration-200 flex flex-col justify-between gap-6 shadow-[0_2px_6px_rgba(0,0,0,0.03),0_12px_32px_rgba(0,0,0,0.045)] hover:-translate-y-1 ${
                      isHighlighted ? 'border-[#0088FF] ring-4 ring-[#EAF4FF]' : 'border-[#ECEEF2]'
                    }`}
                  >
                    <div className="space-y-4">
                      <div className="flex items-center gap-3.5">
                        <div
                          className="wr-bob w-14 h-14 rounded-[18px] flex items-center justify-center shrink-0"
                          style={{
                            background: theme.soft,
                            animationDelay: `${cardIdx * 0.25}s`,
                          }}
                        >
                          <FamilyCharacter kind={stage.kind} className="w-12 h-12" />
                        </div>
                        <div className="min-w-0 flex-1 space-y-1">
                          <span
                            className="inline-block font-mono text-[22px] sm:text-[24px] font-bold text-[#121212] tracking-wider tabular-nums px-3 py-1 rounded-[12px] bg-[#F5F6F8] border-l-4 whitespace-nowrap"
                            style={{ borderLeftColor: theme.bg }}
                          >
                            {item.plateMasked}
                          </span>
                          <div className="font-mono text-[12px] font-semibold text-[#848992] tabular-nums pl-0.5">
                            {item.woNumber}
                          </div>
                        </div>
                      </div>

                      <div>
                        <div className="font-display text-[21px] font-medium text-[#121212] tracking-[-0.02em] leading-snug">
                          {item.brand} {item.model}{' '}
                          <span className="text-[#848992] font-normal">({item.year})</span>
                        </div>
                        <p className="text-[13px] text-[#5B616E] mt-0.5">{stage.note}</p>
                      </div>
                    </div>

                    <div className="space-y-4 pt-4 border-t border-[#F0F2F5]">
                      <div className="flex items-center justify-between">
                        <span className="text-[13px] font-medium text-[#848992]">Status Saat Ini</span>
                        <span
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[13px] font-semibold"
                          style={{ background: theme.soft, color: theme.text }}
                        >
                          <span className="w-2 h-2 rounded-full" style={{ background: theme.bg }} />
                          {stage.label}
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
                                  className="w-3.5 h-3.5 rounded-full shrink-0 transition-all"
                                  style={{
                                    background: current ? theme.bg : active ? '#00C968' : '#E6E8EC',
                                    boxShadow: current ? `0 0 0 4px ${theme.soft}` : 'none',
                                  }}
                                />
                                <div
                                  className="h-2 flex-1 rounded-full transition-colors"
                                  style={{
                                    background: active ? (current ? theme.bg : '#00C968') : '#ECEEF2',
                                  }}
                                />
                              </div>
                              <div
                                className="text-[11.5px] font-semibold"
                                style={{
                                  color: current ? theme.text : active ? '#121212' : '#9AA0AA',
                                }}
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
        </main>
      </div>

      <footer className="py-5 px-6 border-t border-[#F0F2F5] text-center text-[13px] font-medium text-[#848992]">
        Data diperbarui otomatis secara real-time · Privasi pemilik kendaraan terlindungi (UU PDP)
      </footer>
    </div>
  );
};
