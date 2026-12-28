import React, { useState, useRef, useLayoutEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ClipboardCheck,
  Cpu,
  ShieldCheck,
  CheckCircle2,
  Wrench,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { SectionHeading } from './SectionHeading';

gsap.registerPlugin(ScrollTrigger);

export const Process: React.FC = () => {
  const { content } = useLanguage();
  const [activeStage, setActiveStage] = useState<number>(0);
  const containerRef = useRef<HTMLElement | null>(null);
  const consoleCardRef = useRef<HTMLDivElement | null>(null);

  const stagesData = content.process.scrollytelling?.stages || [];

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const ctx = gsap.context(() => {
      // Create scroll triggers for each step card to update the sticky stage console
      const stepElements = container.querySelectorAll<HTMLElement>('.scrolly-step-card');

      stepElements.forEach((el, index) => {
        ScrollTrigger.create({
          trigger: el,
          start: 'top 55%',
          end: 'bottom 55%',
          onEnter: () => setActiveStage(index),
          onEnterBack: () => setActiveStage(index),
        });

        // Stagger entrance for each card
        gsap.fromTo(
          el,
          { opacity: 0.35, y: 30, scale: 0.98 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.6,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 80%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      });

      // Subtle parallax on the sticky console card
      if (consoleCardRef.current) {
        gsap.to(consoleCardRef.current, {
          y: 20,
          ease: 'none',
          scrollTrigger: {
            trigger: container,
            start: 'top top',
            end: 'bottom bottom',
            scrub: true,
          },
        });
      }
    }, container);

    return () => ctx.revert();
  }, [content.process.steps]);

  // Current active stage details
  const currentStage = stagesData[activeStage] || {
    tag: `Tahap 0${activeStage + 1}`,
    headline: content.process.steps[activeStage]?.title || '',
    subtext: content.process.steps[activeStage]?.description || '',
    metric: 'Proses Terverifikasi',
    indicator: 'Status Aktif',
  };

  const isStep3 = activeStage === 2;

  return (
    <section
      ref={containerRef}
      id="cara-kerja"
      aria-labelledby="cara-kerja-heading"
      className="py-20 md:py-32 bg-[#F4F6FB] dark:bg-[#060E24] transition-colors duration-200 relative"
    >
      <div className="max-w-[1200px] mx-auto px-4 md:px-8">
        <SectionHeading
          id="cara-kerja-heading"
          pill={content.process.pill}
          title={content.process.heading}
          subtitle={content.process.subtitle}
          align="center"
        />

        {/* Scrollytelling Container */}
        <div className="mt-12 lg:mt-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Pinned Sticky Workshop Journey Console (Desktop) */}
          <div className="lg:col-span-5 sticky top-24 z-20">
            <div
              ref={consoleCardRef}
              className={`rounded-3xl p-6 sm:p-8 transition-all duration-500 shadow-2xl backdrop-blur-xl ${
                isStep3
                  ? 'bg-gradient-to-br from-[#0B1B3F] via-[#1A122E] to-[#060E24] border-2 border-[#D32F3F] shadow-[0_20px_50px_-10px_rgba(211,47,63,0.3)]'
                  : 'bg-gradient-to-br from-[#0B1B3F] via-[#0E204A] to-[#060E24] border border-[#2F5BEA]/40'
              }`}
            >
              {/* Header: Console Title & Live Status Indicator */}
              <div className="flex items-center justify-between pb-5 border-b border-[#FFFFFF]/15">
                <div className="flex items-center gap-2">
                  <span className="relative flex h-3 w-3">
                    <span
                      className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                        isStep3 ? 'bg-[#D32F3F]' : 'bg-[#2F5BEA]'
                      }`}
                    />
                    <span
                      className={`relative inline-flex rounded-full h-3 w-3 ${
                        isStep3 ? 'bg-[#D32F3F]' : 'bg-[#2F5BEA]'
                      }`}
                    />
                  </span>
                  <span className="text-xs font-semibold uppercase tracking-[0.06em] text-[#E6ECFD]">
                    {content.process.scrollytelling?.consoleTitle ||
                      'Workshop Journey'}
                  </span>
                </div>

                <span
                  className={`text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full ${
                    isStep3
                      ? 'bg-[#D32F3F]/25 text-[#FFB4BA] border border-[#D32F3F]/50'
                      : 'bg-[#2F5BEA]/25 text-[#93B4FF] border border-[#2F5BEA]/50'
                  }`}
                >
                  Step 0{activeStage + 1} / 04
                </span>
              </div>

              {/* Dynamic Visual Simulation Stage */}
              <div className="my-6 min-h-[190px] rounded-2xl bg-[#060E24]/80 border border-[#FFFFFF]/10 p-5 flex flex-col justify-between relative overflow-hidden">
                {/* Background Grid Texture */}
                <div
                  aria-hidden="true"
                  className="reeded-glass-overlay absolute inset-0 opacity-40 pointer-events-none"
                />

                <div className="relative z-10 flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#B8C2DD] flex items-center gap-1.5">
                    {activeStage === 0 && (
                      <ClipboardCheck className="w-4 h-4 text-[#2F5BEA]" />
                    )}
                    {activeStage === 1 && (
                      <Cpu className="w-4 h-4 text-[#2F5BEA]" />
                    )}
                    {activeStage === 2 && (
                      <ShieldCheck className="w-4 h-4 text-[#D32F3F]" />
                    )}
                    {activeStage === 3 && (
                      <CheckCircle2 className="w-4 h-4 text-[#1F9D55]" />
                    )}
                    {currentStage.tag}
                  </span>

                  <span className="text-xs font-bold text-[#FFFFFF] tabular-nums">
                    {(activeStage + 1) * 25}%
                  </span>
                </div>

                {/* Main Visual Display */}
                <div className="relative z-10 py-3">
                  <h4 className="text-base sm:text-lg font-bold text-[#FFFFFF] leading-snug">
                    {currentStage.headline}
                  </h4>
                  <p className="mt-2 text-xs sm:text-sm text-[#B8C2DD] leading-relaxed">
                    {currentStage.subtext}
                  </p>
                </div>

                {/* Footer Metric Pill */}
                <div className="relative z-10 pt-3 border-t border-[#FFFFFF]/10 flex items-center justify-between">
                  <span className="text-[11px] font-medium text-[#B8C2DD]">
                    {currentStage.indicator}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                      isStep3
                        ? 'bg-[#D32F3F] text-white shadow-sm'
                        : 'bg-[#2F5BEA]/30 text-[#E6ECFD]'
                    }`}
                  >
                    <Sparkles className="w-3 h-3" />
                    {currentStage.metric}
                  </span>
                </div>
              </div>

              {/* Progress Track & Step Indicators */}
              <div>
                <div className="h-2 w-full bg-[#060E24] rounded-full overflow-hidden p-0.5 border border-[#FFFFFF]/10">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ease-out ${
                      isStep3
                        ? 'bg-gradient-to-r from-[#2F5BEA] to-[#D32F3F]'
                        : 'bg-[#2F5BEA]'
                    }`}
                    style={{ width: `${(activeStage + 1) * 25}%` }}
                  />
                </div>

                <div className="mt-4 grid grid-cols-4 gap-2 text-center">
                  {[0, 1, 2, 3].map((stepIdx) => {
                    const isSelected = activeStage === stepIdx;
                    const isPassed = activeStage > stepIdx;
                    return (
                      <button
                        key={stepIdx}
                        type="button"
                        onClick={() => {
                          const target =
                            containerRef.current?.querySelectorAll(
                              '.scrolly-step-card'
                            )[stepIdx];
                          target?.scrollIntoView({
                            behavior: 'smooth',
                            block: 'center',
                          });
                        }}
                        className={`py-2 px-1 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                          isSelected
                            ? stepIdx === 2
                              ? 'bg-[#D32F3F] text-white shadow-md scale-105'
                              : 'bg-[#2F5BEA] text-white shadow-md scale-105'
                            : isPassed
                            ? 'bg-[#FFFFFF]/10 text-white hover:bg-[#FFFFFF]/20'
                            : 'bg-transparent text-[#B8C2DD]/60 hover:text-white'
                        }`}
                      >
                        0{stepIdx + 1}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Narrative Story Step Cards */}
          <div className="lg:col-span-7 space-y-12 sm:space-y-16">
            {content.process.steps.map((step, index) => {
              const isApprovalStep = index === 2;
              const isActive = activeStage === index;

              return (
                <article
                  key={step.stepNumber}
                  className={`scrolly-step-card rounded-3xl p-8 sm:p-10 transition-all duration-500 border ${
                    isActive
                      ? isApprovalStep
                        ? 'bg-[#FFFFFF] dark:bg-[#0B1B3F] border-2 border-[#D32F3F] shadow-[0_20px_50px_rgba(211,47,63,0.18)] scale-[1.02]'
                        : 'bg-[#FFFFFF] dark:bg-[#0B1B3F] border-2 border-[#2F5BEA] shadow-[0_20px_40px_rgba(47,91,234,0.14)] scale-[1.01]'
                      : 'bg-[#FFFFFF]/80 dark:bg-[#0B1B3F]/70 border-[#DDE2F0] dark:border-[#DDE2F0]/15 shadow-sm opacity-80'
                  }`}
                >
                  <div className="flex items-center justify-between mb-6">
                    <span
                      className={`inline-flex items-center justify-center w-14 h-14 rounded-2xl text-lg font-bold tabular-nums shadow-sm transition-all duration-300 ${
                        isApprovalStep
                          ? 'bg-[#D32F3F] text-white ring-4 ring-[#D32F3F]/20'
                          : isActive
                          ? 'bg-[#2F5BEA] text-white ring-4 ring-[#2F5BEA]/20'
                          : 'bg-[#0B1B3F] dark:bg-[#2F5BEA]/30 text-white'
                      }`}
                    >
                      {step.stepNumber}
                    </span>

                    <span className="text-xs font-bold uppercase tracking-wider text-[#4A5578] dark:text-[#B8C2DD]">
                      {content.process.stepPrefix} 0{step.stepNumber}
                    </span>
                  </div>

                  {isApprovalStep && (
                    <div className="mb-4">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D32F3F]/10 dark:bg-[#D32F3F]/20 border border-[#D32F3F]/30 text-[#D32F3F] dark:text-[#FF8A96] px-3.5 py-1 text-xs font-bold tracking-wide">
                        <ShieldCheck className="w-4 h-4" />
                        {content.process.stepThreeBadge}
                      </span>
                    </div>
                  )}

                  <h3 className="heading-h3 text-[#0B1B3F] dark:text-[#FFFFFF] mb-3">
                    {step.title}
                  </h3>

                  <p className="text-base leading-7 text-[#4A5578] dark:text-[#B8C2DD] font-normal">
                    {step.description}
                  </p>

                  <div className="mt-8 pt-5 border-t border-[#DDE2F0] dark:border-[#DDE2F0]/15 flex items-center justify-between text-xs text-[#4A5578] dark:text-[#B8C2DD]">
                    <span className="font-semibold flex items-center gap-1.5">
                      <CheckCircle2
                        className={`w-4 h-4 ${
                          isApprovalStep
                            ? 'text-[#D32F3F]'
                            : isActive
                            ? 'text-[#2F5BEA]'
                            : 'text-[#1F9D55]'
                        }`}
                      />
                      {currentStage.tag}
                    </span>

                    <span className="text-[11px] font-medium">
                      Scroll to advance
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
