import React, { useRef, useLayoutEffect } from 'react';
import {
  Cpu,
  CalendarCheck,
  Wrench,
  Snowflake,
  Zap,
  Gauge,
  Cog,
  PackageCheck,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { buildWhatsAppLink, ServiceItem } from '../data/content';
import { useLanguage } from '../context/LanguageContext';
import { SectionHeading } from './SectionHeading';

gsap.registerPlugin(ScrollTrigger);

const iconMap: Record<
  ServiceItem['iconName'],
  React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>
> = {
  Cpu,
  CalendarCheck,
  Wrench,
  Snowflake,
  Zap,
  Gauge,
  Cog,
  PackageCheck,
};

interface ServicesProps {
  onSelectServiceForDiagnostic?: (serviceTitle: string) => void;
}

export const Services: React.FC<ServicesProps> = ({
  onSelectServiceForDiagnostic,
}) => {
  const { language, content } = useLanguage();
  const sectionRef = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      const cards = section.querySelectorAll('.service-card-item');

      gsap.fromTo(
        cards,
        { opacity: 0, y: 35, scale: 0.96 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 80%',
            toggleActions: 'play none none none',
          },
        }
      );
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="layanan"
      aria-labelledby="layanan-heading"
      className="py-20 md:py-32 bg-[#F4F6FB] dark:bg-[#060E24] transition-colors duration-200"
    >
      <div className="max-w-[1200px] mx-auto px-4 md:px-8">
        <SectionHeading
          id="layanan-heading"
          pill={content.services.pill}
          title={content.services.heading}
          subtitle={content.services.subtitle}
          align="left"
        />

        {/* Bento Grid: 4 columns desktop with flagship service prominence */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {content.services.items.map((service) => {
            const IconComponent = iconMap[service.iconName] || Wrench;
            const isHighlighted = Boolean(service.highlighted);
            const whatsappHref = buildWhatsAppLink(
              service.whatsappMessage,
              language
            );

            return (
              <article
                key={service.id}
                className={`service-card-item rounded-3xl p-7 transition-all duration-300 hover:-translate-y-2 flex flex-col justify-between ${
                  isHighlighted
                    ? 'lg:col-span-2 bg-[#0B1B3F] text-[#FFFFFF] border-2 border-[#2F5BEA]/60 shadow-[0_20px_45px_-10px_rgba(11,27,63,0.35)] relative overflow-hidden'
                    : 'bg-[#FFFFFF] dark:bg-[#0B1B3F] text-[#0B1B3F] dark:text-[#FFFFFF] border border-[#DDE2F0] dark:border-[#DDE2F0]/15 shadow-[0_4px_16px_rgba(11,27,63,0.04)] hover:shadow-[0_20px_40px_rgba(11,27,63,0.1)] hover:border-[#2F5BEA]/50'
                }`}
              >
                {isHighlighted && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-12 -top-12 w-48 h-48 rounded-full bg-[#2F5BEA]/20 blur-2xl"
                  />
                )}

                <div>
                  <div className="flex items-center justify-between mb-5">
                    {/* 48px Icon Circle */}
                    <div
                      className={`w-13 h-13 rounded-2xl flex items-center justify-center shrink-0 ${
                        isHighlighted
                          ? 'bg-[#2F5BEA] text-[#FFFFFF] shadow-md'
                          : 'bg-[#E6ECFD] dark:bg-[#2F5BEA]/20 text-[#2F5BEA] dark:text-[#E6ECFD]'
                      }`}
                    >
                      <IconComponent
                        className="w-6 h-6 stroke-[1.75]"
                        aria-hidden={true}
                      />
                    </div>

                    {isHighlighted && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2F5BEA]/30 border border-[#2F5BEA]/50 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.05em] text-[#E6ECFD] shadow-xs">
                        <ShieldCheck className="w-3.5 h-3.5 text-[#93B4FF]" aria-hidden="true" />
                        Flagship
                      </span>
                    )}
                  </div>

                  <h3
                    className={`heading-h3 ${
                      isHighlighted
                        ? 'text-[#FFFFFF]'
                        : 'text-[#0B1B3F] dark:text-[#FFFFFF]'
                    }`}
                  >
                    {service.title}
                  </h3>

                  <p
                    className={`mt-3 text-sm leading-6 font-normal ${
                      isHighlighted
                        ? 'text-[#B8C2DD]'
                        : 'text-[#4A5578] dark:text-[#B8C2DD]'
                    }`}
                  >
                    {service.description}
                  </p>
                </div>

                <div className="mt-8 pt-5 border-t border-[#DDE2F0]/60 dark:border-[#DDE2F0]/15 flex items-center justify-between gap-2">
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-2 min-h-[44px] text-sm font-semibold transition-colors whitespace-nowrap shrink-0 group ${
                      isHighlighted
                        ? 'text-[#93B4FF] hover:text-[#FFFFFF]'
                        : 'text-[#2F5BEA] dark:text-[#93B4FF] hover:text-[#0B1B3F] dark:hover:text-[#FFFFFF]'
                    }`}
                  >
                    <span>{content.services.linkLabel}</span>
                    <ArrowRight className="w-4 h-4 stroke-[2] group-hover:translate-x-1.5 transition-transform" aria-hidden="true" />
                  </a>

                  {onSelectServiceForDiagnostic && (
                    <button
                      type="button"
                      onClick={() => onSelectServiceForDiagnostic(service.title)}
                      aria-label={`${content.services.symptomTriggerLabel}: ${service.title}`}
                      className={`inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                        isHighlighted
                          ? 'bg-[#FFFFFF]/15 hover:bg-[#FFFFFF]/25 text-[#FFFFFF] border border-[#FFFFFF]/25'
                          : 'bg-[#F4F6FB] dark:bg-[#060E24] hover:bg-[#E6ECFD] dark:hover:bg-[#2F5BEA]/30 text-[#4A5578] dark:text-[#B8C2DD] hover:text-[#2F5BEA] dark:hover:text-[#FFFFFF] border border-[#DDE2F0]/80 dark:border-[#DDE2F0]/15'
                      }`}
                    >
                      {content.services.symptomTriggerLabel}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
