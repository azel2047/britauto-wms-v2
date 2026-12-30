import React, { useState, useRef, useEffect } from 'react';
import { Search, ChevronDown, Check, X } from 'lucide-react';

export interface SearchSelectOption {
  value: string;
  label: string;
  sublabel?: string;
}

export interface SearchSelectProps {
  options: SearchSelectOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  label?: string;
  className?: string;
}

/**
 * Combobox filter + pilih dalam satu input rapi.
 * Menggantikan pasangan input cari + dropdown <select> yang terpisah.
 */
export const SearchSelect: React.FC<SearchSelectProps> = ({
  options,
  value,
  onChange,
  placeholder = 'Pilih item...',
  searchPlaceholder = 'Ketik untuk memfilter...',
  emptyText = 'Tidak ada hasil yang cocok.',
  label,
  className = '',
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const selected = options.find(o => o.value === value);

  const filtered = query.trim()
    ? options.filter(o => {
        const needle = query.toLowerCase();
        return (
          o.label.toLowerCase().includes(needle) ||
          (o.sublabel && o.sublabel.toLowerCase().includes(needle)) ||
          o.value.toLowerCase().includes(needle)
        );
      })
    : options;

  useEffect(() => {
    const onOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutsideClick);
    return () => document.removeEventListener('mousedown', onOutsideClick);
  }, []);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 20);
    } else {
      setQuery('');
    }
  }, [open]);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {label && (
        <label className="block text-[12px] leading-4 font-medium text-[var(--ba-ink)] mb-1.5">
          {label}
        </label>
      )}
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        className="w-full wc-input flex items-center justify-between gap-2 text-left cursor-pointer"
      >
        <span className={`truncate ${selected ? 'text-[var(--ba-ink)]' : 'text-[var(--ba-ink-muted)]'}`}>
          {selected ? selected.label : placeholder}
        </span>
        <div className="flex items-center gap-1 shrink-0">
          {selected && (
            <span
              role="button"
              tabIndex={0}
              aria-label="Hapus pilihan"
              onClick={e => {
                e.stopPropagation();
                onChange('');
              }}
              onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.stopPropagation();
                  onChange('');
                }
              }}
              className="p-0.5 rounded hover:bg-[var(--ba-inset)] text-[var(--ba-ink-muted)] hover:text-[var(--ba-ink)]"
            >
              <X className="w-3.5 h-3.5" />
            </span>
          )}
          <ChevronDown className="w-4 h-4 text-[var(--ba-ink-muted)]" />
        </div>
      </button>

      {open && (
        <div className="absolute z-40 mt-1.5 w-full rounded-[20px] border border-[var(--ba-border)] bg-[var(--ba-surface)] shadow-[var(--shadow-overlay)] overflow-hidden">
          <div className="p-2 border-b border-[var(--ba-border-subtle)] relative">
            <Search className="w-3.5 h-3.5 text-[var(--ba-ink-muted)] absolute left-4.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full h-8 pl-8 pr-2.5 rounded-[10px] border border-[var(--ba-border)] bg-[var(--ba-canvas)] text-[12.5px] text-[var(--ba-ink)] focus:outline-none focus:border-[var(--ba-primary)]"
            />
          </div>
          <ul className="max-h-56 overflow-y-auto divide-y divide-[var(--ba-border-subtle)]" role="listbox">
            {filtered.length === 0 ? (
              <li className="px-3 py-4 text-center text-[12.5px] text-[var(--ba-ink-muted)]">
                {emptyText}
              </li>
            ) : (
              filtered.map(opt => {
                const isSelected = opt.value === value;
                return (
                  <li key={opt.value}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        onChange(opt.value);
                        setOpen(false);
                      }}
                      className={`w-full px-3 py-2 text-left flex items-center justify-between gap-2 text-[13px] cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-[var(--ba-accent-soft)] text-[var(--ba-primary-text)] font-semibold'
                          : 'text-[var(--ba-ink)] hover:bg-[var(--ba-inset)]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="truncate">{opt.label}</div>
                        {opt.sublabel && (
                          <div className="text-[11px] text-[var(--ba-ink-muted)] truncate">
                            {opt.sublabel}
                          </div>
                        )}
                      </div>
                      {isSelected && <Check className="w-4 h-4 shrink-0" />}
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
};
