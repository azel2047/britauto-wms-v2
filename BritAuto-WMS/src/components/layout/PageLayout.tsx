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
    <div className="space-y-6">
      {/* Family-inspired Display Header (Brit Auto palette) */}
      <header className="flex flex-wrap items-center justify-between gap-4 no-print">
        <div className="flex items-center gap-3.5 min-w-0">
          {Icon && (
            <div className="w-10 h-10 rounded-full bg-[var(--ba-accent-soft)] text-[var(--ba-primary)] flex items-center justify-center shrink-0">
              <Icon className="w-4.5 h-4.5 stroke-[1.9]" aria-hidden="true" />
            </div>
          )}
          <div className="min-w-0">
            <h1 className="font-display text-[22px] sm:text-[28px] font-medium text-[var(--ba-ink)] leading-tight tracking-[-0.03em]">
              {title}
            </h1>
            {subtitle && (
              <p className="text-[13px] sm:text-[13.5px] font-normal text-[var(--ba-ink-secondary)] mt-0.5 leading-snug">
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
