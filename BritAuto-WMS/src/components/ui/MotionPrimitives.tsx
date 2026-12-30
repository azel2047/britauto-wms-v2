import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Progressive-enhancement wrapper for Same-Document View Transitions
 * (shared-element morph & layout transitions).
 */
export function runViewTransition(update: () => void, onFinished?: () => void) {
  const doc = document as Document & {
    startViewTransition?: (cb: () => void) => { finished: Promise<void> };
  };
  if (!doc.startViewTransition || prefersReducedMotion()) {
    update();
    onFinished?.();
    return;
  }
  const transition = doc.startViewTransition(() => {
    update();
  });
  transition.finished.finally(() => {
    onFinished?.();
  });
}

/**
 * RollingNumber: animates numeric KPI counters with tabular-nums,
 * respecting prefers-reduced-motion.
 */
export const RollingNumber: React.FC<{
  value: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  format?: (n: number) => string;
  className?: string;
}> = ({ value, duration = 650, prefix = '', suffix = '', format, className = '' }) => {
  const [display, setDisplay] = useState(value);
  const fromRef = useRef(0);

  useEffect(() => {
    if (prefersReducedMotion()) {
      fromRef.current = value;
      setDisplay(value);
      return;
    }
    const startVal = fromRef.current;
    const diff = value - startVal;
    if (diff === 0) return;

    let raf = 0;
    const t0 = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      const next = Math.round(startVal + diff * eased);
      setDisplay(next);
      if (p < 1) {
        raf = requestAnimationFrame(step);
      } else {
        fromRef.current = value;
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);

  const formatted = format ? format(display) : display.toLocaleString('id-ID');
  return (
    <span className={`tabular-nums ${className}`}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
};

const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

/**
 * TextScramble: precision character-settle effect on mount or text change.
 * Instantly shows final text under prefers-reduced-motion.
 */
export const TextScramble: React.FC<{
  text: string;
  className?: string;
  duration?: number;
}> = ({ text, className = '', duration = 520 }) => {
  const [shown, setShown] = useState(text);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setShown(text);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const revealed = Math.floor(p * text.length);
      let out = '';
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (ch === ' ' || ch === '.' || ch === '-' || i < revealed) {
          out += ch;
        } else {
          out += SCRAMBLE_CHARS[(i * 7 + Math.floor(now / 35)) % SCRAMBLE_CHARS.length];
        }
      }
      setShown(out);
      if (p < 1) raf = requestAnimationFrame(tick);
      else setShown(text);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [text, duration]);

  return <span className={className}>{shown}</span>;
};

/**
 * MarqueeStrip: accessible horizontal marquee with WCAG 2.2.2 Pause/Play control.
 */
export const MarqueeStrip: React.FC<{
  items: string[];
  label?: string;
  className?: string;
}> = ({ items, label = 'Merek dan kapabilitas', className = '' }) => {
  const [paused, setPaused] = useState(false);

  return (
    <div
      className={`relative border-y border-[var(--ba-border)] bg-[var(--ba-surface)] overflow-hidden ${className}`}
      aria-label={label}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-3">
        <div className="flex-1 min-w-0 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
          <div className="marquee-track flex items-center gap-8 w-max" data-paused={paused ? 'true' : 'false'}>
            {[...items, ...items].map((item, idx) => (
              <span
                key={`${item}-${idx}`}
                aria-hidden={idx >= items.length ? 'true' : undefined}
                className="inline-flex items-center gap-3 text-[13px] font-semibold text-[var(--ba-ink)] whitespace-nowrap"
              >
                <span>{item}</span>
                <span className="w-1 h-1 rounded-full bg-[var(--ba-border-strong)]" aria-hidden="true" />
              </span>
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setPaused(p => !p)}
          aria-label={paused ? 'Putar marquee' : 'Jeda marquee'}
          className="shrink-0 inline-flex items-center gap-1 h-8 px-2.5 rounded-[10px] border border-[var(--ba-border)] bg-[var(--ba-surface)] text-[11px] font-semibold text-[var(--ba-ink-secondary)] hover:text-[var(--ba-ink)] hover:border-[var(--ba-border-strong)] cursor-pointer transition-colors"
        >
          {paused ? <Play className="w-3 h-3" aria-hidden="true" /> : <Pause className="w-3 h-3" aria-hidden="true" />}
          <span className="hidden sm:inline">{paused ? 'Putar' : 'Jeda'}</span>
        </button>
      </div>
    </div>
  );
};
