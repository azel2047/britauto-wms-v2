import React, { useRef, useLayoutEffect } from 'react';
import { ClipboardList, ChevronDown } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { buildWhatsAppLink } from '../data/content';
import { useLanguage } from '../context/LanguageContext';
import { Button } from './Button';
import { FloatingCardsGroup } from './FloatingCard';

gsap.registerPlugin(ScrollTrigger);

interface HeroProps {
  onOpenDiagnostic: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onOpenDiagnostic }) => {
  const { language, content } = useLanguage();
  const whatsappHref = buildWhatsAppLink(undefined, language);
  const heroRef = useRef<HTMLElement | null>(null);
  const heroTextRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    const heroEl = heroRef.current;
    if (!heroEl) return;

    const ctx = gsap.context(() => {
      // Entrance Timeline on load
      const tl = gsap.timeline({
        defaults: { ease: 'power3.out' },
      });

      tl.fromTo(
        heroEl.querySelector('.hero-badge-el'),
        { opacity: 0, y: -20, scale: 0.9 },
        { opacity: 1, y: 0, scale: 1, duration: 0.7 }
      )
        .fromTo(
          heroEl.querySelector('.hero-headline-el'),
          { opacity: 0, y: 35 },
          { opacity: 1, y: 0, duration: 0.8 },
          '-=0.4'
        )
        .fromTo(
          heroEl.querySelector('.hero-subheadline-el'),
          { opacity: 0, y: 24 },
          { opacity: 1, y: 0, duration: 0.7 },
          '-=0.5'
        )
        .fromTo(
          heroEl.querySelectorAll('.hero-cta-btn'),
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.6, stagger: 0.1 },
          '-=0.4'
        )
        .fromTo(
          heroEl.querySelector('.hero-diagnostic-trigger'),
          { opacity: 0, y: 15 },
          { opacity: 1, y: 0, duration: 0.5 },
          '-=0.3'
        )
        .fromTo(
          heroEl.querySelectorAll('.hero-floating-card-anim'),
          { opacity: 0, y: 50, scale: 0.94 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.9,
            stagger: 0.15,
          },
          '-=0.3'
        );

      // Scroll Parallax Depth
      if (heroTextRef.current) {
        gsap.to(heroTextRef.current, {
          yPercent: -25,
          opacity: 0.15,
          ease: 'none',
          scrollTrigger: {
            trigger: heroEl,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }

      gsap.to(heroEl.querySelectorAll('.hero-floating-card-anim'), {
        yPercent: 15,
        ease: 'none',
        scrollTrigger: {
          trigger: heroEl,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    }, heroEl);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={heroRef}
      id="beranda"
      aria-labelledby="hero-heading"
      className="relative hero-fluted-bg text-[#FFFFFF] pt-32 pb-28 md:pt-40 md:pb-36 overflow-hidden"
    >
      <div className="max-w-[1200px] mx-auto px-4 md:px-8 relative z-10">
        {/* Centered Hero Proposition with Parallax */}
        <div
          ref={heroTextRef}
          className="max-w-3xl mx-auto text-center flex flex-col items-center will-change-transform"
        >
          <span className="hero-badge-el inline-flex items-center rounded-full bg-[#2F5BEA]/20 border border-[#2F5BEA]/40 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.05em] text-[#E6ECFD] mb-6 shadow-sm">
            {content.hero.badge}
          </span>

          <h1 id="hero-heading" className="hero-headline-el heading-h1 text-[#FFFFFF]">
            {content.hero.headline}
          </h1>

          <p className="hero-subheadline-el mt-6 text-base sm:text-lg leading-8 text-[#B8C2DD] max-w-2xl font-normal">
            {content.hero.subheadline}
          </p>

          {/* Primary & Secondary CTAs */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <div className="hero-cta-btn">
              <Button
                href={whatsappHref}
                external
                variant="primary"
                withArrowCircle
              >
                {content.hero.primaryCta}
              </Button>
            </div>

            <div className="hero-cta-btn">
              <Button
                href={content.hero.secondaryHref}
                variant="ghost-dark"
              >
                {content.hero.secondaryCta}
              </Button>
            </div>
          </div>

          {/* Interactive Trouble-Case Consultation Trigger */}
          <div className="hero-diagnostic-trigger mt-5">
            <button
              type="button"
              onClick={onOpenDiagnostic}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-full text-xs font-medium text-[#B8C2DD] hover:text-[#FFFFFF] transition-colors cursor-pointer group"
            >
              <ClipboardList className="w-4 h-4 stroke-[1.5] text-[#2F5BEA] group-hover:scale-110 transition-transform" aria-hidden="true" />
              <span className="underline underline-offset-4">
                {content.diagnosticAssistant.triggerLabel}
              </span>
            </button>
          </div>
        </div>

        {/* Three Floating Cards with Choreographed Entrance */}
        <FloatingCardsGroup />

        {/* Subtle Scroll Hint */}
        <div className="mt-12 flex justify-center opacity-70 hover:opacity-100 transition-opacity">
          <a
            href="#merek"
            aria-label="Scroll ke merek"
            className="flex flex-col items-center gap-1 text-xs text-[#B8C2DD] uppercase tracking-widest font-semibold"
          >
            <span>Scroll</span>
            <ChevronDown className="w-4 h-4 animate-bounce" />
          </a>
        </div>
      </div>

      {/* Angled transition cut into the section below */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 right-0 h-10 md:h-16 bg-[#F4F6FB] dark:bg-[#060E24] transition-colors duration-200"
        style={{
          clipPath: 'polygon(0 100%, 100% 0, 100% 100%)',
        }}
      />
    </section>
  );
};
