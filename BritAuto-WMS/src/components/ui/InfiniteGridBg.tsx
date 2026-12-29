import React, { useRef } from 'react';

export interface InfiniteGridBgProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Latar grid arsitektural dengan efek sorot kursor (mouse-reveal radial mask).
 * Menggunakan CSS custom properties langsung di DOM (ZERO React re-render saat mouse bergerak).
 */
export const InfiniteGridBg: React.FC<InfiniteGridBgProps> = ({
  children,
  className = '',
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const highlightRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const el = sectionRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    el.style.setProperty('--mx', `${x}px`);
    el.style.setProperty('--my', `${y}px`);
    if (highlightRef.current) highlightRef.current.style.opacity = '1';
    if (glowRef.current) glowRef.current.style.opacity = '1';
  };

  const handleMouseLeave = () => {
    if (highlightRef.current) highlightRef.current.style.opacity = '0';
    if (glowRef.current) glowRef.current.style.opacity = '0';
  };

  return (
    <section
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative overflow-hidden ${className}`}
      style={{ '--mx': '50%', '--my': '45%' } as React.CSSProperties}
    >
      {/* Base subtle grid */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none opacity-[0.4]"
        style={{
          backgroundImage:
            'linear-gradient(to right, var(--ba-border) 1px, transparent 1px), linear-gradient(to bottom, var(--ba-border) 1px, transparent 1px)',
          backgroundSize: '44px 44px',
          maskImage: 'radial-gradient(ellipse 85% 75% at 50% 45%, black 35%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 85% 75% at 50% 45%, black 35%, transparent 100%)',
        }}
      />

      {/* Mouse-reveal accented grid highlight (direct CSS var, 0 re-renders) */}
      <div
        ref={highlightRef}
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none opacity-0 transition-opacity duration-300"
        style={{
          backgroundImage:
            'linear-gradient(to right, color-mix(in oklab, var(--ba-accent) 45%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in oklab, var(--ba-accent) 45%, transparent) 1px, transparent 1px)',
          backgroundSize: '44px 44px',
          maskImage: 'radial-gradient(280px circle at var(--mx) var(--my), black 0%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(280px circle at var(--mx) var(--my), black 0%, transparent 100%)',
        }}
      />

      {/* Soft cursor glow */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none opacity-0 transition-opacity duration-300"
        style={{
          background:
            'radial-gradient(360px circle at var(--mx) var(--my), color-mix(in oklab, var(--ba-accent) 10%, transparent), transparent 70%)',
        }}
      />

      <div className="relative z-10">{children}</div>
    </section>
  );
};
