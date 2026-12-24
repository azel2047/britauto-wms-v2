import React, { useEffect } from 'react';
import { X, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './Button';

export const Modal: React.FC<{
  open?: boolean;
  isOpen?: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidth?: string;
}> = ({ open, isOpen, onClose, title, children, maxWidth = 'max-w-md' }) => {
  const visible = open ?? isOpen ?? false;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (visible) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [visible, onClose]);

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111111]/40 backdrop-blur-xs overflow-y-auto no-print"
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className={`w-full ${maxWidth} bg-white rounded-[24px] border border-[#E7E5E2] shadow-[0_12px_32px_rgba(17,17,17,0.12)] overflow-hidden flex flex-col max-h-[90vh]`}
      >
        <div className="flex items-center justify-between gap-3 px-6 py-4 border-b border-[#E7E5E2]">
          <h2 id="modal-title" className="text-[17px] font-bold text-[#111111]">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#6B6B6B] hover:bg-[#F3F2F0] hover:text-[#111111] transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5 stroke-[2]" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">{children}</div>
      </div>
    </div>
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
    <div className="space-y-6">
      <p className="text-[14px] leading-relaxed text-[#5B5B5B]">{message}</p>
      <div className="flex items-center justify-end gap-2.5 pt-2">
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
    <div className="rounded-[24px] bg-white border border-[#E7E5E2] p-8 sm:p-12 text-center flex flex-col items-center justify-center my-4">
      <div className="w-12 h-12 rounded-full bg-[#F3F2F0] flex items-center justify-center text-[#111111] mb-3">
        <Icon className="w-6 h-6 stroke-[1.8]" aria-hidden="true" />
      </div>
      <h3 className="text-[16px] font-bold text-[#111111]">{displayTitle}</h3>
      {displayDesc && (
        <p className="text-[14px] text-[#5B5B5B] mt-1 max-w-sm">{displayDesc}</p>
      )}
      {label && clickHandler && (
        <div className="mt-5">
          <Button variant="primary" onClick={clickHandler}>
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
    className="rounded-[24px] border border-[#B42318] bg-[#FCE8E6] p-5 flex items-center justify-between gap-4 my-4"
  >
    <div className="flex items-start gap-2.5 text-[#B42318] text-[14px] leading-5">
      <AlertCircle className="w-5 h-5 stroke-[2] shrink-0 mt-0.5" aria-hidden="true" />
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
    className="rounded-[24px] bg-white border border-[#E7E5E2] p-0 overflow-hidden divide-y divide-[#E7E5E2]"
    aria-busy="true"
    aria-label="Memuat data"
  >
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="h-14 px-6 flex items-center justify-between gap-4 animate-pulse">
        <div className="h-4 w-28 rounded-full bg-[#F3F2F0]" />
        <div className="h-4 w-48 rounded-full bg-[#F3F2F0] hidden sm:block" />
        <div className="h-4 w-20 rounded-full bg-[#F3F2F0]" />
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
    <div className="flex items-center justify-between gap-4 px-6 py-3.5 border-t border-[#E7E5E2] bg-white text-[13px] text-[#5B5B5B] rounded-b-[24px]">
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
          className="w-8 h-8 rounded-full border border-[#8A8A8A] bg-white flex items-center justify-center text-[#111111] disabled:opacity-40 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4 stroke-[2]" />
        </button>
        <span className="px-2 font-mono tabular-nums text-[#111111] font-semibold text-[13px]">
          {activePage} / {calculatedTotalPages}
        </span>
        <button
          type="button"
          disabled={activePage >= calculatedTotalPages}
          onClick={() => onPageChange(activePage + 1)}
          aria-label="Halaman berikutnya"
          className="w-8 h-8 rounded-full border border-[#8A8A8A] bg-white flex items-center justify-center text-[#111111] disabled:opacity-40 cursor-pointer"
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
      className={`inline-flex items-center justify-center gap-1.5 min-h-[38px] px-4 py-1.5 rounded-full text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
        active
          ? 'bg-[#111111] text-white'
          : 'bg-white text-[#5B5B5B] border border-[#E7E5E2] hover:border-[#8A8A8A] hover:text-[#111111]'
      }`}
    >
      <span>{content}</span>
      {typeof count === 'number' && (
        <span
          className={`font-mono text-[11px] px-1.5 py-0.2 rounded-full tabular-nums ${
            active ? 'bg-white text-[#111111]' : 'bg-[#F3F2F0] text-[#5B5B5B]'
          }`}
        >
          {count}
        </span>
      )}
    </button>
  );
};
