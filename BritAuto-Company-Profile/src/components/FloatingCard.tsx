import React from 'react';
import { ArrowDownRight, ShieldCheck, Wrench, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const FloatingCardsGroup: React.FC = () => {
  const { content } = useLanguage();
  const { left, center, right } = content.hero.floatingCards;

  return (
    <div className="relative mt-12 md:mt-16">
      {/* Subtle depth vignette behind cards - no cheap neon orb */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 -bottom-6 h-32 rounded-3xl mx-auto max-w-4xl bg-gradient-to-t from-[#060E24]/60 to-transparent"
      />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-6 items-end">
        {/* Card B (Center on Desktop, First on Mobile): Tall Specialist Card */}
        <div className="hero-floating-card-anim order-1 lg:order-2 lg:col-span-5">
          <article
            className="animate-float-center bg-[#FFFFFF] text-[#0B1B3F] rounded-2xl p-6 border border-[#DDE2F0] shadow-[0_20px_45px_-15px_rgba(6,14,36,0.35)] hover:-translate-y-1.5 transition-transform duration-300"
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-semibold uppercase tracking-[0.05em] text-[#D32F3F] flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#D32F3F]" />
                {center.label}
              </span>
            </div>

            <p className="text-sm font-semibold text-[#0B1B3F] mb-4">
              {center.brandsLine}
            </p>

            {/* Neutral Workshop / Engine Bay Placeholder with Reeded-Glass Stripe Overlay */}
            <div className="relative h-44 sm:h-48 w-full rounded-lg overflow-hidden bg-gradient-to-br from-[#0B1B3F] via-[#132A5E] to-[#060E24] border border-[#DDE2F0]/80">
              {center.imageSlot.imageUrl ? (
                <img
                  src={center.imageSlot.imageUrl}
                  alt={center.imageSlot.alt}
                  loading="lazy"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div
                  role="img"
                  aria-label={center.imageSlot.alt}
                  className="w-full h-full flex flex-col items-center justify-center p-4 text-center select-none"
                >
                  <div className="w-12 h-12 rounded-full bg-[#2F5BEA]/20 border border-[#FFFFFF]/25 flex items-center justify-center text-[#E6ECFD] mb-2 shadow-inner">
                    <Wrench className="w-6 h-6 stroke-[1.5]" aria-hidden="true" />
                  </div>
                  <span className="text-xs font-semibold tracking-[0.05em] uppercase text-[#FFFFFF]">
                    {center.imageSlot.caption}
                  </span>
                  <span className="text-xs text-[#B8C2DD] mt-1 font-normal">
                    {center.imageSlot.subcaption}
                  </span>
                </div>
              )}
              {/* Vertical Reeded-Glass Overlay */}
              <div
                aria-hidden="true"
                className="reeded-glass-overlay pointer-events-none absolute inset-0"
              />
            </div>

            <div className="mt-4 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6ECFD] text-[#2F5BEA] px-3 py-1 text-xs font-semibold uppercase tracking-[0.04em]">
                <ShieldCheck className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                {center.chip}
              </span>
            </div>
          </article>
        </div>

        {/* Card A (Left on Desktop, Second on Mobile): White Experience Card */}
        <div className="hero-floating-card-anim order-2 lg:order-1 lg:col-span-3">
          <article
            className="animate-float-slow bg-[#FFFFFF] text-[#0B1B3F] rounded-2xl p-6 border border-[#DDE2F0] shadow-[0_16px_36px_-15px_rgba(6,14,36,0.25)] hover:-translate-y-1.5 transition-transform duration-300"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="inline-flex items-center rounded-full bg-[#E6ECFD] text-[#2F5BEA] px-3 py-1 text-xs font-semibold uppercase tracking-[0.04em]">
                {left.chip}
              </span>
            </div>
            <div className="text-4xl sm:text-5xl font-bold tracking-tight text-[#0B1B3F] tabular-nums">
              {left.number}
            </div>
            <p className="mt-2 text-sm leading-5 text-[#4A5578] font-medium">
              {left.label}
            </p>
          </article>
        </div>

        {/* Card C (Right on Desktop, Third on Mobile): Sophisticated Navy Transparency Card */}
        <div className="hero-floating-card-anim order-3 lg:col-span-4">
          <article
            className="animate-float-right bg-[#0B1B3F]/90 backdrop-blur-md rounded-2xl p-6 text-[#FFFFFF] border border-[#2F5BEA]/40 shadow-[0_16px_36px_-15px_rgba(6,14,36,0.35)] hover:-translate-y-1.5 transition-transform duration-300"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2F5BEA]/25 border border-[#2F5BEA]/50 text-[#E6ECFD] px-3 py-1 text-xs font-semibold uppercase tracking-[0.04em]">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#2F5BEA]" aria-hidden="true" />
                {right.chip}
              </span>
            </div>

            <h2 className="text-lg sm:text-xl font-semibold leading-7 text-[#FFFFFF]">
              {right.title}
            </h2>
            <p className="mt-2 text-sm leading-5 text-[#B8C2DD] font-normal">
              {right.detail}
            </p>

            <div className="mt-5 flex justify-end">
              <a
                href={right.targetHref}
                aria-label={right.arrowAriaLabel}
                className="inline-flex items-center justify-center w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-[#FFFFFF]/10 hover:bg-[#FFFFFF]/20 border border-[#FFFFFF]/30 text-[#FFFFFF] hover:scale-105 active:scale-95 transition-all"
              >
                <ArrowDownRight className="w-5 h-5 stroke-[1.75]" aria-hidden="true" />
              </a>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
};
