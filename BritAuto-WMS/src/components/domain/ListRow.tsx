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
      className={`rounded-[16px] bg-[#F3F2F0] p-3.5 flex items-center justify-between gap-3 transition-colors ${
        onClick ? 'hover:bg-[#FDE6DD] cursor-pointer' : ''
      } ${className}`}
    >
      <div className="flex items-center gap-3 min-w-0">
        {leading && <div className="shrink-0">{leading}</div>}
        <div className="min-w-0">
          <div className="text-[14px] font-semibold text-[#111111] truncate">{title}</div>
          {subtitle && (
            <div className="text-[12px] font-medium text-[#5B5B5B] truncate mt-0.5">{subtitle}</div>
          )}
        </div>
      </div>
      {trailing && <div className="shrink-0 text-right">{trailing}</div>}
    </div>
  );
};
