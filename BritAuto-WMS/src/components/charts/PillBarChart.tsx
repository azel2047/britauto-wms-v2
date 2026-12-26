import React from 'react';

export interface PillBarChartProps {
  data: Array<{ label: string; value: number }>;
  highlightIndex?: number;
  height?: number;
  ariaLabel?: string;
}

export const PillBarChart: React.FC<PillBarChartProps> = ({
  data,
  highlightIndex = -1,
  height = 124,
  ariaLabel = 'Grafik batang bulanan',
}) => {
  const maxValue = Math.max(...data.map(d => d.value), 1);
  const activeIdx = highlightIndex >= 0 ? highlightIndex : data.length - 1;

  return (
    <div className="w-full flex flex-col justify-end" aria-label={ariaLabel} role="img">
      <div className="flex items-end justify-between gap-2 px-1" style={{ height }}>
        {data.map((item, idx) => {
          const isHighlighted = idx === activeIdx;
          const barHeightPercent = Math.max(Math.round((item.value / maxValue) * 100), 10);

          return (
            <div key={item.label} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
              <span
                className={`font-mono text-[10.5px] font-semibold tabular-nums ${
                  isHighlighted ? 'text-[var(--ba-primary-text)]' : 'text-[var(--ba-ink-muted)]'
                }`}
              >
                {item.value}
              </span>
              <div
                style={{ height: `${barHeightPercent}%` }}
                className={`w-full max-w-[30px] rounded-t-[6px] rounded-b-[2px] transition-all duration-300 ${
                  isHighlighted
                    ? 'bg-[var(--ba-accent)]'
                    : 'bg-[var(--ba-accent-soft)] hover:bg-[var(--ba-accent-soft-strong)]'
                }`}
              />
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-2 mt-1.5 pt-2 border-t border-[var(--ba-border-subtle)] px-1">
        {data.map((item, idx) => (
          <span
            key={item.label}
            className={`flex-1 text-center text-[11px] font-medium ${
              idx === activeIdx ? 'text-[var(--ba-ink)] font-semibold' : 'text-[var(--ba-ink-muted)]'
            }`}
          >
            {item.label}
          </span>
        ))}
      </div>
    </div>
  );
};
