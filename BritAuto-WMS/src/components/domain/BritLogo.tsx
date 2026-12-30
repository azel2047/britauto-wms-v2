import React from 'react';

export const BritLogo: React.FC<{
  size?: number;
  showText?: boolean;
  subtitle?: string;
  inverted?: boolean;
}> = ({ size = 32, showText = true, subtitle, inverted = false }) => {
  return (
    <div className="inline-flex items-center gap-2.5 shrink-0 select-none">
      <img
        src="/brit-favicon.png"
        alt="Brit Auto"
        style={{
          width: size,
          height: size,
          borderRadius: Math.max(6, Math.round(size * 0.24)),
        }}
        className="object-cover shrink-0 shadow-[0_1px_4px_rgba(0,0,0,0.08)]"
      />
      {showText && (
        <div className="flex flex-col leading-tight min-w-0">
          <span
            className={`font-display font-medium text-[15px] tracking-[-0.025em] whitespace-nowrap ${
              inverted ? 'text-white' : 'text-[var(--ba-ink)]'
            }`}
          >
            Brit Auto
          </span>
          {subtitle && (
            <span
              className={`text-[11px] font-medium whitespace-nowrap truncate ${
                inverted ? 'text-white/70' : 'text-[var(--ba-ink-muted)]'
              }`}
            >
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
