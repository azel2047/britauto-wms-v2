import React from 'react';
import { Reveal } from '../ui/Reveal';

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
    <div className="space-y-4">
      {/* Compact Header (ala _ref) */}
      <header className="flex flex-wrap items-center justify-between gap-3 no-print">
        <div className="flex items-center gap-2.5 min-w-0">
          {Icon && (
            <div className="w-8 h-8 rounded-[8px] bg-[var(--ba-accent-soft)] text-[var(--ba-primary)] flex items-center justify-center shrink-0">
              <Icon className="w-4 h-4 stroke-[2]" aria-hidden="true" />
            </div>
          )}
          <div className="min-w-0">
            <h1 className="text-[19px] sm:text-[21px] font-bold text-[var(--ba-ink)] leading-tight tracking-tight truncate">
              {title}
            </h1>
            {subtitle && (
              <p className="text-[12.5px] font-normal text-[var(--ba-ink-secondary)] mt-0.5 truncate">
                {subtitle}
              </p>
            )}
          </div>
        </div>
        {primaryAction && <div className="shrink-0 flex items-center gap-2">{primaryAction}</div>}
      </header>

      {/* Toolbar */}
      {toolbar && <div className="no-print">{toolbar}</div>}

      {/* Main Content */}
      <Reveal direction="up" delay={30}>
        {children}
      </Reveal>

      {/* Sticky Form Action Bar */}
      {stickyFooter && (
        <div className="sticky bottom-16 md:bottom-0 z-20 -mx-4 px-4 sm:-mx-5 sm:px-5 lg:-mx-6 lg:px-6 py-3 bg-[var(--ba-surface)]/95 backdrop-blur-[2px] border-t border-[var(--ba-border)] flex items-center justify-end gap-2.5 no-print">
          {stickyFooter}
        </div>
      )}
    </div>
  );
};
