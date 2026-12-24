import React from 'react';
import { IconCircleButton } from '../ui/Button';

export interface KpiCardProps {
  label: string;
  value: string | number;
  icon?: React.ElementType;
  delta?: {
    text: string;
    trend: 'up' | 'down' | 'neutral';
  };
  caption?: string;
  onNavigate?: () => void;
  className?: string;
}

export const KpiCard: React.FC<KpiCardProps> = ({
  label,
  value,
  icon: Icon,
  delta,
  caption,
  onNavigate,
  className = '',
}) => {
  return (
    <div
      className={`rounded-[24px] bg-white border border-[#E7E5E2] p-5 sm:p-6 flex flex-col justify-between transition-all relative ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          {Icon && (
            <div className="w-9 h-9 rounded-[12px] bg-[#F3F2F0] flex items-center justify-center text-[#111111] shrink-0">
              <Icon className="w-5 h-5 stroke-[1.8]" aria-hidden="true" />
            </div>
          )}
          <span className="text-[14px] font-semibold text-[#5B5B5B]">{label}</span>
        </div>
        {onNavigate && (
          <IconCircleButton
            size={36}
            ariaLabel={`Lihat daftar ${label}`}
            onClick={onNavigate}
          />
        )}
      </div>

      <div className="mt-4">
        <div className="text-[32px] sm:text-[36px] font-bold text-[#111111] font-sans tracking-tight tabular-nums">
          {value}
        </div>

        <div className="flex items-center flex-wrap gap-2 mt-2">
          {delta && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#111111] text-white font-mono text-[11px] font-semibold tabular-nums">
              <span>{delta.trend === 'up' ? '↗' : delta.trend === 'down' ? '↘' : '→'}</span>
              <span>{delta.text}</span>
            </span>
          )}
          {caption && (
            <span className="text-[12px] font-medium text-[#6B6B6B] truncate">
              {caption}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
