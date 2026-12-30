import React from 'react';
import { Search } from 'lucide-react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ElementType;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  icon: Icon,
  className = '',
  id,
  ...props
}) => {
  const inputId = id || props.name;

  return (
    <div className="flex flex-col gap-1 w-full">
      {label && (
        <label htmlFor={inputId} className="text-[12.5px] font-semibold text-[var(--ba-ink)]">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {Icon && (
          <Icon className="w-4 h-4 text-[var(--ba-ink-muted)] absolute left-3 pointer-events-none" aria-hidden="true" />
        )}
        <input
          id={inputId}
          className={`h-10 w-full rounded-[14px] border border-[var(--ba-border)] bg-[var(--ba-surface)] px-3.5 text-[13.5px] text-[var(--ba-ink)] placeholder:text-[var(--ba-ink-muted)] transition-colors hover:border-[var(--ba-border-strong)] focus:border-[var(--ba-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ba-primary)]/15 disabled:bg-[var(--ba-inset)] ${
            Icon ? 'pl-10' : ''
          } ${error ? 'border-[var(--ba-error)] focus:border-[var(--ba-error)]' : ''} ${className}`}
          {...props}
        />
      </div>
      {error && <span className="text-[12px] font-medium text-[var(--ba-error)]">{error}</span>}
    </div>
  );
};

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
}

export const Select: React.FC<SelectProps> = ({
  label,
  error,
  children,
  className = '',
  id,
  ...props
}) => {
  const selectId = id || props.name;

  return (
    <div className="flex flex-col gap-1 w-full">
      {label && (
        <label htmlFor={selectId} className="text-[12.5px] font-semibold text-[var(--ba-ink)]">
          {label}
        </label>
      )}
      <select
        id={selectId}
        className={`h-10 w-full rounded-[14px] border border-[var(--ba-border)] bg-[var(--ba-surface)] px-3.5 text-[13.5px] text-[var(--ba-ink)] transition-colors hover:border-[var(--ba-border-strong)] focus:border-[var(--ba-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ba-primary)]/15 disabled:bg-[var(--ba-inset)] cursor-pointer ${
          error ? 'border-[var(--ba-error)]' : ''
        } ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && <span className="text-[12px] font-medium text-[var(--ba-error)]">{error}</span>}
    </div>
  );
};

export const SearchPill: React.FC<{
  value: string;
  onChange: (val: string) => void;
  onSubmit?: (e: React.FormEvent) => void;
  placeholder?: string;
  className?: string;
  inputRef?: React.RefObject<HTMLInputElement | null>;
  ariaLabel?: string;
}> = ({
  value,
  onChange,
  onSubmit,
  placeholder = 'Cari plat, nama, atau telepon...',
  className = '',
  inputRef,
  ariaLabel = 'Pencarian',
}) => {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSubmit) onSubmit(e);
  };

  return (
    <form onSubmit={handleSubmit} className={`relative flex items-center ${className}`}>
      <Search className="w-4 h-4 text-[var(--ba-ink-muted)] absolute left-3.5 pointer-events-none" aria-hidden="true" />
      <input
        ref={inputRef}
        type="search"
        value={value}
        onChange={e => onChange(e.target.value)}
        aria-label={ariaLabel}
        placeholder={placeholder}
        className="w-full h-9 pl-10 pr-12 rounded-full border border-[var(--ba-border)] bg-[var(--ba-inset)] focus:bg-[var(--ba-surface)] text-[13px] text-[var(--ba-ink)] placeholder:text-[var(--ba-ink-muted)] transition-all hover:border-[var(--ba-border-strong)] focus:border-[var(--ba-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ba-primary)]/15"
      />
      <kbd className="hidden lg:inline-flex items-center px-2 py-0.5 rounded-full bg-[var(--ba-surface)] border border-[var(--ba-border)] text-[10px] font-mono text-[var(--ba-ink-muted)] absolute right-2 pointer-events-none">
        ⌘K
      </kbd>
    </form>
  );
};
