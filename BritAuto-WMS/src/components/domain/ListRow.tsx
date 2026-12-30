import React from 'react';

export interface ListRowProps {
  leading?: React.ReactNode;
  title: string;
  subtitle?: string;
  trailing?: React.ReactNode;
  onClick?: () => void;
  className?: string;
}

export const ListRow: React.FC<ListRowProps> = ({
  leading,
  title,
  subtitle,
  trailing,
  onClick,
  className = '',
}) => {
  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? e => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      className={`rounded-[14px] bg-[var(--ba-inset)]/60 border border-[var(--ba-border-subtle)] px-3 py-2.5 flex items-center justify-between gap-3 transition-colors ${
        onClick ? 'hover:bg-[var(--ba-accent-soft)]/50 hover:border-[var(--ba-border)] cursor-pointer' : ''
      } ${className}`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        {leading && <div className="shrink-0">{leading}</div>}
        <div className="min-w-0">
          <div className="text-[13px] font-semibold text-[var(--ba-ink)] truncate">{title}</div>
          {subtitle && (
            <div className="text-[11.5px] font-medium text-[var(--ba-ink-secondary)] truncate mt-0.5">{subtitle}</div>
          )}
        </div>
      </div>
      {trailing && <div className="shrink-0 text-right">{trailing}</div>}
    </div>
  );
};
