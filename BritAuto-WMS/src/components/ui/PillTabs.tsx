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
    <div className={`inline-flex items-center gap-1.5 p-1 bg-[#F3F2F0] rounded-full ${className}`}>
      {tabs.map(tab => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[13px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
              isActive
                ? 'bg-white text-[#111111] shadow-sm'
                : 'text-[#5B5B5B] hover:text-[#111111]'
            }`}
          >
            <span>{tab.label}</span>
            {tab.badge !== undefined && (
              <span
                className={`text-[11px] px-1.5 py-0.2 rounded-full font-mono ${
                  isActive ? 'bg-[#111111] text-white' : 'bg-[#E7E5E2] text-[#5B5B5B]'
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
                className="text-[#6B6B6B] hover:text-[#111111] ml-0.5"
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
