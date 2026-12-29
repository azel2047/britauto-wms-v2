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
        src="/logo-brit.png"
        alt="Brit Auto"
        style={{ width: size, height: size }}
        className="rounded-[8px] object-contain shrink-0"
      />
      {showText && (
        <div className="flex flex-col leading-tight min-w-0">
          <span
            className={`font-bold text-[14px] tracking-tight whitespace-nowrap ${
              inverted ? 'text-white' : 'text-[var(--ba-ink)]'
            }`}
          >
            Brit Auto
          </span>
          {subtitle && (
            <span
              className={`text-[11px] font-medium truncate ${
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
