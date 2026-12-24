import React from 'react';

export const BritLogo: React.FC<{ size?: number; showText?: boolean; inverted?: boolean }> = ({
  size = 36,
  showText = true,
  inverted = false,
}) => {
  return (
    <div className="inline-flex items-center gap-3 shrink-0 select-none">
      <div
        style={{ width: size, height: size }}
        className="rounded-full bg-[#111111] flex items-center justify-center shrink-0 shadow-sm"
      >
        <div className="w-1/2 h-1/2 rounded-full border-2 border-white" />
      </div>
      {showText && (
        <span
          className={`font-semibold text-[16px] leading-6 tracking-tight whitespace-nowrap ${
            inverted ? 'text-white' : 'text-[#111111]'
          }`}
        >
          Brit Auto
        </span>
      )}
    </div>
  );
};
