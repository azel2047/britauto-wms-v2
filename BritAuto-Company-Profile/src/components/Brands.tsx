import React, { useRef, useLayoutEffect } from 'react';
import { ArrowUpRight, Crown } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { buildWhatsAppLink } from '../data/content';
import { useLanguage } from '../context/LanguageContext';
import { SectionHeading } from './SectionHeading';

gsap.registerPlugin(ScrollTrigger);

export const Brands: React.FC = () => {
  const { language, content } = useLanguage();
  const sectionRef = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      const cards = section.querySelectorAll('.brand-card');

      gsap.fromTo(
        cards,
        { opacity: 0, y: 40, scale: 0.95 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.7,
          stagger: 0.12,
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
      id="merek"
      aria-labelledby="merek-heading"
      className="py-20 md:py-28 bg-[#F4F6FB] dark:bg-[#060E24] transition-colors duration-200 relative"
    >
      <div className="max-w-[1200px] mx-auto px-4 md:px-8">
        <SectionHeading
          id="merek-heading"
          pill={content.brands.pill}
          title={content.brands.heading}
          subtitle={content.brands.subtitle}
          align="center"
        />

        {/* 4 Cards in a Row on Desktop, 2x2 on Mobile/Tablet */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {content.brands.items.map((brand, index) => {
            const defaultTemplate =
              language === 'en'
                ? 'Hello Brit Auto, I would like to consult regarding maintenance or repair for my {brand}.'
                : 'Halo Brit Auto, saya ingin konsultasi perawatan atau perbaikan untuk mobil {brand} saya.';
            const template =
              content.brands.whatsappMessageTemplate || defaultTemplate;
            const message = template.replace('{brand}', brand.name);
            const waLink = buildWhatsAppLink(message, language);

            const defaultAria =
              language === 'en'
                ? 'Consult {brand} service via WhatsApp'
                : 'Konsultasi servis {brand} via WhatsApp';
            const ariaTemplate =
              content.brands.consultAriaTemplate || defaultAria;
            const ariaLabel = ariaTemplate.replace('{brand}', brand.name);

            return (
              <article
                key={brand.id}
                className="brand-card group bg-[#FFFFFF] dark:bg-[#0B1B3F] rounded-3xl p-7 border border-[#DDE2F0] dark:border-[#DDE2F0]/15 shadow-[0_4px_20px_rgba(11,27,63,0.04)] hover:-translate-y-2 hover:shadow-[0_20px_40px_rgba(11,27,63,0.12)] hover:border-[#2F5BEA]/60 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-bold uppercase tracking-[0.06em] text-[#2F5BEA] dark:text-[#93B4FF] tabular-nums">
                      0{index + 1}
                    </span>
                    <span className="w-2.5 h-2.5 rounded-full bg-[#2F5BEA]/20 group-hover:bg-[#2F5BEA] group-hover:scale-125 transition-all" />
                  </div>

                  {/* Text-only Brand Name (Strictly no official brand logos) */}
                  <h3 className="heading-h3 text-[#0B1B3F] dark:text-[#FFFFFF] tracking-tight group-hover:text-[#2F5BEA] dark:group-hover:text-[#93B4FF] transition-colors">
                    {brand.name}
                  </h3>

                  <p className="mt-2 text-sm font-semibold text-[#0B1B3F] dark:text-[#E6ECFD]">
                    {brand.tagline}
                  </p>

                  <p className="mt-3 text-sm leading-6 text-[#4A5578] dark:text-[#B8C2DD] font-normal">
                    {brand.specialtyNote}
                  </p>
                </div>

                <div className="mt-8 pt-5 border-t border-[#DDE2F0]/70 dark:border-[#DDE2F0]/15 flex items-center justify-between gap-2">
                  <span className="text-xs text-[#4A5578] dark:text-[#B8C2DD] truncate font-medium">
                    {brand.models}
                  </span>
                  <a
                    href={waLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={ariaLabel}
                    className="inline-flex items-center justify-center w-11 h-11 min-w-[44px] min-h-[44px] rounded-full text-[#2F5BEA] dark:text-[#FFFFFF] bg-[#E6ECFD] dark:bg-[#2F5BEA]/20 hover:bg-[#2F5BEA] hover:text-[#FFFFFF] dark:hover:bg-[#2F5BEA] transition-all duration-200 shrink-0 shadow-xs group-hover:scale-105"
                  >
                    <ArrowUpRight className="w-5 h-5 stroke-[2]" aria-hidden="true" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
