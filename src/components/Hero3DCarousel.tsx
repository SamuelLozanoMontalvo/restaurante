import { useEffect, useState, useCallback, useRef } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';
import { ChevronLeft, ChevronRight, Plus, ArrowDown } from 'lucide-react';
import { CATEGORY_LABELS, Dish, formatCOP } from '../data/menuData';
import { Language, TRANSLATIONS } from '../data/translations';

interface Hero3DCarouselProps {
  dishes: Dish[];
  lang: Language;
  onAddToCart: (dish: Dish) => void;
  onSelectDish: (dish: Dish) => void;
}

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;

export function Hero3DCarousel({
  dishes,
  lang,
  onAddToCart,
  onSelectDish,
}: Hero3DCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [stageWidth, setStageWidth] = useState(1440);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const dragStartX = useRef<number | null>(null);
  const shouldReduceMotion = useReducedMotion();

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const centerRotateX = useSpring(rawRotateX, { stiffness: 180, damping: 24 });
  const centerRotateY = useSpring(rawRotateY, { stiffness: 180, damping: 24 });

  const t = TRANSLATIONS[lang].hero;
  const total = dishes.length;

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const updateWidth = () => {
      setStageWidth(el.clientWidth || window.innerWidth);
    };
    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA'
      ) {
        return;
      }
      if (e.key === 'ArrowRight') {
        goNext();
      } else if (e.key === 'ArrowLeft') {
        goPrev();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [goNext, goPrev]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || stageWidth < 768) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const xRatio = (e.clientX - rect.left) / rect.width - 0.5;
    const yRatio = (e.clientY - rect.top) / rect.height - 0.5;
    rawRotateY.set(xRatio * 8);
    rawRotateX.set(-yRatio * 6);
  };

  const handleMouseLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStartX.current = e.clientX;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current === null) return;
    const delta = e.clientX - dragStartX.current;
    dragStartX.current = null;
    if (Math.abs(delta) > 45) {
      if (delta < 0) goNext();
      else goPrev();
    }
  };

  const getRelativeOffset = (index: number) => {
    let diff = index - activeIndex;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  const halfW = stageWidth / 2;
  const centerSize =
    stageWidth >= 1280
      ? 530
      : stageWidth >= 1024
        ? 460
        : stageWidth >= 768
          ? 390
          : stageWidth >= 520
            ? 320
            : 255;
  const sideSize = Math.round(centerSize * 0.85);
  const sideX = Math.max(
    halfW + sideSize * 0.04,
    centerSize * 0.5 + sideSize * 0.5 + (stageWidth >= 768 ? 72 : 16)
  );
  const offscreenX = sideX + sideSize * 1.15;
  const sideY = stageWidth >= 768 ? 34 : 18;

  const activeDish = dishes[activeIndex];
  const dishName = lang === 'en' ? activeDish.nameEn : activeDish.name;
  const dishCategory = CATEGORY_LABELS[activeDish.category][lang];
  const dishPrepNote = lang === 'en' ? activeDish.prepNoteEn : activeDish.prepNote;
  const dishShortDesc =
    lang === 'en' ? activeDish.shortDescriptionEn : activeDish.shortDescription;

  return (
    <section
      id="inicio"
      className="relative w-full overflow-hidden bg-[#C6BC95] text-[#1B2F19] pt-8 sm:pt-10 md:pt-28 pb-12 sm:pb-16"
    >
      {/* Subtle botanical silhouettes */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute -left-16 top-[42%] w-64 sm:w-80 h-64 sm:h-80 text-[#B7AD83] opacity-75"
        viewBox="0 0 200 200"
        fill="currentColor"
      >
        <path d="M22,165 C15,105 55,40 135,24 C145,92 105,152 22,165 Z" />
        <path d="M55,185 C75,130 120,90 185,88 C178,145 130,188 55,185 Z" />
      </svg>
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 top-[36%] w-72 sm:w-96 h-72 sm:h-96 text-[#B7AD83] opacity-75"
        viewBox="0 0 200 200"
        fill="currentColor"
      >
        <path d="M178,35 C185,95 145,160 65,176 C55,108 95,48 178,35 Z" />
      </svg>

      {/* Giant Signature Background Wordmark */}
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 22 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: EASE_OUT_EXPO }}
        className="relative w-full max-w-[1440px] mx-auto px-3 sm:px-6 flex flex-col items-center justify-center"
      >
        <h1
          className="font-display font-black text-center text-[#1B2F19] tracking-[-0.038em] leading-[0.82] select-none w-full"
          style={{
            fontSize: 'clamp(4.6rem, 18.2vw, 17rem)',
          }}
        >
          Francook.
        </h1>
      </motion.div>

      {/* Full-Bleed 3D Plate Carousel Stage */}
      <motion.div
        ref={stageRef}
        initial={shouldReduceMotion ? false : { opacity: 0, y: 24, scale: 0.965 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.78, delay: 0.12, ease: EASE_OUT_EXPO }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        role="region"
        aria-roledescription="carousel"
        aria-label={t.carouselAria}
        style={{ height: `${centerSize + 24}px` }}
        className="perspective-stage relative w-full mt-2 sm:mt-1 md:mt-0 flex items-center justify-center select-none touch-pan-y cursor-grab active:cursor-grabbing"
      >
        {dishes.map((dish, index) => {
          const offset = getRelativeOffset(index);
          const absOffset = Math.abs(offset);
          const isVisible = absOffset <= 2;

          if (!isVisible) return null;

          const isCenter = offset === 0;
          const xPx =
            offset === 0
              ? 0
              : offset === -1
                ? -sideX
                : offset === 1
                  ? sideX
                  : offset < 0
                    ? -offscreenX
                    : offscreenX;
          const yPx = isCenter ? 0 : sideY;
          const plateSize = isCenter ? centerSize : sideSize;
          const translateZ = isCenter ? 100 : absOffset === 1 ? -90 : -240;
          const rotateY = isCenter ? 0 : offset < 0 ? 18 : -18;
          const rotateX = isCenter ? 0 : 3;
          const rotateZ = isCenter ? 0 : offset * 18;
          const opacity = absOffset <= 1 ? 1 : 0;
          const zIndex = isCenter ? 30 : absOffset === 1 ? 20 : 10;
          const itemLabel = lang === 'en' ? dish.nameEn : dish.name;

          return (
            <motion.div
              key={dish.id}
              initial={false}
              animate={{
                x: xPx,
                y: yPx,
                scale: isCenter ? 1 : 0.94,
                rotateY,
                rotateX,
                rotateZ,
                opacity,
              }}
              transition={
                shouldReduceMotion
                  ? { duration: 0.15 }
                  : {
                      type: 'spring',
                      stiffness: 220,
                      damping: 26,
                      mass: 0.9,
                    }
              }
              style={{
                zIndex,
                width: `${plateSize}px`,
                height: `${plateSize}px`,
                transform: `translateZ(${translateZ}px)`,
              }}
              onClick={() => {
                if (isCenter) {
                  onSelectDish(dish);
                } else {
                  setActiveIndex(index);
                }
              }}
              className="absolute flex items-center justify-center cursor-pointer"
            >
              <motion.div
                style={
                  isCenter && !shouldReduceMotion
                    ? { rotateX: centerRotateX, rotateY: centerRotateY }
                    : undefined
                }
                className="relative w-full h-full group"
              >
                {/* Lightweight radial contact shadow (no expensive GPU Gaussian blur) */}
                <div
                  aria-hidden="true"
                  className={`absolute -inset-6 rounded-full pointer-events-none ${
                    isCenter ? 'translate-y-7 opacity-90' : 'translate-y-4 opacity-70'
                  }`}
                  style={{
                    background:
                      'radial-gradient(closest-side, rgba(20,34,18,0.42) 45%, rgba(20,34,18,0.16) 74%, transparent 100%)',
                  }}
                />

                <div
                  className={`relative w-full h-full rounded-full overflow-hidden bg-[#ECE8D9] ${
                    isCenter
                      ? 'shadow-[0_24px_44px_-14px_rgba(20,34,18,0.48)] ring-1 ring-white/40'
                      : 'shadow-[0_14px_28px_-10px_rgba(20,34,18,0.34)] ring-1 ring-white/25'
                  }`}
                >
                  <img
                    src={dish.image}
                    alt={itemLabel}
                    decoding="async"
                    referrerPolicy="no-referrer"
                    draggable={false}
                    className="w-full h-full object-cover scale-[1.18] transition-transform duration-300 ease-out group-hover:scale-[1.21]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-tr from-black/10 via-transparent to-white/15"
                  />
                </div>
              </motion.div>
            </motion.div>
          );
        })}

        <button
          type="button"
          onClick={goPrev}
          aria-label={t.prevDish}
          className="absolute left-3 sm:left-6 lg:left-10 top-[56%] -translate-y-1/2 z-40 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#1B2F19]/80 hover:bg-[#1B2F19] text-[#F6F5F0] flex items-center justify-center shadow-lg transition-transform duration-150 active:scale-95 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B2F19]"
        >
          <ChevronLeft className="w-5 h-5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={goNext}
          aria-label={t.nextDish}
          className="absolute right-3 sm:right-6 lg:right-10 top-[56%] -translate-y-1/2 z-40 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#1B2F19]/80 hover:bg-[#1B2F19] text-[#F6F5F0] flex items-center justify-center shadow-lg transition-transform duration-150 active:scale-95 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B2F19]"
        >
          <ChevronRight className="w-5 h-5" aria-hidden="true" />
        </button>
      </motion.div>

      {/* Active Dish Spotlight Info Bar */}
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, delay: 0.24, ease: EASE_OUT_EXPO }}
        className="relative z-30 mt-8 sm:mt-10 md:mt-12 max-w-3xl mx-auto px-5 text-center"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={`${activeDish.id}-${lang}`}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
          >
            <div className="flex items-center justify-center gap-2 text-xs font-semibold tracking-wide text-[#1B2F19]/75">
              <span>{dishCategory}</span>
              <span aria-hidden="true">·</span>
              <span>{dishPrepNote}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {String(activeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
              </span>
            </div>

            <div className="mt-1.5 flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-4">
              <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold text-[#1B2F19] text-balance">
                {dishName}
              </h2>
              <span className="text-xl sm:text-2xl font-bold tabular-nums text-[#1B2F19]">
                {formatCOP(activeDish.price)}
              </span>
            </div>

            <p className="mt-1.5 text-sm sm:text-base text-[#1B2F19]/85 max-w-xl mx-auto leading-relaxed">
              {dishShortDesc}
            </p>
          </motion.div>
        </AnimatePresence>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => onAddToCart(activeDish)}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1B2F19] text-[#F6F5F0] text-sm font-semibold hover:bg-[#294426] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B2F19]"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>{t.addToOrder}</span>
          </button>

          <a
            href="#menu"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-[#1B2F19]/35 text-[#1B2F19] text-sm font-semibold hover:bg-[#1B2F19]/10 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B2F19]"
          >
            <span>{t.viewFullMenu}</span>
            <ArrowDown className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>

        <div
          className="mt-5 flex items-center justify-center gap-2"
          role="tablist"
          aria-label={t.selectDishAria}
        >
          {dishes.map((dish, idx) => {
            const selected = idx === activeIndex;
            const label = lang === 'en' ? dish.nameEn : dish.name;
            return (
              <button
                key={dish.id}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-label={`${t.viewDishPrefix} ${label}`}
                onClick={() => setActiveIndex(idx)}
                className={`h-2 rounded-full transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B2F19] ${
                  selected
                    ? 'w-8 bg-[#1B2F19]'
                    : 'w-2 bg-[#1B2F19]/30 hover:bg-[#1B2F19]/60'
                }`}
              />
            );
          })}
        </div>
      </motion.div>
    </section>
  );
}
