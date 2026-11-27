import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Home,
  Store,
  Utensils,
  ShoppingBasket,
  AlignLeft,
  Calendar,
  Instagram,
  Globe,
  X,
} from 'lucide-react';
import { buildWhatsAppUrl } from '../data/menuData';
import { Language, TRANSLATIONS } from '../data/translations';
import { WhatsAppIcon } from './WhatsAppIcon';

interface MobileBottomNavProps {
  cartCount: number;
  lang: Language;
  onChangeLang: (lang: Language) => void;
  onOpenCart: () => void;
}

export function MobileBottomNav({
  cartCount,
  lang,
  onChangeLang,
  onOpenCart,
}: MobileBottomNavProps) {
  const [activeTab, setActiveTab] = useState<'home' | 'place' | 'menu'>('menu');
  const [moreOpen, setMoreOpen] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  const t = TRANSLATIONS[lang].mobileNav;

  return (
    <>
      {/* Bottom Sheet for "More" Tab */}
      <AnimatePresence>
        {moreOpen && (
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden fixed inset-0 z-40 bg-[#1B2F19]/45 backdrop-blur-[2px] flex items-end"
            onClick={() => setMoreOpen(false)}
          >
            <motion.div
              initial={shouldReduceMotion ? false : { y: '100%' }}
              animate={{ y: 0 }}
              exit={shouldReduceMotion ? undefined : { y: '100%' }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full bg-[#F6F5F0] text-[#1B2F19] rounded-t-3xl border-t border-[#DAD3BA] px-6 pt-5 pb-24 shadow-2xl"
            >
            <div className="flex items-center justify-between pb-4 border-b border-[#DAD3BA]">
              <h3 className="font-display text-xl font-bold text-[#1B2F19]">
                {t.moreTitle}
              </h3>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label={t.close}
                className="w-8 h-8 rounded-full bg-white border border-[#DAD3BA] flex items-center justify-center text-[#1B2F19] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 space-y-2">
              <a
                href="#reservas"
                onClick={() => setMoreOpen(false)}
                className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white border border-[#DAD3BA] text-sm font-semibold text-[#1B2F19]"
              >
                <Calendar className="w-4 h-4 text-[#1B2F19]" aria-hidden="true" />
                <span>{t.bookings}</span>
              </a>

              <a
                href={buildWhatsAppUrl(
                  lang === 'en'
                    ? 'Hi Francook! I would like to place an order.'
                    : 'Hola Francook! Quisiera hacer un pedido.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMoreOpen(false)}
                className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white border border-[#DAD3BA] text-sm font-semibold text-[#1B2F19]"
              >
                <WhatsAppIcon className="w-4 h-4 text-[#1B2F19]" />
                <span>{t.whatsapp}</span>
              </a>

              <a
                href="https://www.instagram.com/francook.cocina/"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMoreOpen(false)}
                className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white border border-[#DAD3BA] text-sm font-semibold text-[#1B2F19]"
              >
                <Instagram className="w-4 h-4 text-[#1B2F19]" aria-hidden="true" />
                <span>{t.instagram}</span>
              </a>

              <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-[#ECE8D9]">
                <span className="flex items-center gap-3 text-sm font-semibold text-[#1B2F19]">
                  <Globe className="w-4 h-4 text-[#1B2F19]" aria-hidden="true" />
                  <span>{t.language}</span>
                </span>
                <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-white border border-[#DAD3BA]">
                  <button
                    type="button"
                    onClick={() => onChangeLang('es')}
                    className={`px-3 py-1 rounded-md text-xs font-bold cursor-pointer transition-colors ${
                      lang === 'es'
                        ? 'bg-[#1B2F19] text-[#F6F5F0]'
                        : 'text-[#1B2F19]/75'
                    }`}
                  >
                    ES
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeLang('en')}
                    className={`px-3 py-1 rounded-md text-xs font-bold cursor-pointer transition-colors ${
                      lang === 'en'
                        ? 'bg-[#1B2F19] text-[#F6F5F0]'
                        : 'text-[#1B2F19]/75'
                    }`}
                  >
                    EN
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
      </AnimatePresence>

      {/* Fixed Curved-Dome Bottom Navigation Bar (Mobile Only) */}
      <motion.nav
        initial={shouldReduceMotion ? false : { y: 36, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.52, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
        aria-label="Navegación móvil inferior"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#F6F5F0] border-t border-[#DAD3BA] shadow-[0_-6px_24px_rgba(27,47,25,0.12)]"
      >
        {/* Seamless Center Arch / Dome Notch */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-[20px] left-1/2 -translate-x-1/2 w-[108px] h-[22px]"
        >
          <svg
            viewBox="0 0 108 22"
            fill="none"
            className="w-full h-full"
            preserveAspectRatio="none"
          >
            <path
              d="M0 21 C18 21 24 2 54 2 C84 2 90 21 108 21 L108 22 L0 22 Z"
              fill="#F6F5F0"
            />
            <path
              d="M0 21 C18 21 24 2 54 2 C84 2 90 21 108 21"
              stroke="#DAD3BA"
              strokeWidth="1.2"
            />
          </svg>
        </div>

        <div className="relative grid grid-cols-5 items-end h-[64px] pb-1.5 px-1">
          {/* 1. Home */}
          <a
            href="#inicio"
            onClick={() => {
              setActiveTab('home');
              setMoreOpen(false);
            }}
            className={`flex flex-col items-center justify-center gap-0.5 py-1 transition-colors ${
              activeTab === 'home'
                ? 'text-[#1B2F19]'
                : 'text-[#1B2F19]/65 hover:text-[#1B2F19]'
            }`}
          >
            <Home className="w-5 h-5" strokeWidth={1.85} aria-hidden="true" />
            <span className="text-[11px] font-medium whitespace-nowrap">
              {t.home}
            </span>
          </a>

          {/* 2. Focacceria / Place */}
          <a
            href="#nosotros"
            onClick={() => {
              setActiveTab('place');
              setMoreOpen(false);
            }}
            className={`flex flex-col items-center justify-center gap-0.5 py-1 transition-colors ${
              activeTab === 'place'
                ? 'text-[#1B2F19]'
                : 'text-[#1B2F19]/65 hover:text-[#1B2F19]'
            }`}
          >
            <Store className="w-5 h-5" strokeWidth={1.85} aria-hidden="true" />
            <span className="text-[11px] font-medium whitespace-nowrap">
              {t.place}
            </span>
          </a>

          {/* 3. Center Elevated Circular Button: Menú */}
          <a
            href="#menu"
            onClick={() => {
              setActiveTab('menu');
              setMoreOpen(false);
            }}
            className="relative flex flex-col items-center justify-end pb-0.5 group"
          >
            <span className="w-[52px] h-[52px] rounded-full bg-[#1B2F19] text-[#F6F5F0] flex items-center justify-center shadow-[0_6px_16px_rgba(27,47,25,0.34)] -mt-7 mb-0.5 transition-transform duration-150 group-active:scale-95">
              <Utensils className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
            </span>
            <span
              className={`text-[11px] font-semibold whitespace-nowrap ${
                activeTab === 'menu' ? 'text-[#1B2F19]' : 'text-[#1B2F19]/75'
              }`}
            >
              {t.menu}
            </span>
          </a>

          {/* 4. Cart / Pedido */}
          <button
            type="button"
            onClick={() => {
              setMoreOpen(false);
              onOpenCart();
            }}
            className="relative flex flex-col items-center justify-center gap-0.5 py-1 text-[#1B2F19]/70 hover:text-[#1B2F19] cursor-pointer"
          >
            <span className="relative">
              <ShoppingBasket
                className="w-5 h-5"
                strokeWidth={1.85}
                aria-hidden="true"
              />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-[#B93822] text-white text-[10px] font-bold tabular-nums flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </span>
            <span className="text-[11px] font-medium whitespace-nowrap">
              {t.cart}
            </span>
          </button>

          {/* 5. More */}
          <button
            type="button"
            onClick={() => setMoreOpen((v) => !v)}
            aria-expanded={moreOpen}
            className={`flex flex-col items-center justify-center gap-0.5 py-1 cursor-pointer transition-colors ${
              moreOpen
                ? 'text-[#1B2F19]'
                : 'text-[#1B2F19]/65 hover:text-[#1B2F19]'
            }`}
          >
            <AlignLeft className="w-5 h-5" strokeWidth={1.85} aria-hidden="true" />
            <span className="text-[11px] font-medium whitespace-nowrap">
              {t.more}
            </span>
          </button>
        </div>
      </motion.nav>
    </>
  );
}
