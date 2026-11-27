import { useState, useRef, useEffect } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ShoppingBag, ChevronDown } from 'lucide-react';
import { Language, TRANSLATIONS } from '../data/translations';

interface NavbarProps {
  cartCount: number;
  lang: Language;
  onChangeLang: (lang: Language) => void;
  onOpenCart: () => void;
}

export function TopAnnouncementBar({ lang }: { lang: Language }) {
  const t = TRANSLATIONS[lang].announcement;
  const items = [t.part1, t.part2, t.part3];

  const renderTrack = (ariaHidden = false) => (
    <div
      aria-hidden={ariaHidden}
      className="flex items-center shrink-0 whitespace-nowrap"
    >
      {[0, 1].map((repeatIdx) => (
        <div key={repeatIdx} className="flex items-center shrink-0">
          {items.map((text, idx) => (
            <span key={idx} className="inline-flex items-center text-xs sm:text-[13px] font-medium tracking-wide">
              <span>{text}</span>
              <span className="mx-4 sm:mx-5 text-[#C6BC95]" aria-hidden="true">
                •
              </span>
            </span>
          ))}
        </div>
      ))}
    </div>
  );

  return (
    <div className="w-full bg-[#243022] text-[#F6F5F0]/95 h-9 flex items-center overflow-hidden border-b border-white/10 select-none">
      <div className="animate-marquee">
        {renderTrack(false)}
        {renderTrack(true)}
      </div>
    </div>
  );
}

export function Navbar({
  cartCount,
  lang,
  onChangeLang,
  onOpenCart,
}: NavbarProps) {
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement | null>(null);
  const shouldReduceMotion = useReducedMotion();

  const t = TRANSLATIONS[lang].nav;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        langMenuRef.current &&
        !langMenuRef.current.contains(e.target as Node)
      ) {
        setLangMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <motion.header
      initial={shouldReduceMotion ? false : { opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="hidden md:block sticky top-3 z-40 w-full px-6 lg:px-8 pt-3 -mb-[76px] pointer-events-none"
    >
      <div className="max-w-[1220px] mx-auto pointer-events-auto">
        <div className="h-[62px] rounded-full bg-[#2C3529]/72 backdrop-blur-md border border-white/15 px-3 pl-7 flex items-center justify-between gap-6 shadow-[0_12px_28px_rgba(20,28,18,0.18)]">
          {/* Zone 1: Single-element brand wordmark */}
          <a
            href="#inicio"
            className="font-display text-xl md:text-2xl font-black tracking-tight text-[#F6F5F0] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C6BC95]"
          >
            Francook.
          </a>

          {/* Zone 2: Clean single-line navigation links (Desktop) */}
          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-8 text-[15px] lg:text-base font-medium text-[#F6F5F0]/90"
          >
            <a
              href="#inicio"
              className="hover:text-[#F6F5F0] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
            >
              {t.home}
            </a>
            <a
              href="#menu"
              className="hover:text-[#F6F5F0] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
            >
              {t.menu}
            </a>
            <a
              href="#nosotros"
              className="hover:text-[#F6F5F0] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
            >
              {t.focacceria}
            </a>
            <a
              href="#reservas"
              className="hover:text-[#F6F5F0] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
            >
              {t.bookings}
            </a>
          </nav>

          {/* Zone 3: Language selector + Light Pill CTA */}
          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            {/* ES / EN Language Selector */}
            <div ref={langMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setLangMenuOpen((open) => !open)}
                aria-expanded={langMenuOpen}
                aria-haspopup="listbox"
                aria-label="Cambiar idioma / Change language"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs sm:text-sm md:text-[15px] font-medium text-[#F6F5F0]/90 hover:text-[#F6F5F0] hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>{lang === 'es' ? 'Español' : 'English'}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 md:w-4 md:h-4 transition-transform duration-150 ${
                    langMenuOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {langMenuOpen && (
                <div
                  role="listbox"
                  aria-label="Idioma"
                  className="absolute right-0 mt-2 w-36 rounded-2xl bg-[#2B3728]/95 backdrop-blur-xl border border-white/15 py-1.5 shadow-xl z-50"
                >
                  <button
                    type="button"
                    role="option"
                    aria-selected={lang === 'es'}
                    onClick={() => {
                      onChangeLang('es');
                      setLangMenuOpen(false);
                    }}
                    className={`w-full px-4 py-2 text-left text-sm font-medium transition-colors cursor-pointer flex items-center justify-between ${
                      lang === 'es'
                        ? 'text-[#C6BC95] bg-white/10'
                        : 'text-[#F6F5F0]/90 hover:bg-white/10'
                    }`}
                  >
                    <span>Español</span>
                    <span className="text-xs opacity-70">ES</span>
                  </button>
                  <button
                    type="button"
                    role="option"
                    aria-selected={lang === 'en'}
                    onClick={() => {
                      onChangeLang('en');
                      setLangMenuOpen(false);
                    }}
                    className={`w-full px-4 py-2 text-left text-sm font-medium transition-colors cursor-pointer flex items-center justify-between ${
                      lang === 'en'
                        ? 'text-[#C6BC95] bg-white/10'
                        : 'text-[#F6F5F0]/90 hover:bg-white/10'
                    }`}
                  >
                    <span>English</span>
                    <span className="text-xs opacity-70">EN</span>
                  </button>
                </div>
              )}
            </div>

            {/* Primary Light Pill Action (Desktop) */}
            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`${t.openOrderAria}, ${cartCount}`}
              className="hidden md:inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#F6F5F0] text-[#1B2F19] text-sm font-semibold hover:bg-[#C6BC95] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6F5F0]"
            >
              <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.order}</span>
              {cartCount > 0 && (
                <span className="tabular-nums font-bold text-[#1B2F19]">
                  ({cartCount})
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </motion.header>
  );
}
