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
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <label htmlFor={inputId} className="text-[13px] font-semibold text-[#111111]">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {Icon && (
          <Icon className="w-4 h-4 text-[#6B6B6B] absolute left-4 pointer-events-none" aria-hidden="true" />
        )}
        <input
          id={inputId}
          className={`h-11 w-full rounded-full border border-[#8A8A8A] bg-white px-4 text-[14px] text-[#111111] placeholder:text-[#6B6B6B] transition-colors focus:border-[#CC4317] focus:outline-none focus:ring-2 focus:ring-[#CC4317]/20 disabled:bg-[#F3F2F0] ${
            Icon ? 'pl-11' : ''
          } ${error ? 'border-[#B42318] focus:border-[#B42318]' : ''} ${className}`}
          {...props}
        />
      </div>
      {error && <span className="text-[12px] font-medium text-[#B42318]">{error}</span>}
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
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <label htmlFor={selectId} className="text-[13px] font-semibold text-[#111111]">
          {label}
        </label>
      )}
      <select
        id={selectId}
        className={`h-11 w-full rounded-full border border-[#8A8A8A] bg-white px-4 text-[14px] text-[#111111] transition-colors focus:border-[#CC4317] focus:outline-none focus:ring-2 focus:ring-[#CC4317]/20 disabled:bg-[#F3F2F0] cursor-pointer ${
          error ? 'border-[#B42318]' : ''
        } ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && <span className="text-[12px] font-medium text-[#B42318]">{error}</span>}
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
  const formRef = React.useRef<HTMLFormElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSubmit) onSubmit(e);
  };

  return (
    <form ref={formRef} onSubmit={handleSubmit} className={`relative flex items-center ${className}`}>
      <Search className="w-4 h-4 text-[#6B6B6B] absolute left-4 pointer-events-none" aria-hidden="true" />
      <input
        ref={inputRef}
        type="search"
        value={value}
        onChange={e => onChange(e.target.value)}
        aria-label={ariaLabel}
        placeholder={placeholder}
        className="w-full h-11 pl-11 pr-4 rounded-full border border-[#E7E5E2] bg-white focus:bg-white text-[14px] text-[#111111] placeholder:text-[#6B6B6B] transition-colors focus:border-[#8A8A8A] focus:outline-none focus:ring-2 focus:ring-[#CC4317]/20"
      />
    </form>
  );
};
