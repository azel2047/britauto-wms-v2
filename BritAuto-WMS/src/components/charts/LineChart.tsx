import React from 'react';

export interface LineChartProps {
  data: Array<{ label: string; value: number }>;
  height?: number;
  ariaLabel?: string;
}

export const LineChart: React.FC<LineChartProps> = ({
  data,
  height = 120,
  ariaLabel = 'Grafik garis tren',
}) => {
  if (!data || data.length < 2) return null;

  const width = 300;
  const paddingX = 20;
  const paddingY = 20;
  const chartWidth = width - paddingX * 2;
  const chartHeight = height - paddingY * 2;

  const maxValue = Math.max(...data.map(d => d.value), 1);
  const minValue = Math.min(...data.map(d => d.value), 0);
  const range = maxValue - minValue || 1;

  const points = data.map((d, idx) => {
    const x = paddingX + (idx / (data.length - 1)) * chartWidth;
    const y = height - paddingY - ((d.value - minValue) / range) * chartHeight;
    return { x, y, ...d };
  });

  const pathD = points.reduce((acc, p, idx) => {
    return idx === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`;
  }, '');

  const lastPoint = points[points.length - 1];

  return (
    <div className="w-full relative" aria-label={ariaLabel} role="img">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible">
        <path
          d={pathD}
          fill="none"
          stroke="var(--ba-accent)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx={lastPoint.x} cy={lastPoint.y} r="4" fill="var(--ba-primary)" />
      </svg>

      <div className="flex items-center justify-between text-[11px] font-semibold text-[var(--ba-ink-muted)] mt-2 px-1">
        <span>{data[0].label}</span>
        <span className="px-2 py-0.5 rounded-[4px] bg-[var(--ba-ink)] text-[var(--ba-surface)] font-mono text-[10.5px] tabular-nums">
          {lastPoint.value}
        </span>
        <span>{lastPoint.label}</span>
      </div>
    </div>
  );
};

export const SegmentedProgress: React.FC<{
  current: number;
  total: number;
  threshold?: number;
  segments?: number;
  ariaLabel?: string;
}> = ({ current, total, threshold = 40, segments = 8, ariaLabel = 'Progres tersegmentasi' }) => {
  const percent = total > 0 ? Math.min(Math.round((current / total) * 100), 100) : 0;
  const filledSegments = Math.round((percent / 100) * segments);

  return (
    <div className="w-full flex flex-col gap-2" aria-label={ariaLabel} role="progressbar">
      <div className="flex items-center gap-1 w-full">
        {Array.from({ length: segments }).map((_, idx) => {
          const isFilled = idx < filledSegments;
          return (
            <div
              key={idx}
              className={`h-2.5 flex-1 rounded-[3px] transition-colors ${
                isFilled ? 'bg-[var(--ba-accent)]' : 'bg-[var(--ba-accent-soft)]'
              }`}
            />
          );
        })}
      </div>
      <div className="flex items-center justify-between text-[11.5px] font-medium text-[var(--ba-ink-secondary)]">
        <span>{percent}% tercapai</span>
        <span>Target: {threshold}%</span>
      </div>
    </div>
  );
};
