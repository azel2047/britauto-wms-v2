import React from 'react';
import { ArrowUpRight } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ElementType;
  trailingIcon?: React.ElementType;
  shimmer?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  icon: Icon,
  trailingIcon: TrailingIcon,
  shimmer = false,
  children,
  className = '',
  disabled,
  ...props
}) => {
  const base =
    'inline-flex items-center justify-center font-semibold tracking-[-0.01em] rounded-full spring-press cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap shrink-0';

  const sizes = {
    sm: 'min-h-[36px] sm:h-8.5 px-4 text-[12.5px] gap-1.5',
    md: 'min-h-[40px] sm:h-9.5 px-4.5 text-[13.5px] gap-2',
    lg: 'min-h-[44px] px-6 text-[14px] gap-2',
  };

  const variants = {
    primary:
      'bg-[var(--ba-primary)] text-[var(--ba-on-primary)] hover:bg-[var(--ba-primary-text)] border border-[var(--ba-primary)] hover:border-[var(--ba-primary-text)]',
    secondary:
      'bg-[var(--ba-surface)] text-[var(--ba-ink)] hover:bg-[var(--ba-inset)] border border-[var(--ba-border)] hover:border-[var(--ba-border-strong)]',
    ghost:
      'bg-transparent text-[var(--ba-ink-secondary)] hover:text-[var(--ba-ink)] hover:bg-[var(--ba-inset)] border border-transparent',
    danger:
      'bg-[var(--ba-error-bg)] text-[var(--ba-error)] hover:border-[var(--ba-error)] border border-[var(--ba-error)]/30',
  };

  return (
    <button
      disabled={disabled}
      className={`${base} ${sizes[size]} ${variants[variant]} ${shimmer ? 'btn-shimmer' : ''} ${className}`}
      {...props}
    >
      {Icon && <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
      {children}
      {TrailingIcon && <TrailingIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
    </button>
  );
};

export const IconCircleButton: React.FC<{
  onClick?: () => void;
  ariaLabel: string;
  size?: number;
  className?: string;
  icon?: React.ElementType;
}> = ({ onClick, ariaLabel, size = 32, className = '', icon: Icon = ArrowUpRight }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      style={{ width: size, height: size }}
      className={`rounded-full bg-[var(--ba-accent-soft)] text-[var(--ba-primary-text)] flex items-center justify-center hover:bg-[var(--ba-primary)] hover:text-[var(--ba-on-primary)] transition-all active:scale-95 cursor-pointer shrink-0 ${className}`}
    >
      <Icon className="w-4 h-4 stroke-[2]" aria-hidden="true" />
    </button>
  );
};
