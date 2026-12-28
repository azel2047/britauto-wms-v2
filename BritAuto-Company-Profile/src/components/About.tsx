import React, { useRef, useLayoutEffect } from 'react';
import { CarFront, Award, Users, Calendar } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLanguage } from '../context/LanguageContext';
import { SectionHeading } from './SectionHeading';

gsap.registerPlugin(ScrollTrigger);

export const About: React.FC = () => {
  const { content } = useLanguage();
  const { workshopImageSlot } = content.about;
  const sectionRef = useRef<HTMLElement | null>(null);
  const imageSlotContainerRef = useRef<HTMLDivElement | null>(null);
  const stat1Ref = useRef<HTMLDivElement | null>(null);
  const stat2Ref = useRef<HTMLDivElement | null>(null);
  const stat3Ref = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      // Parallax on workshop photo slot
      if (imageSlotContainerRef.current) {
        gsap.fromTo(
          imageSlotContainerRef.current,
          { yPercent: 6 },
          {
            yPercent: -6,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1.2,
            },
          }
        );
      }

      // Animated counters for stats
      const animateCounter = (
        el: HTMLElement | null,
        targetValue: number,
        startValue = 0
      ) => {
        if (!el) return;
        const obj = { val: startValue };
        gsap.to(obj, {
          val: targetValue,
          duration: 1.8,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            toggleActions: 'play none none none',
          },
          onUpdate: () => {
            el.innerText = Math.floor(obj.val).toString();
          },
        });
      };

      animateCounter(stat1Ref.current, 1999, 1950);
      animateCounter(stat2Ref.current, 2022, 1990);
      animateCounter(stat3Ref.current, 4, 0);
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="tentang"
      aria-labelledby="tentang-heading"
      className="py-20 md:py-32 bg-[#F4F6FB] dark:bg-[#060E24] transition-colors duration-200 relative overflow-hidden"
    >
      <div className="max-w-[1200px] mx-auto px-4 md:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-stretch">
          {/* Left Column: Story & Three Animated Highlight Stats */}
          <div className="lg:col-span-7 flex flex-col justify-between">
            <div>
              <SectionHeading
                id="tentang-heading"
                pill={content.about.pill}
                title={content.about.heading}
                align="left"
              />

              <p className="mt-4 text-base sm:text-lg leading-8 text-[#0B1B3F] dark:text-[#FFFFFF] font-normal">
                {content.about.description}
              </p>

              <p className="mt-4 text-sm sm:text-base leading-7 text-[#4A5578] dark:text-[#B8C2DD] font-normal">
                {content.about.secondaryNote}
              </p>
            </div>

            {/* Three Highlight Stats in Interactive Cards */}
            <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="stagger-item bg-[#FFFFFF] dark:bg-[#0B1B3F] rounded-2xl p-6 border border-[#DDE2F0] dark:border-[#DDE2F0]/15 shadow-[0_4px_16px_rgba(11,27,63,0.04)] hover:-translate-y-1 hover:border-[#2F5BEA]/40 transition-all duration-300">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-full bg-[#E6ECFD] dark:bg-[#2F5BEA]/20 flex items-center justify-center text-[#2F5BEA] dark:text-[#93B4FF]">
                    <Calendar className="w-5 h-5 stroke-[1.75]" />
                  </div>
                </div>
                <div
                  ref={stat1Ref}
                  className="text-3xl sm:text-4xl font-extrabold text-[#0B1B3F] dark:text-[#FFFFFF] tabular-nums tracking-tight"
                >
                  1999
                </div>
                <p className="mt-2 text-xs sm:text-sm leading-5 text-[#4A5578] dark:text-[#B8C2DD] font-medium">
                  {content.about.stats[0]?.label || 'Pengalaman Sejak'}
                </p>
              </div>

              <div className="stagger-item bg-[#FFFFFF] dark:bg-[#0B1B3F] rounded-2xl p-6 border border-[#DDE2F0] dark:border-[#DDE2F0]/15 shadow-[0_4px_16px_rgba(11,27,63,0.04)] hover:-translate-y-1 hover:border-[#2F5BEA]/40 transition-all duration-300">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-full bg-[#E6ECFD] dark:bg-[#2F5BEA]/20 flex items-center justify-center text-[#2F5BEA] dark:text-[#93B4FF]">
                    <Award className="w-5 h-5 stroke-[1.75]" />
                  </div>
                </div>
                <div
                  ref={stat2Ref}
                  className="text-3xl sm:text-4xl font-extrabold text-[#0B1B3F] dark:text-[#FFFFFF] tabular-nums tracking-tight"
                >
                  2022
                </div>
                <p className="mt-2 text-xs sm:text-sm leading-5 text-[#4A5578] dark:text-[#B8C2DD] font-medium">
                  {content.about.stats[1]?.label || 'Brit Auto Berdiri'}
                </p>
              </div>

              <div className="stagger-item bg-[#FFFFFF] dark:bg-[#0B1B3F] rounded-2xl p-6 border border-[#DDE2F0] dark:border-[#DDE2F0]/15 shadow-[0_4px_16px_rgba(11,27,63,0.04)] hover:-translate-y-1 hover:border-[#2F5BEA]/40 transition-all duration-300">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-full bg-[#E6ECFD] dark:bg-[#2F5BEA]/20 flex items-center justify-center text-[#2F5BEA] dark:text-[#93B4FF]">
                    <Users className="w-5 h-5 stroke-[1.75]" />
                  </div>
                </div>
                <div
                  ref={stat3Ref}
                  className="text-3xl sm:text-4xl font-extrabold text-[#0B1B3F] dark:text-[#FFFFFF] tabular-nums tracking-tight"
                >
                  4
                </div>
                <p className="mt-2 text-xs sm:text-sm leading-5 text-[#4A5578] dark:text-[#B8C2DD] font-medium">
                  {content.about.stats[2]?.label || 'Teknisi Berpengalaman'}
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Workshop / Team Photo Placeholder Slot */}
          <div className="lg:col-span-5 flex">
            <div
              ref={imageSlotContainerRef}
              className="stagger-item w-full min-h-[360px] lg:min-h-full rounded-3xl overflow-hidden border border-[#DDE2F0] dark:border-[#DDE2F0]/20 shadow-xl bg-gradient-to-br from-[#0B1B3F] via-[#0F2452] to-[#060E24] relative flex flex-col justify-between p-8"
            >
              {workshopImageSlot.imageUrl ? (
                <img
                  src={workshopImageSlot.imageUrl}
                  alt={workshopImageSlot.alt}
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center rounded-full bg-[#2F5BEA]/30 border border-[#FFFFFF]/25 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.05em] text-[#FFFFFF] shadow-sm">
                      {workshopImageSlot.caption}
                    </span>
                    <span className="text-xs text-[#B8C2DD] font-semibold">
                      {content.about.locationTag || 'Cilandak, Jakarta Selatan'}
                    </span>
                  </div>

                  <div
                    role="img"
                    aria-label={workshopImageSlot.alt}
                    className="my-auto py-8 flex flex-col items-center justify-center text-center"
                  >
                    <div className="w-16 h-16 rounded-full bg-[#2F5BEA]/20 border border-[#FFFFFF]/25 flex items-center justify-center text-[#FFFFFF] mb-4 shadow-inner">
                      <CarFront className="w-8 h-8 stroke-[1.5]" aria-hidden="true" />
                    </div>
                    <p className="text-lg font-bold text-[#FFFFFF]">
                      {workshopImageSlot.caption}
                    </p>
                    <p className="mt-1.5 text-xs sm:text-sm text-[#B8C2DD] max-w-xs leading-relaxed font-normal">
                      {workshopImageSlot.subcaption}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#FFFFFF]/15 flex items-center justify-between text-xs text-[#B8C2DD]">
                    <span className="font-medium">
                      {content.about.ledByLabel} {content.business.ownerName}
                    </span>
                    <span className="tabular-nums font-bold">
                      {content.about.sinceLabel} {content.business.ownerExperienceSince}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
