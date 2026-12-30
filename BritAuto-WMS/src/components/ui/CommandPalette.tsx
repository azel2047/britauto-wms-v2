import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, CornerDownLeft, Car, ArrowRight, X } from 'lucide-react';
import type { RoleNavItem } from '../layout/AppShell';

export interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  navItems: RoleNavItem[];
  extraItems?: RoleNavItem[];
}

/**
 * Command Palette global (Ctrl+K / ⌘K).
 * - Cari & pindah cepat ke halaman sesuai hak akses role aktif.
 * - Bisa langsung lompat ke pencarian kendaraan/plat bila teks tidak cocok dengan nama menu.
 */
export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onClose,
  navItems,
  extraItems = [],
}) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const allPages = useMemo(() => {
    const seen = new Set<string>();
    return [...navItems, ...extraItems].filter(item => {
      if (seen.has(item.to)) return false;
      seen.add(item.to);
      return true;
    });
  }, [navItems, extraItems]);

  const filteredPages = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allPages;
    return allPages.filter(
      item => item.label.toLowerCase().includes(q) || item.to.toLowerCase().includes(q)
    );
  }, [allPages, query]);

  const totalItems = filteredPages.length + (query.trim() ? 1 : 0);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!open) return null;

  const go = (to: string) => {
    onClose();
    navigate(to);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex(i => (totalItems ? (i + 1) % totalItems : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex(i => (totalItems ? (i - 1 + totalItems) % totalItems : 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (activeIndex < filteredPages.length) {
        go(filteredPages[activeIndex].to);
      } else if (query.trim()) {
        go(`/vehicles?q=${encodeURIComponent(query.trim())}`);
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-label="Navigasi & Pencarian Cepat"
      onKeyDown={handleKeyDown}
    >
      <div
        className="fixed inset-0 bg-black/35 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-lg rounded-[12px] border border-[var(--ba-border)] bg-[var(--ba-surface)] shadow-[var(--shadow-overlay)] overflow-hidden">
        {/* Search Input */}
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-[var(--ba-border-subtle)]">
          <Search className="w-4 h-4 text-[var(--ba-ink-muted)] shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Ketik nama halaman (mis. Invoice, Stok, WO) atau plat nomor..."
            className="flex-1 bg-transparent text-[14px] text-[var(--ba-ink)] placeholder:text-[var(--ba-ink-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="w-6 h-6 rounded-[10px] flex items-center justify-center text-[var(--ba-ink-muted)] hover:text-[var(--ba-ink)] hover:bg-[var(--ba-inset)] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-72 overflow-y-auto p-2 space-y-1">
          {filteredPages.length > 0 && (
            <div className="px-2.5 pt-1 pb-1 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[var(--ba-ink-muted)]">
              Halaman sesuai peran
            </div>
          )}

          {filteredPages.map((item, idx) => {
            const Icon = item.icon;
            const active = idx === activeIndex;
            return (
              <button
                key={item.to}
                type="button"
                onClick={() => go(item.to)}
                onMouseEnter={() => setActiveIndex(idx)}
                className={`w-full px-3 py-2 rounded-[14px] flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--ba-accent-soft)] text-[var(--ba-primary-text)]'
                    : 'text-[var(--ba-ink)] hover:bg-[var(--ba-inset)]'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="text-[13px] font-semibold truncate">{item.label}</span>
                  <span className="text-[11px] font-mono text-[var(--ba-ink-muted)] truncate">
                    {item.to}
                  </span>
                </div>
                {active && <CornerDownLeft className="w-3.5 h-3.5 shrink-0 opacity-75" />}
              </button>
            );
          })}

          {query.trim() && (
            <button
              type="button"
              onClick={() => go(`/vehicles?q=${encodeURIComponent(query.trim())}`)}
              onMouseEnter={() => setActiveIndex(filteredPages.length)}
              className={`w-full px-3 py-2 rounded-[14px] flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                activeIndex === filteredPages.length
                  ? 'bg-[var(--ba-accent-soft)] text-[var(--ba-primary-text)]'
                  : 'text-[var(--ba-ink)] hover:bg-[var(--ba-inset)]'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Car className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="text-[13px] truncate">
                  Cari kendaraan/plat: <strong>"{query.trim()}"</strong>
                </span>
              </div>
              <ArrowRight className="w-3.5 h-3.5 shrink-0 opacity-75" />
            </button>
          )}

          {filteredPages.length === 0 && !query.trim() && (
            <div className="py-6 text-center text-[13px] text-[var(--ba-ink-muted)]">
              Tidak ada halaman yang tersedia.
            </div>
          )}
        </div>

        {/* Footer hint */}
        <div className="px-4 py-2 border-t border-[var(--ba-border-subtle)] bg-[var(--ba-inset)]/50 flex items-center justify-between text-[11px] text-[var(--ba-ink-muted)]">
          <span>↑↓ pilih · Enter buka · Esc tutup</span>
          <span className="font-mono">⌘K / Ctrl+K</span>
        </div>
      </div>
    </div>
  );
};
