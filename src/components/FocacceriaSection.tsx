import { motion, useReducedMotion } from 'motion/react';
import { MapPin, Instagram } from 'lucide-react';
import { Language, TRANSLATIONS } from '../data/translations';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export function FocacceriaSection({ lang }: { lang: Language }) {
  const t = TRANSLATIONS[lang].focacceria;
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      id="nosotros"
      className="bg-[#ECE8D9] text-[#1B2F19] py-16 sm:py-24 border-t border-[#DAD3BA]"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
        {/* Left: Focacceria Story & Pillars */}
        <div className="lg:col-span-7 flex flex-col justify-between py-1">
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.56, ease: EASE_OUT }}
          >
            <p className="text-xs font-semibold tracking-wide text-[#1B2F19]/65">
              {t.kicker}
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-tight leading-[1.12] text-[#1B2F19] text-balance">
              {t.title}
            </h2>
            <p className="mt-4 text-base text-[#1B2F19]/80 leading-relaxed max-w-2xl">
              {t.description}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#1B2F19]/80">
              <span className="inline-flex items-center gap-2">
                <MapPin className="w-4 h-4 shrink-0 text-[#1B2F19]" aria-hidden="true" />
                <span>{t.address}</span>
              </span>
              <a
                href="https://www.instagram.com/francook.cocina/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 font-semibold underline underline-offset-4 hover:text-[#294426]"
              >
                <Instagram className="w-4 h-4 shrink-0 text-[#1B2F19]" aria-hidden="true" />
                <span>@francook.cocina</span>
              </a>
            </div>
          </motion.div>

          {/* Editorial Numbered Craft Pillars */}
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-6 pt-8 border-t border-[#1B2F19]/15">
            {t.pillars.map((pillar, idx) => (
              <motion.div
                key={pillar.title}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.48,
                  delay: shouldReduceMotion ? 0 : idx * 0.08,
                  ease: EASE_OUT,
                }}
              >
                <h3 className="font-display text-lg font-bold text-[#1B2F19]">
                  {pillar.title}
                </h3>
                <p className="mt-1.5 text-sm text-[#1B2F19]/75 leading-relaxed">
                  {pillar.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Right: Editorial Craft Photography */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.98, y: 20 }}
          whileInView={{ opacity: 1, scale: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.62, ease: EASE_OUT }}
          className="lg:col-span-5"
        >
          <div className="h-full min-h-[320px] sm:min-h-[420px] rounded-2xl overflow-hidden border border-[#DAD3BA] bg-[#C6BC95]/30">
            <img
              src="/src/assets/images/story_focaccia_masa_madre_1795711420938.jpg"
              alt={t.imgAlt}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
