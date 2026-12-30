import React, { useEffect, useRef } from 'react';
import heroArt from '../../sections/navigation-and-wallet-hero/source-art.json';
import '../../sections/navigation-and-wallet-hero/source-colors.css';

export type FamilyCharacterKind = 'yellow' | 'blue' | 'red' | 'green';

export const FAMILY_CHARACTER_THEMES: Record<
  FamilyCharacterKind,
  { bg: string; soft: string; text: string }
> = {
  yellow: { bg: '#FFCA3A', soft: '#FFF8E1', text: '#B45309' },
  blue: { bg: '#27A8FF', soft: '#EAF4FF', text: '#006AD1' },
  red: { bg: '#FF4B1F', soft: '#FFF0EC', text: '#C8320F' },
  green: { bg: '#00C968', soft: '#E8FAEF', text: '#009E52' },
};

export const HeroArtworkBackdrop: React.FC<{
  width?: number;
  className?: string;
}> = ({ width = 1440, className = '' }) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const animations = [...el.querySelectorAll('g[class*=GroupContainer]')].map((g, i) => {
      const node = g as SVGGElement;
      node.style.transformBox = 'fill-box';
      node.style.transformOrigin = 'center';
      return node.animate(
        [
          { transform: 'translateY(-1.5px) rotate(-.8deg)' },
          { transform: 'translateY(2.5px) rotate(1deg)' },
          { transform: 'translateY(-1.5px) rotate(-.8deg)' },
        ],
        { duration: 3200 + (i % 7) * 230, delay: -i * 137, iterations: Infinity, easing: 'ease-in-out' }
      );
    });
    return () => animations.forEach(a => a.cancel());
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`navigation-and-wallet-hero-root pointer-events-none select-none absolute inset-x-0 top-1/2 -translate-y-1/2 flex justify-center overflow-hidden ${className}`}
      style={{ background: 'transparent' }}
    >
      <div
        style={{ width }}
        className="max-w-none shrink-0 [&>svg]:w-full [&>svg]:h-auto [&>svg]:block"
        dangerouslySetInnerHTML={{ __html: heroArt.svg }}
      />
    </div>
  );
};

export const FamilyCharacter: React.FC<{
  kind: FamilyCharacterKind;
  className?: string;
}> = ({ kind, className = 'w-11 h-11' }) => {
  if (kind === 'yellow') {
    return (
      <svg viewBox="0 0 56 56" className={`${className} shrink-0`} aria-hidden="true">
        <path d="M28 7L49 45C50 47 48.5 49 46 49H10C7.5 49 6 47 7 45L28 7Z" fill="#FFD35A" />
        <circle cx="23" cy="31" r="2.2" fill="#1E2022" />
        <circle cx="33" cy="31" r="2.2" fill="#1E2022" />
        <path d="M24.5 36C26 38.2 30 38.2 31.5 36" stroke="#1E2022" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      </svg>
    );
  }
  if (kind === 'blue') {
    return (
      <svg viewBox="0 0 56 56" className={`${className} shrink-0`} aria-hidden="true">
        <circle cx="16" cy="16" r="10" fill="#59BCFF" />
        <circle cx="40" cy="16" r="10" fill="#59BCFF" />
        <circle cx="16" cy="40" r="10" fill="#59BCFF" />
        <circle cx="40" cy="40" r="10" fill="#59BCFF" />
        <rect x="13" y="13" width="30" height="30" rx="8" fill="#1E9BFF" />
        <rect x="21" y="24" width="3.6" height="6.5" rx="1.8" fill="#121212" />
        <rect x="31.4" y="24" width="3.6" height="6.5" rx="1.8" fill="#121212" />
      </svg>
    );
  }
  if (kind === 'red') {
    return (
      <svg viewBox="0 0 56 56" className={`${className} shrink-0`} aria-hidden="true">
        <circle cx="28" cy="15" r="11" fill="#FF4B1F" />
        <circle cx="17" cy="24" r="11" fill="#FF4B1F" />
        <circle cx="39" cy="24" r="11" fill="#FF4B1F" />
        <circle cx="20" cy="38" r="11" fill="#FF4B1F" />
        <circle cx="36" cy="38" r="11" fill="#FF4B1F" />
        <path d="M21 28C22 26 24 26 25 28" stroke="#1E2022" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        <path d="M31 28C32 26 34 26 35 28" stroke="#1E2022" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        <path d="M25.5 33C27 35 29 35 30.5 33" stroke="#1E2022" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 56 56" className={`${className} shrink-0`} aria-hidden="true">
      <rect x="6" y="14" width="44" height="28" rx="14" fill="#00C968" />
      <path d="M20 27C21.2 25 23.8 25 25 27" stroke="#12281E" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <path d="M31 27C32.2 25 34.8 25 36 27" stroke="#12281E" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <path d="M24.5 32.5C26.5 35 29.5 35 31.5 32.5" stroke="#12281E" strokeWidth="2.2" strokeLinecap="round" fill="none" />
    </svg>
  );
};
