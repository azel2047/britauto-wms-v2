import React from 'react';

export interface PillTabItem {
  id: string;
  label: string;
  badge?: string | number;
  onClose?: () => void;
}

export const PillTabs: React.FC<{
  tabs: PillTabItem[];
  activeTab: string;
  onChange: (id: string) => void;
  className?: string;
}> = ({ tabs, activeTab, onChange, className = '' }) => {
  return (
    <div
      className={`inline-flex items-center gap-1 p-1 bg-[var(--ba-inset)] border border-[var(--ba-border-subtle)] rounded-[14px] overflow-x-auto max-w-full ${className}`}
    >
      {tabs.map(tab => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`inline-flex items-center gap-1.5 h-7.5 px-3 rounded-[10px] text-[12.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              isActive
                ? 'bg-[var(--ba-surface)] text-[var(--ba-ink)] shadow-[var(--shadow-xs)] border border-[var(--ba-border)]'
                : 'text-[var(--ba-ink-secondary)] hover:text-[var(--ba-ink)] border border-transparent'
            }`}
          >
            <span>{tab.label}</span>
            {tab.badge !== undefined && (
              <span
                className={`text-[10.5px] px-1.5 py-0.5 rounded-[4px] font-mono leading-none tabular-nums ${
                  isActive
                    ? 'bg-[var(--ba-accent-soft)] text-[var(--ba-primary-text)]'
                    : 'bg-[var(--ba-border-subtle)] text-[var(--ba-ink-secondary)]'
                }`}
              >
                {tab.badge}
              </span>
            )}
            {tab.onClose && (
              <span
                role="button"
                tabIndex={0}
                onClick={e => {
                  e.stopPropagation();
                  tab.onClose?.();
                }}
                className="text-[var(--ba-ink-muted)] hover:text-[var(--ba-ink)] ml-0.5"
              >
                ×
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
