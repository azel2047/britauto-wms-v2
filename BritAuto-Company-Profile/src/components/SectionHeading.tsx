import React from 'react';

interface SectionHeadingProps {
  id?: string;
  pill?: string;
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
  dark?: boolean;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  id,
  pill,
  title,
  subtitle,
  align = 'center',
  dark = false,
}) => {
  const alignmentClasses =
    align === 'center'
      ? 'text-center items-center mx-auto'
      : 'text-left items-start';

  return (
    <div className={`flex flex-col max-w-3xl mb-10 md:mb-12 ${alignmentClasses}`}>
      {pill && (
        <span
          className={`inline-flex items-center rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.05em] mb-4 shadow-2xs ${
            dark
              ? 'bg-[#2F5BEA]/20 text-[#B8C2DD] border border-[#2F5BEA]/40'
              : 'bg-[#E6ECFD] text-[#2F5BEA] dark:bg-[#2F5BEA]/20 dark:text-[#93B4FF] dark:border dark:border-[#2F5BEA]/30'
          }`}
        >
          {pill}
        </span>
      )}
      <h2
        id={id}
        className={`heading-h2 ${
          dark ? 'text-[#FFFFFF]' : 'text-[#0B1B3F] dark:text-[#FFFFFF]'
        }`}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className={`mt-4 text-base sm:text-lg leading-7 font-normal ${
            dark ? 'text-[#B8C2DD]' : 'text-[#4A5578] dark:text-[#B8C2DD]'
          }`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
};
