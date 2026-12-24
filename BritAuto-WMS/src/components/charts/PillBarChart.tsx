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
  height = 140,
  ariaLabel = 'Grafik batang bulanan',
}) => {
  const maxValue = Math.max(...data.map(d => d.value), 1);
  const activeIdx = highlightIndex >= 0 ? highlightIndex : data.length - 1;

  return (
    <div className="w-full flex flex-col justify-end" aria-label={ariaLabel} role="img">
      <div className="flex items-end justify-between gap-2 px-1" style={{ height }}>
        {data.map((item, idx) => {
          const isHighlighted = idx === activeIdx;
          const barHeightPercent = Math.max(Math.round((item.value / maxValue) * 100), 12);

          return (
            <div key={item.label} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group">
              {/* Highlight dot on top */}
              <div
                className={`w-2 h-2 rounded-full transition-opacity ${
                  isHighlighted ? 'bg-[#F25C2A] opacity-100' : 'opacity-0'
                }`}
              />

              {/* Pill bar */}
              <div
                style={{ height: `${barHeightPercent}%` }}
                className={`w-full max-w-[28px] rounded-full transition-all duration-300 relative ${
                  isHighlighted ? 'bg-[#F25C2A]' : 'bg-[#FDE6DD] hover:bg-[#F9B8A3]'
                }`}
              />
            </div>
          );
        })}
      </div>

      {/* Labels */}
      <div className="flex items-center justify-between gap-2 mt-2 pt-2 border-t border-[#E7E5E2] px-1">
        {data.map((item, idx) => (
          <span
            key={item.label}
            className={`flex-1 text-center text-[11px] font-semibold ${
              idx === activeIdx ? 'text-[#111111]' : 'text-[#6B6B6B]'
            }`}
          >
            {item.label}
          </span>
        ))}
      </div>
    </div>
  );
};
