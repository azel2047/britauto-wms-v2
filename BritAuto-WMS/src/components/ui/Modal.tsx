import React, { useEffect, useId, useRef } from 'react';
import { X, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './Button';

let supportsDisplayTransitionCache: boolean | undefined;
function canTransitionDisplay(): boolean {
  if (supportsDisplayTransitionCache !== undefined) return supportsDisplayTransitionCache;
  if (typeof window === 'undefined' || !window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  supportsDisplayTransitionCache = getComputedStyle(probe).display === 'block';
  probe.remove();
  return supportsDisplayTransitionCache;
}

function supportsTopLayerExit(): boolean {
  return Boolean(window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay());
}

export const Modal: React.FC<{
  open?: boolean;
  isOpen?: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidth?: string;
}> = ({ open, isOpen, onClose, title, children, maxWidth = 'max-w-md' }) => {
  const visible = open ?? isOpen ?? false;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (visible) {
      dialog.removeAttribute('data-closing');
      if (!dialog.open) {
        dialog.showModal();
      }
      return;
    }

    if (dialog.open) {
      if (supportsTopLayerExit()) {
        dialog.close();
      } else {
        dialog.setAttribute('data-closing', '');
        const anims = dialog.getAnimations({ subtree: true });
        Promise.race([
          Promise.allSettled(anims.map(a => a.finished)),
          new Promise(r => setTimeout(r, 350)),
        ]).finally(() => {
          if (dialog.hasAttribute('data-closing')) {
            dialog.removeAttribute('data-closing');
            if (dialog.open) dialog.close();
          }
        });
      }
    }
  }, [visible]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onCancel = (e: Event) => {
      e.preventDefault();
      onClose();
    };
    dialog.addEventListener('cancel', onCancel);
    return () => dialog.removeEventListener('cancel', onCancel);
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="ba-dialog no-print"
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`w-[calc(100vw-24px)] sm:w-full ${maxWidth} bg-[var(--ba-surface)] rounded-[12px] border border-[var(--ba-border)] shadow-[var(--shadow-overlay)] overflow-hidden flex flex-col max-h-[88dvh]`}
      >
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-[var(--ba-border-subtle)]">
          <h2 id={titleId} className="text-[15px] font-semibold text-[var(--ba-ink)]">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="w-9 h-9 sm:w-8 sm:h-8 rounded-[10px] flex items-center justify-center text-[var(--ba-ink-muted)] hover:bg-[var(--ba-inset)] hover:text-[var(--ba-ink)] spring-press shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4 stroke-[2]" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto">{children}</div>
      </div>
    </dialog>
  );
};

export const ConfirmModal: React.FC<{
  open?: boolean;
  isOpen?: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  isPending?: boolean;
  isDanger?: boolean;
}> = ({
  open,
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Konfirmasi',
  cancelLabel = 'Batal',
  isPending = false,
  isDanger = false,
}) => (
  <Modal open={open ?? isOpen} onClose={onClose} title={title} maxWidth="max-w-md">
    <div className="space-y-5">
      <p className="text-[13.5px] leading-relaxed text-[var(--ba-ink-secondary)]">{message}</p>
      <div className="flex items-center justify-end gap-2 pt-1">
        <Button variant="secondary" onClick={onClose}>
          {cancelLabel}
        </Button>
        <Button
          variant={isDanger ? 'danger' : 'primary'}
          disabled={isPending}
          onClick={() => {
            onConfirm();
            onClose();
          }}
        >
          {isPending ? 'Memproses...' : confirmLabel}
        </Button>
      </div>
    </div>
  </Modal>
);

export const EmptyState: React.FC<{
  icon: React.ElementType;
  message?: string;
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  action?: { label: string; onClick: () => void };
}> = ({ icon: Icon, message, title, description, actionLabel, onAction, action }) => {
  const displayTitle = title || message || 'Tidak ada data';
  const displayDesc = description || (title ? message : undefined);
  const clickHandler = action?.onClick || onAction;
  const label = action?.label || actionLabel;

  return (
    <div className="rounded-[20px] bg-[var(--ba-surface)] border border-[var(--ba-border)] p-8 sm:p-10 text-center flex flex-col items-center justify-center my-3">
      <div className="w-10 h-10 rounded-[14px] bg-[var(--ba-inset)] border border-[var(--ba-border-subtle)] flex items-center justify-center text-[var(--ba-ink-muted)] mb-3">
        <Icon className="w-5 h-5 stroke-[1.75]" aria-hidden="true" />
      </div>
      <h3 className="text-[14px] font-semibold text-[var(--ba-ink)]">{displayTitle}</h3>
      {displayDesc && (
        <p className="text-[13px] text-[var(--ba-ink-secondary)] mt-1 max-w-sm">{displayDesc}</p>
      )}
      {label && clickHandler && (
        <div className="mt-4">
          <Button variant="primary" size="sm" onClick={clickHandler}>
            {label}
          </Button>
        </div>
      )}
    </div>
  );
};

export const ErrorCard: React.FC<{
  message?: string;
  onRetry?: () => void;
}> = ({ message = 'Gagal memuat data dari server. Periksa koneksi lalu coba lagi.', onRetry }) => (
  <div
    role="alert"
    className="rounded-[20px] border border-[var(--ba-error)]/40 bg-[var(--ba-error-bg)] p-4 flex items-center justify-between gap-4 my-3"
  >
    <div className="flex items-start gap-2.5 text-[var(--ba-error)] text-[13px] leading-5">
      <AlertCircle className="w-4 h-4 stroke-[2] shrink-0 mt-0.5" aria-hidden="true" />
      <span>{message}</span>
    </div>
    {onRetry && (
      <Button variant="danger" size="sm" onClick={onRetry} className="shrink-0">
        Coba lagi
      </Button>
    )}
  </div>
);

export const TableSkeleton: React.FC<{ rows?: number }> = ({ rows = 5 }) => (
  <div
    className="rounded-[20px] bg-[var(--ba-surface)] border border-[var(--ba-border)] p-0 overflow-hidden divide-y divide-[var(--ba-border-subtle)]"
    aria-busy="true"
    aria-label="Memuat data"
  >
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="h-12 px-4 flex items-center justify-between gap-4 animate-pulse">
        <div className="h-3.5 w-24 rounded bg-[var(--ba-inset)]" />
        <div className="h-3.5 w-44 rounded bg-[var(--ba-inset)] hidden sm:block" />
        <div className="h-3.5 w-20 rounded bg-[var(--ba-inset)]" />
      </div>
    ))}
  </div>
);

export const PaginationBar: React.FC<{
  page?: number;
  currentPage?: number;
  pageSize?: number;
  totalItems?: number;
  totalPages?: number;
  onPageChange: (page: number) => void;
}> = ({ page, currentPage, pageSize = 20, totalItems, totalPages: propTotalPages, onPageChange }) => {
  const activePage = page ?? currentPage ?? 1;
  const calculatedTotalPages =
    propTotalPages ?? (totalItems !== undefined ? Math.max(1, Math.ceil(totalItems / pageSize)) : 1);

  if (calculatedTotalPages <= 1) return null;

  const start = (activePage - 1) * pageSize + 1;
  const end = totalItems !== undefined ? Math.min(totalItems, activePage * pageSize) : activePage * pageSize;

  return (
    <div className="flex items-center justify-between gap-4 px-4 py-2.5 border-t border-[var(--ba-border-subtle)] bg-[var(--ba-surface)] text-[12.5px] text-[var(--ba-ink-secondary)]">
      <span className="tabular-nums">
        {totalItems !== undefined
          ? `Menampilkan ${start}–${end} dari ${totalItems}`
          : `Halaman ${activePage} dari ${calculatedTotalPages}`}
      </span>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={activePage <= 1}
          onClick={() => onPageChange(activePage - 1)}
          aria-label="Halaman sebelumnya"
          className="w-7 h-7 rounded-[10px] border border-[var(--ba-border)] bg-[var(--ba-surface)] flex items-center justify-center text-[var(--ba-ink)] hover:bg-[var(--ba-inset)] disabled:opacity-40 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4 stroke-[2]" />
        </button>
        <span className="px-2 font-mono tabular-nums text-[var(--ba-ink)] font-semibold text-[12.5px]">
          {activePage} / {calculatedTotalPages}
        </span>
        <button
          type="button"
          disabled={activePage >= calculatedTotalPages}
          onClick={() => onPageChange(activePage + 1)}
          aria-label="Halaman berikutnya"
          className="w-7 h-7 rounded-[10px] border border-[var(--ba-border)] bg-[var(--ba-surface)] flex items-center justify-center text-[var(--ba-ink)] hover:bg-[var(--ba-inset)] disabled:opacity-40 cursor-pointer"
        >
          <ChevronRight className="w-4 h-4 stroke-[2]" />
        </button>
      </div>
    </div>
  );
};

export const FilterChip: React.FC<{
  active: boolean;
  onClick: () => void;
  children?: React.ReactNode;
  label?: string;
  count?: number;
}> = ({ active, onClick, children, label, count }) => {
  const content = children || label;
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-1.5 h-8 px-3 rounded-[14px] text-[12.5px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
        active
          ? 'bg-[var(--ba-ink)] text-[var(--ba-surface)] border-[var(--ba-ink)]'
          : 'bg-[var(--ba-surface)] text-[var(--ba-ink-secondary)] border-[var(--ba-border)] hover:border-[var(--ba-border-strong)] hover:text-[var(--ba-ink)]'
      }`}
    >
      <span>{content}</span>
      {typeof count === 'number' && (
        <span
          className={`font-mono text-[10.5px] px-1.5 py-0.5 rounded-[4px] tabular-nums leading-none ${
            active ? 'bg-white/20 text-[var(--ba-surface)]' : 'bg-[var(--ba-inset)] text-[var(--ba-ink-secondary)]'
          }`}
        >
          {count}
        </span>
      )}
    </button>
  );
};
