import React from 'react';
import { MessageCircle } from 'lucide-react';
import { buildWhatsAppLink } from '../data/content';
import { useLanguage } from '../context/LanguageContext';

export const WhatsAppFloat: React.FC = () => {
  const { language, content } = useLanguage();
  const whatsappHref = buildWhatsAppLink(undefined, language);
  const ariaLabel =
    content.whatsappFloat?.ariaLabel || content.hero.primaryCta || 'Chat WhatsApp';

  return (
    <a
      href={whatsappHref}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={ariaLabel}
      title={ariaLabel}
      className="fixed bottom-5 right-5 z-40 inline-flex items-center justify-center w-14 h-14 min-w-[56px] min-h-[56px] rounded-full bg-[#1F9D55] hover:bg-[#198246] hover:scale-105 active:scale-95 text-[#FFFFFF] shadow-[0_12px_28px_rgba(6,14,36,0.3)] transition-all duration-200 ease-out focus-visible:outline-2 focus-visible:outline-[#2F5BEA] focus-visible:outline-offset-2"
    >
      <MessageCircle className="w-7 h-7 stroke-[1.75]" aria-hidden="true" />
    </a>
  );
};
