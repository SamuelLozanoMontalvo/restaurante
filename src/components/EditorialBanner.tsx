import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { buildWhatsAppUrl } from '../data/menuData';
import { Language, TRANSLATIONS } from '../data/translations';
import { WhatsAppIcon } from './WhatsAppIcon';

export function EditorialBanner({ lang }: { lang: Language }) {
  const t = TRANSLATIONS[lang].banner;
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      aria-label={t.title}
      className="bg-[#F6F5F0] pb-16 sm:pb-24 px-5 sm:px-8 lg:px-12"
    >
      <div className="max-w-[1440px] mx-auto">
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.58, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-[#1B2F19] text-[#F6F5F0] min-h-[250px] sm:min-h-[300px] flex items-center shadow-lg"
        >
          <img
            src="/src/assets/images/banner_focaccia_horno_1795711694690.jpg"
            alt={t.imgAlt}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-right"
          />

          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#1B2F19] via-[#1B2F19]/92 sm:via-[#1B2F19]/75 to-transparent"
          />

          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 max-w-xl px-7 py-9 sm:px-12 sm:py-12"
          >
            <div className="flex items-center gap-3 text-xs font-semibold tracking-[0.16em] uppercase text-[#C6BC95]">
              <span>{t.kicker}</span>
              <span className="h-px w-10 bg-[#C6BC95]/50" aria-hidden="true" />
            </div>

            <h2 className="mt-3 font-display text-3xl sm:text-4xl lg:text-[2.6rem] font-bold leading-[1.08] text-[#F6F5F0] text-balance">
              {t.title}
            </h2>

            <p className="mt-2.5 text-sm sm:text-base text-[#F6F5F0]/85 leading-relaxed">
              {t.subtitle}
            </p>

            <div className="mt-6">
              <a
                href={buildWhatsAppUrl(t.waMsg)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#F6F5F0] text-[#1B2F19] text-sm font-semibold hover:bg-[#C6BC95] transition-colors whitespace-nowrap"
              >
                <WhatsAppIcon className="w-4 h-4 shrink-0" />
                <span>{t.cta}</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
