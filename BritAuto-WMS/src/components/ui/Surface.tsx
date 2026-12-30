import React from 'react';

export const Card: React.FC<
  React.HTMLAttributes<HTMLDivElement> & { padding?: 'none' | 'sm' | 'md' }
> = ({ padding = 'md', className = '', children, ...props }) => {
  const padClass = padding === 'none' ? 'p-0 overflow-hidden' : padding === 'sm' ? 'p-4 sm:p-5' : 'p-5 sm:p-6';
  return (
    <div
      className={`rounded-[20px] bg-[var(--ba-surface)] border border-[var(--ba-border)] shadow-[var(--shadow-xs)] ${padClass} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export const CardHeader: React.FC<{
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  className?: string;
}> = ({ title, subtitle, action, className = '' }) => (
  <div
    className={`px-5 py-4 border-b border-[var(--ba-border-subtle)] flex items-center justify-between gap-3 ${className}`}
  >
    <div className="min-w-0">
      <h2 className="font-display text-[16px] font-medium tracking-[-0.02em] text-[var(--ba-ink)] truncate">{title}</h2>
      {subtitle && (
        <p className="text-[12px] text-[var(--ba-ink-muted)] mt-0.5 truncate">{subtitle}</p>
      )}
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </div>
);

export const InsetPanel: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className = '',
  children,
  ...props
}) => (
  <div
    className={`rounded-[14px] bg-[var(--ba-inset)] border border-[var(--ba-border-subtle)] p-3.5 ${className}`}
    {...props}
  >
    {children}
  </div>
);

export const StatusCallout: React.FC<{
  tone?: 'success' | 'warning' | 'error' | 'info' | 'neutral';
  icon?: React.ElementType;
  children: React.ReactNode;
  className?: string;
}> = ({ tone = 'neutral', icon: Icon, children, className = '' }) => {
  const tones = {
    success: 'bg-[var(--ba-success-bg)] text-[var(--ba-success)] border-[var(--ba-success)]/25',
    warning: 'bg-[var(--ba-warning-bg)] text-[var(--ba-warning)] border-[var(--ba-warning)]/25',
    error: 'bg-[var(--ba-error-bg)] text-[var(--ba-error)] border-[var(--ba-error)]/30',
    info: 'bg-[var(--ba-info-bg)] text-[var(--ba-info)] border-[var(--ba-info)]/25',
    neutral: 'bg-[var(--ba-inset)] text-[var(--ba-ink-secondary)] border-[var(--ba-border-subtle)]',
  };

  return (
    <div
      className={`rounded-[14px] border px-3.5 py-2.5 flex items-center gap-2 text-[13px] font-medium ${tones[tone]} ${className}`}
    >
      {Icon && <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />}
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
};
