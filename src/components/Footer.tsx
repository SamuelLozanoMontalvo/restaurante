import { motion, useReducedMotion } from 'motion/react';
import { buildWhatsAppUrl } from '../data/menuData';
import { Language, TRANSLATIONS } from '../data/translations';
import { WhatsAppIcon } from './WhatsAppIcon';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export function Footer({ lang }: { lang: Language }) {
  const t = TRANSLATIONS[lang].footer;
  const shouldReduceMotion = useReducedMotion();

  return (
    <footer className="bg-[#1B2F19] text-[#F6F5F0] overflow-hidden pb-20 md:pb-0">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pt-14 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Col 1: Brand & Copyright */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: EASE_OUT }}
            className="md:col-span-4 flex flex-col justify-between gap-2"
          >
            <div>
              <span className="font-display text-xl font-black tracking-tight text-[#F6F5F0]">
                Francook.
              </span>
              <p className="mt-1.5 text-[11px] font-medium tracking-[0.08em] uppercase text-[#C6BC95]/75">
                © {new Date().getFullYear()} {t.rights}
              </p>
            </div>
          </motion.div>

          {/* Col 2: Contact & Socials */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, delay: 0.08, ease: EASE_OUT }}
            className="md:col-span-4 space-y-8"
          >
            <div>
              <h3 className="text-[11px] font-bold tracking-[0.12em] uppercase text-[#C6BC95]/70">
                {t.contactTitle}
              </h3>
              <ul className="mt-3 space-y-1.5 text-xs font-semibold tracking-[0.04em] uppercase text-[#F6F5F0]/90">
                <li>Carrera 5 #6-75, Bocagrande</li>
                <li>{t.country}</li>
                <li>
                  <a
                    href={buildWhatsAppUrl(
                      lang === 'en'
                        ? 'Hi Francook! I would like to contact the restaurant.'
                        : 'Hola Francook! Quisiera comunicarme con el restaurante.'
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#C6BC95] transition-colors"
                  >
                    +57 324 507 5239
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-[11px] font-bold tracking-[0.12em] uppercase text-[#C6BC95]/70">
                {t.socialsTitle}
              </h3>
              <ul className="mt-3 space-y-1.5 text-xs font-semibold tracking-[0.04em] uppercase text-[#F6F5F0]/90">
                <li>
                  <a
                    href="https://www.instagram.com/francook.cocina/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#C6BC95] transition-colors"
                  >
                    Instagram · @francook.cocina
                  </a>
                </li>
                <li>
                  <a
                    href={buildWhatsAppUrl(
                      lang === 'en'
                        ? 'Hi Francook! I would like to place an order.'
                        : 'Hola Francook! Quisiera hacer un pedido.'
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-[#C6BC95] transition-colors"
                  >
                    <WhatsAppIcon className="w-3.5 h-3.5 shrink-0" />
                    <span>{t.waDirect}</span>
                  </a>
                </li>
              </ul>
            </div>
          </motion.div>

          {/* Col 3: Opening Hours & Navigation */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, delay: 0.16, ease: EASE_OUT }}
            className="md:col-span-4 space-y-8"
          >
            <div>
              <h3 className="text-[11px] font-bold tracking-[0.12em] uppercase text-[#C6BC95]/70">
                {t.hoursTitle}
              </h3>
              <ul className="mt-3 space-y-1.5 text-xs font-semibold tracking-[0.04em] uppercase text-[#F6F5F0]/90 tabular-nums">
                <li>{t.hours1}</li>
                <li>{t.hours2}</li>
                <li>{t.hours3}</li>
              </ul>
            </div>

            <div>
              <h3 className="text-[11px] font-bold tracking-[0.12em] uppercase text-[#C6BC95]/70">
                {t.exploreTitle}
              </h3>
              <ul className="mt-3 space-y-1.5 text-xs font-semibold tracking-[0.04em] uppercase text-[#F6F5F0]/90">
                <li>
                  <a href="#inicio" className="hover:text-[#C6BC95] transition-colors">
                    {t.linkHome}
                  </a>
                </li>
                <li>
                  <a href="#menu" className="hover:text-[#C6BC95] transition-colors">
                    {t.linkMenu}
                  </a>
                </li>
                <li>
                  <a href="#nosotros" className="hover:text-[#C6BC95] transition-colors">
                    {t.linkFocacceria}
                  </a>
                </li>
                <li>
                  <a href="#reservas" className="hover:text-[#C6BC95] transition-colors">
                    {t.linkBookings}
                  </a>
                </li>
              </ul>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Massive Full-Width Bottom Wordmark */}
      <div className="w-full px-3 sm:px-6 pt-4 pb-0 select-none overflow-hidden">
        <motion.p
          initial={shouldReduceMotion ? false : { opacity: 0, y: 42 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.72, ease: EASE_OUT }}
          aria-hidden="true"
          className="font-display font-black uppercase text-center text-[#F6F5F0] tracking-[-0.045em] leading-[0.76] w-full whitespace-nowrap"
          style={{
            fontSize: 'clamp(3.9rem, 17.6vw, 17.5rem)',
          }}
        >
          FRANCOOK
        </motion.p>
      </div>
    </footer>
  );
}
