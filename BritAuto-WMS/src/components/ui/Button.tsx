import React from 'react';
import { ArrowUpRight } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ElementType;
  trailingIcon?: React.ElementType;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  icon: Icon,
  trailingIcon: TrailingIcon,
  children,
  className = '',
  disabled,
  ...props
}) => {
  const base =
    'inline-flex items-center justify-center font-semibold rounded-full transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap';

  const sizes = {
    sm: 'min-h-[36px] px-3.5 text-[13px] gap-1.5',
    md: 'min-h-[44px] px-5 text-[14px] gap-2',
    lg: 'min-h-[50px] px-6 text-[15px] gap-2.5',
  };

  const variants = {
    primary: 'bg-[#CC4317] text-white hover:bg-[#B23A12] border border-[#CC4317]',
    secondary: 'bg-white text-[#111111] hover:bg-[#F3F2F0] border border-[#8A8A8A]',
    ghost: 'bg-transparent text-[#111111] hover:bg-[#F3F2F0] border border-transparent',
    danger: 'bg-[#FCE8E6] text-[#B42318] hover:bg-[#F9B8A3]/30 border border-[#B42318]',
  };

  return (
    <button
      disabled={disabled}
      className={`${base} ${sizes[size]} ${variants[variant]} ${className}`}
      {...props}
    >
      {Icon && <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />}
      {children}
      {TrailingIcon && <TrailingIcon className="w-4 h-4 shrink-0" aria-hidden="true" />}
    </button>
  );
};

export const IconCircleButton: React.FC<{
  onClick?: () => void;
  ariaLabel: string;
  size?: number;
  className?: string;
  icon?: React.ElementType;
}> = ({ onClick, ariaLabel, size = 40, className = '', icon: Icon = ArrowUpRight }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      style={{ width: size, height: size }}
      className={`rounded-full bg-[#F25C2A] text-white flex items-center justify-center hover:bg-[#CC4317] transition-transform hover:scale-105 cursor-pointer shrink-0 ${className}`}
    >
      <Icon className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
    </button>
  );
};
