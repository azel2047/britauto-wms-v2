import React, { useEffect, useRef, useState } from 'react';

export interface RevealProps {
  children: React.ReactNode;
  delay?: number;
  direction?: 'up' | 'left' | 'right' | 'scale' | 'clip' | 'fade' | 'none';
  className?: string;
}

/**
 * Spring scroll-reveal dengan dukungan arah gerak, scale, dan editorial clip-mask.
 * Otomatis instan saat prefers-reduced-motion: reduce.
 */
export const Reveal: React.FC<RevealProps> = ({
  children,
  delay = 0,
  direction = 'up',
  className = '',
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (visible) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      entries => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.06, rootMargin: '0px 0px -36px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [visible]);

  const hiddenStyle = (): React.CSSProperties => {
    switch (direction) {
      case 'up':
        return { opacity: 0, transform: 'translate3d(0, 34px, 0) scale(0.975)' };
      case 'left':
        return { opacity: 0, transform: 'translate3d(-32px, 0, 0)' };
      case 'right':
        return { opacity: 0, transform: 'translate3d(32px, 0, 0)' };
      case 'scale':
        return { opacity: 0, transform: 'scale(0.92)' };
      case 'clip':
        return { opacity: 0.01, transform: 'translate3d(0, 100%, 0)' };
      case 'fade':
        return { opacity: 0, transform: 'none' };
      default:
        return {};
    }
  };

  const shownStyle: React.CSSProperties = {
    opacity: 1,
    transform: 'translate3d(0, 0, 0) scale(1)',
  };

  const transition =
    direction === 'none'
      ? undefined
      : `opacity 640ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms, transform 720ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms`;

  return (
    <div
      ref={ref}
      className={direction === 'clip' ? `overflow-hidden ${className}` : className}
      style={{
        ...(visible ? shownStyle : hiddenStyle()),
        transition,
        willChange: visible ? 'auto' : 'opacity, transform',
      }}
    >
      {children}
    </div>
  );
};
