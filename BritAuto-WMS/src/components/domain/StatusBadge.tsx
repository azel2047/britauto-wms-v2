import React from 'react';
import {
  Clock,
  UserCheck,
  Wrench,
  CheckCircle2,
  ClipboardCheck,
  Lock,
  XCircle,
  AlertTriangle,
  Inbox,
} from 'lucide-react';

export interface WorkOrderStateInput {
  status?: string;
  effectiveStatus?: string;
  kanbanCol?: string;
  has_waiting_part?: boolean | number;
  waiting_part_jobs?: number;
  waiting_part?: boolean | number;
  jobs?: Array<{ status?: string; waiting_part?: boolean | number }>;
}

export interface BadgeConfig {
  status: string;
  label: string;
  cls: string;
  dotColor: string;
  Icon: React.ElementType;
}

export const PlateChip: React.FC<{
  plate?: string;
  size?: 'sm' | 'lg';
  isOld?: boolean;
  isMasked?: boolean;
  className?: string;
}> = ({ plate = '-', size = 'sm', isOld = false, isMasked = false, className = '' }) => {
  let displayPlate = plate;
  if (isMasked && plate && plate.length > 5) {
    const parts = plate.split(' ');
    if (parts.length >= 2) {
      displayPlate = `${parts[0]} ${parts[1].slice(0, 2)}** ${parts.slice(2).join(' ')}`.trim();
    } else {
      displayPlate = `${plate.slice(0, 3)}****`;
    }
  }

  return (
    <span
      className={`${size === 'lg' ? 'plate-chip-lg' : 'plate-chip'} ${
        isOld ? 'plate-chip-old' : ''
      } ${className}`}
    >
      <span>{displayPlate}</span>
      {isOld && (
        <span className="ml-1.5 px-1 py-0.2 rounded bg-[var(--ba-inset)] text-[10px] text-[var(--ba-ink-secondary)] uppercase font-sans font-medium">
          Lama
        </span>
      )}
    </span>
  );
};

export function resolveWorkOrderStatus(status?: string, workOrder?: WorkOrderStateInput): string {
  const raw = workOrder?.effectiveStatus || status || workOrder?.status || 'MENUNGGU_PENUGASAN';

  if (raw === 'DIBATALKAN') return 'DIBATALKAN';
  if (raw === 'DITUTUP') return 'DITUTUP';

  const hasJobWaitingPart = Array.isArray(workOrder?.jobs)
    ? workOrder!.jobs.some(j => j.status === 'MENUNGGU_PART' || Boolean(j.waiting_part))
    : false;

  const isWaitingPart =
    raw === 'MENUNGGU_PART' ||
    workOrder?.kanbanCol === 'MENUNGGU_PART' ||
    Boolean(workOrder?.has_waiting_part) ||
    Number(workOrder?.waiting_part_jobs || 0) > 0 ||
    Boolean(workOrder?.waiting_part) ||
    hasJobWaitingPart;

  if (isWaitingPart && raw !== 'SELESAI_DIKERJAKAN' && raw !== 'DIPERIKSA') {
    return 'MENUNGGU_PART';
  }
  if (raw === 'MENUNGGU_PART' || workOrder?.kanbanCol === 'MENUNGGU_PART') {
    return 'MENUNGGU_PART';
  }

  if (raw === 'DIPERIKSA') return 'DIPERIKSA';
  if (raw === 'SELESAI_DIKERJAKAN' || raw === 'SIAP_INVOICE') return 'SELESAI_DIKERJAKAN';
  if (raw === 'DIKERJAKAN' || raw === 'BERJALAN' || raw === 'IN_PROGRESS') return 'DIKERJAKAN';
  if (raw === 'DITUGASKAN' || raw === 'ASSIGNED') return 'DITUGASKAN';
  if (raw === 'MENUNGGU_PENUGASAN' || raw === 'DITERIMA' || raw === 'RECEIVED') return 'MENUNGGU_PENUGASAN';

  return raw;
}

export function getWorkOrderBadgeConfig(status?: string, workOrder?: WorkOrderStateInput): BadgeConfig {
  const resolved = resolveWorkOrderStatus(status, workOrder);

  const labelMap: Record<string, string> = {
    MENUNGGU_PENUGASAN: 'Menunggu',
    DITUGASKAN: 'Ditugaskan',
    DIKERJAKAN: 'Dikerjakan',
    MENUNGGU_PART: 'Tunggu part',
    SELESAI_DIKERJAKAN: 'Diperiksa',
    DIPERIKSA: 'Siap',
    DITUTUP: 'Selesai',
    DIBATALKAN: 'Batal',
  };

  const map: Record<string, { cls: string; dotColor: string; Icon: React.ElementType }> = {
    MENUNGGU_PENUGASAN: {
      cls: 'bg-[var(--ba-warning-bg)] text-[var(--ba-warning)]',
      dotColor: 'bg-[var(--ba-warning)]',
      Icon: Inbox,
    },
    DITUGASKAN: {
      cls: 'bg-[var(--ba-info-bg)] text-[var(--ba-info)]',
      dotColor: 'bg-[var(--ba-info)]',
      Icon: UserCheck,
    },
    DIKERJAKAN: {
      cls: 'bg-[var(--ba-success-bg)] text-[var(--ba-success)]',
      dotColor: 'bg-[var(--ba-success)]',
      Icon: Wrench,
    },
    MENUNGGU_PART: {
      cls: 'bg-[var(--ba-warning-bg)] text-[var(--ba-warning)]',
      dotColor: 'bg-[var(--ba-warning)]',
      Icon: AlertTriangle,
    },
    SELESAI_DIKERJAKAN: {
      cls: 'bg-[var(--ba-info-bg)] text-[var(--ba-info)]',
      dotColor: 'bg-[var(--ba-info)]',
      Icon: ClipboardCheck,
    },
    DIPERIKSA: {
      cls: 'bg-[var(--ba-success-bg)] text-[var(--ba-success)]',
      dotColor: 'bg-[var(--ba-success)]',
      Icon: CheckCircle2,
    },
    DITUTUP: {
      cls: 'bg-[var(--ba-inset)] text-[var(--ba-ink)]',
      dotColor: 'bg-[var(--ba-ink)]',
      Icon: Lock,
    },
    DIBATALKAN: {
      cls: 'bg-[var(--ba-error-bg)] text-[var(--ba-error)]',
      dotColor: 'bg-[var(--ba-error)]',
      Icon: XCircle,
    },
  };

  const cfg = map[resolved] || {
    cls: 'bg-[var(--ba-inset)] text-[var(--ba-ink-secondary)]',
    dotColor: 'bg-[var(--ba-ink-secondary)]',
    Icon: Clock,
  };
  const label = labelMap[resolved] || resolved;

  return {
    status: resolved,
    label,
    cls: cfg.cls,
    dotColor: cfg.dotColor,
    Icon: cfg.Icon,
  };
}

export function getWorkOrderRailClass(status?: string, workOrder?: WorkOrderStateInput): string {
  const resolved = resolveWorkOrderStatus(status, workOrder);
  switch (resolved) {
    case 'MENUNGGU_PENUGASAN':
    case 'MENUNGGU_PART':
      return 'row-rail-warning';
    case 'DITUGASKAN':
    case 'SELESAI_DIKERJAKAN':
      return 'row-rail-info';
    case 'DIKERJAKAN':
    case 'DIPERIKSA':
      return 'row-rail-success';
    case 'DIBATALKAN':
      return 'row-rail-error';
    case 'DITUTUP':
      return 'row-rail-muted';
    default:
      return '';
  }
}

export const StatusChip: React.FC<{
  status?: string;
  label?: string;
  workOrder?: WorkOrderStateInput;
  kind?: 'wo' | 'job' | 'invoice' | 'stock' | 'warranty';
  className?: string;
}> = ({ status = '', label: customLabel, workOrder, kind = 'wo', className = '' }) => {
  if (kind === 'stock') {
    const isLow = status === 'LOW' || status === 'KRITIS';
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[10px] border text-[11.5px] font-semibold whitespace-nowrap ${
          isLow
            ? 'bg-[var(--ba-error-bg)] text-[var(--ba-error)] border-[var(--ba-error)]/20'
            : 'bg-[var(--ba-success-bg)] text-[var(--ba-success)] border-[var(--ba-success)]/20'
        } ${className}`}
      >
        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${isLow ? 'bg-[var(--ba-error)]' : 'bg-[var(--ba-success)]'}`} />
        <span>{customLabel || (isLow ? 'Stok Menipis' : 'Cukup')}</span>
      </span>
    );
  }

  const badge = getWorkOrderBadgeConfig(status, workOrder);
  const Icon = badge.Icon;
  const label = customLabel || badge.label;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[10px] border border-current/15 text-[11.5px] font-semibold whitespace-nowrap ${badge.cls} ${className}`}
    >
      <Icon className="w-3 h-3 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
};

export const StatusBadge = StatusChip;

export const TimerChip: React.FC<{ baseMinutes?: number; active?: boolean }> = ({
  baseMinutes = 0,
  active = false,
}) => {
  const [seconds, setSeconds] = React.useState(baseMinutes * 60);

  React.useEffect(() => {
    if (!active) return;
    const interval = setInterval(() => setSeconds(s => s + 1), 1000);
    return () => clearInterval(interval);
  }, [active]);

  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  const formatted = `${h > 0 ? `${h}:` : ''}${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;

  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[4px] bg-[var(--ba-ink)] text-[var(--ba-surface)] font-mono text-[12px] font-semibold tabular-nums">
      <span className="w-1.5 h-1.5 rounded-full bg-[var(--ba-accent)] animate-pulse" />
      <span>{formatted}</span>
    </span>
  );
};
