import React from 'react';

export interface PageLayoutProps {
  title: string;
  subtitle?: string;
  icon?: React.ElementType;
  primaryAction?: React.ReactNode;
  toolbar?: React.ReactNode;
  stickyFooter?: React.ReactNode;
  children: React.ReactNode;
}

export const PageLayout: React.FC<PageLayoutProps> = ({
  title,
  subtitle,
  icon: Icon,
  primaryAction,
  toolbar,
  stickyFooter,
  children,
}) => {
  return (
    <div className="space-y-6">
      {/* 1) Header: Title + Primary Action */}
      <header className="flex flex-wrap items-center justify-between gap-4 no-print">
        <div className="flex items-center gap-3 min-w-0">
          {Icon && (
            <div className="w-10 h-10 rounded-[12px] bg-[#F25C2A] text-white flex items-center justify-center shrink-0 shadow-sm">
              <Icon className="w-5 h-5 stroke-[2.2]" aria-hidden="true" />
            </div>
          )}
          <div className="min-w-0">
            <h1 className="text-[24px] sm:text-[28px] font-bold text-[#111111] leading-tight tracking-tight truncate">
              {title}
            </h1>
            {subtitle && (
              <p className="text-[13px] font-medium text-[#5B5B5B] mt-0.5 truncate">{subtitle}</p>
            )}
          </div>
        </div>
        {primaryAction && <div className="shrink-0">{primaryAction}</div>}
      </header>

      {/* 2) Toolbar */}
      {toolbar && <div className="no-print">{toolbar}</div>}

      {/* 3) Main Content */}
      <div>{children}</div>

      {/* 4) Sticky Form Action Bar */}
      {stickyFooter && (
        <div className="sticky bottom-16 md:bottom-0 z-20 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 py-3.5 bg-white/95 backdrop-blur-xs border-t border-[#E7E5E2] rounded-t-[20px] shadow-[0_-4px_20px_rgba(17,17,17,0.06)] flex items-center justify-end gap-3 no-print">
          {stickyFooter}
        </div>
      )}
    </div>
  );
};
