import React from 'react';
import { getWorkOrderBadgeConfig, PlateChip, type WorkOrderStateInput } from './StatusBadge';

export interface KanbanWorkOrderItem extends WorkOrderStateInput {
  id: number;
  wo_number: string;
  plate_current: string;
  brand: string;
  model: string;
  year?: number;
  complaintPreview?: string;
  issue_summary?: string;
  techFirstName?: string;
  technician_names?: string;
  done_jobs?: number;
  total_jobs?: number;
}

export interface KanbanCardProps {
  wo: KanbanWorkOrderItem;
  isSelected: boolean;
  onSelect: (id: number) => void;
}

export const KanbanCard: React.FC<KanbanCardProps> = ({ wo, isSelected, onSelect }) => {
  const badge = getWorkOrderBadgeConfig(wo.status, wo);
  const BadgeIcon = badge.Icon;

  const techLabel =
    wo.techFirstName ||
    (wo.technician_names ? String(wo.technician_names).split(',')[0].trim().split(' ')[0] : 'Belum ditugaskan');

  return (
    <div
      onClick={() => onSelect(wo.id)}
      role="button"
      tabIndex={0}
      aria-pressed={isSelected}
      onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(wo.id);
        }
      }}
      className={`rounded-[10px] bg-[var(--ba-surface)] p-3.5 border transition-colors cursor-pointer flex flex-col gap-2 min-w-0 shadow-[var(--shadow-xs)] ${
        isSelected
          ? 'border-[var(--ba-primary)] ring-2 ring-[var(--ba-accent-soft)]'
          : 'border-[var(--ba-border)] hover:border-[var(--ba-border-strong)]'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <PlateChip plate={wo.plate_current} />
        <span className="font-mono text-[11px] text-[var(--ba-ink-muted)] tabular-nums truncate">
          {wo.wo_number}
        </span>
      </div>

      <div className="text-[13.5px] font-semibold text-[var(--ba-ink)] truncate">
        {wo.brand} {wo.model}
      </div>

      <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--ba-border-subtle)]">
        <span
          data-status={badge.status}
          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap shrink-0 ${badge.cls}`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${badge.dotColor}`} />
          <BadgeIcon className="w-3 h-3 stroke-[2] shrink-0" aria-hidden="true" />
          <span>{badge.label}</span>
        </span>
        <span className="text-[11.5px] font-medium text-[var(--ba-ink-muted)] truncate">{techLabel}</span>
      </div>
    </div>
  );
};
