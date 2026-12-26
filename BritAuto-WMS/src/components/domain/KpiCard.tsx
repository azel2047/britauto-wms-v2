import React from 'react';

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
  const interactive = Boolean(onNavigate);

  return (
    <div
      onClick={onNavigate}
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      onKeyDown={
        interactive
          ? e => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onNavigate?.();
              }
            }
          : undefined
      }
      className={`rounded-[10px] bg-[var(--ba-surface)] border border-[var(--ba-border)] p-4 flex items-start justify-between gap-3 transition-colors shadow-[var(--shadow-xs)] ${
        interactive ? 'cursor-pointer hover:border-[var(--ba-border-strong)] hover:bg-[var(--ba-inset)]/35' : ''
      } ${className}`}
    >
      <div className="min-w-0 flex-1">
        <span className="text-[12px] font-medium text-[var(--ba-ink-secondary)] block truncate">
          {label}
        </span>
        <div className="text-[24px] sm:text-[26px] font-bold text-[var(--ba-ink)] leading-tight tracking-tight tabular-nums mt-1">
          {value}
        </div>
        {(delta || caption) && (
          <div className="flex items-center flex-wrap gap-1.5 mt-1.5">
            {delta && (
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-[4px] bg-[var(--ba-inset)] text-[var(--ba-ink)] font-mono text-[10.5px] font-semibold tabular-nums">
                <span>{delta.trend === 'up' ? '↗' : delta.trend === 'down' ? '↘' : '→'}</span>
                <span>{delta.text}</span>
              </span>
            )}
            {caption && (
              <span className="text-[11.5px] text-[var(--ba-ink-muted)] truncate">
                {caption}
              </span>
            )}
          </div>
        )}
      </div>

      {Icon && (
        <div className="w-9 h-9 rounded-[8px] bg-[var(--ba-accent-soft)] text-[var(--ba-primary)] flex items-center justify-center shrink-0">
          <Icon className="w-4.5 h-4.5 stroke-[1.9]" aria-hidden="true" />
        </div>
      )}
    </div>
  );
};
