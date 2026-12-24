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
      className={`rounded-[20px] bg-white p-4 border transition-all cursor-pointer flex flex-col gap-2.5 min-w-0 ${
        isSelected
          ? 'border-[#CC4317] ring-2 ring-[#CC4317]/20 shadow-sm'
          : 'border-[#E7E5E2] hover:border-[#8A8A8A]'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <PlateChip plate={wo.plate_current} />
        <span className="font-mono text-[12px] text-[#6B6B6B] tabular-nums">
          {wo.wo_number}
        </span>
      </div>

      <div className="text-[14px] font-bold text-[#111111]">
        {wo.brand} {wo.model}
      </div>

      <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E7E5E2]">
        <span
          data-status={badge.status}
          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap shrink-0 ${badge.cls}`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${badge.dotColor}`} />
          <BadgeIcon className="w-3 h-3 stroke-[2] shrink-0" aria-hidden="true" />
          <span>{badge.label}</span>
        </span>
        <span className="text-[12px] font-medium text-[#6B6B6B] truncate">{techLabel}</span>
      </div>
    </div>
  );
};
