import { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Search, Plus, Minus, Utensils, Box } from 'lucide-react';
import {
  CATEGORY_LABELS,
  Dish,
  MENU_CATEGORIES,
  MenuCategory,
  formatCOP,
} from '../data/menuData';
import { Language, TRANSLATIONS } from '../data/translations';

interface MenuSectionProps {
  dishes: Dish[];
  lang: Language;
  cartQuantities: Record<string, number>;
  onAddDish: (dish: Dish) => void;
  onDecrementDish: (dishId: string) => void;
  onSelectDish: (dish: Dish) => void;
  onViewDish3D: (dish: Dish) => void;
}

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export function MenuSection({
  dishes,
  lang,
  cartQuantities,
  onAddDish,
  onDecrementDish,
  onSelectDish,
  onViewDish3D,
}: MenuSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<MenuCategory>('Todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const shouldReduceMotion = useReducedMotion();

  const t = TRANSLATIONS[lang].menu;

  const filteredDishes = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return dishes.filter((dish) => {
      const matchesCategory =
        selectedCategory === 'Todos' || dish.category === selectedCategory;
      const dishName = (lang === 'en' ? dish.nameEn : dish.name).toLowerCase();
      const dishDesc = (
        lang === 'en' ? dish.shortDescriptionEn : dish.shortDescription
      ).toLowerCase();
      const dishIngredients =
        lang === 'en' ? dish.ingredientsEn : dish.ingredients;

      const matchesQuery =
        !query ||
        dishName.includes(query) ||
        dishDesc.includes(query) ||
        dishIngredients.some((ing) => ing.toLowerCase().includes(query));
      return matchesCategory && matchesQuery;
    });
  }, [dishes, selectedCategory, searchQuery, lang]);

  return (
    <section
      id="menu"
      className="bg-[#F6F5F0] text-[#1B2F19] py-16 sm:py-24 border-t border-[#DAD3BA]"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        {/* Section Heading */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6, ease: EASE_OUT }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#DAD3BA]"
        >
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-[#1B2F19]/65">
              {t.kicker}
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-[#1B2F19] text-balance">
              {t.title}
            </h2>
            <p className="mt-3 text-base text-[#1B2F19]/75 leading-relaxed">
              {t.subtitle}
            </p>
          </div>

          {/* Search Input */}
          <div className="relative w-full lg:w-80 shrink-0">
            <Search
              className="w-4 h-4 text-[#1B2F19]/50 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              aria-label={t.searchAria}
              className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white border border-[#DAD3BA] text-sm text-[#1B2F19] placeholder:text-[#1B2F19]/45 focus:outline-none focus:border-[#1B2F19] transition-colors"
            />
          </div>
        </motion.div>

        {/* Category Segmented Filter Bar */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, delay: 0.08, ease: EASE_OUT }}
          className="mt-7 flex flex-wrap items-center justify-between gap-4"
        >
          <div
            role="tablist"
            aria-label={t.filterAria}
            className="inline-flex flex-wrap items-center gap-1.5 p-1 bg-[#ECE8D9] rounded-xl"
          >
            {MENU_CATEGORIES.map((category) => {
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedCategory(category)}
                  className={`relative px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B2F19] ${
                    isActive
                      ? 'text-[#F6F5F0]'
                      : 'text-[#1B2F19]/75 hover:text-[#1B2F19]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="menu-category-pill"
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 360, damping: 32 }
                      }
                      className="absolute inset-0 rounded-lg bg-[#1B2F19] shadow-xs"
                    />
                  )}
                  <span className="relative z-10">
                    {CATEGORY_LABELS[category][lang]}
                  </span>
                </button>
              );
            })}
          </div>

          <p className="text-xs font-medium text-[#1B2F19]/65 tabular-nums">
            {filteredDishes.length}{' '}
            {filteredDishes.length === 1 ? t.dishSingular : t.dishPlural}
          </p>
        </motion.div>

        {/* Menu Grid */}
        {filteredDishes.length === 0 ? (
          <div className="mt-12 py-16 px-6 text-center bg-white rounded-2xl border border-[#DAD3BA]">
            <p className="font-display text-xl font-bold text-[#1B2F19]">
              {t.emptyTitle}
            </p>
            <p className="mt-2 text-sm text-[#1B2F19]/70">{t.emptySubtitle}</p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('Todos');
                setSearchQuery('');
              }}
              className="mt-5 px-5 py-2.5 rounded-full bg-[#1B2F19] text-[#F6F5F0] text-sm font-semibold hover:bg-[#294426] transition-colors cursor-pointer"
            >
              {t.showAll}
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredDishes.map((dish, idx) => {
              const qtyInCart = cartQuantities[dish.id] || 0;
              const imgFailed = failedImages[dish.id];
              const dishName = lang === 'en' ? dish.nameEn : dish.name;
              const dishPrep = lang === 'en' ? dish.prepNoteEn : dish.prepNote;
              const dishDesc =
                lang === 'en' ? dish.shortDescriptionEn : dish.shortDescription;
              const dishCategory = CATEGORY_LABELS[dish.category][lang];

              return (
                <motion.article
                  key={dish.id}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{
                    duration: 0.48,
                    delay: shouldReduceMotion ? 0 : (idx % 3) * 0.06,
                    ease: EASE_OUT,
                  }}
                  className="group flex flex-col bg-white rounded-2xl border border-[#DAD3BA] overflow-hidden transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-lg"
                >
                  {/* Dish Photo Container */}
                  <button
                    type="button"
                    onClick={() => onSelectDish(dish)}
                    aria-label={`${t.viewDetails} ${dishName}`}
                    className="relative aspect-[4/3] w-full overflow-hidden bg-[#C6BC95]/35 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#1B2F19]"
                  >
                    {imgFailed ? (
                      <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-[#ECE8D9] text-[#1B2F19]/60 p-6">
                        <Utensils className="w-8 h-8" aria-hidden="true" />
                        <span className="font-display text-base font-semibold text-center">
                          {dishName}
                        </span>
                      </div>
                    ) : (
                      <img
                        src={dish.image}
                        alt={dishName}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [dish.id]: true }))
                        }
                        className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                      />
                    )}
                  </button>

                  {/* Card Body */}
                  <div className="flex-1 flex flex-col p-6">
                    <div className="flex items-center gap-2 text-xs text-[#1B2F19]/65">
                      <span>{dishCategory}</span>
                      <span aria-hidden="true">·</span>
                      <span>{dishPrep}</span>
                    </div>

                    <div className="mt-2 flex items-baseline justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => onSelectDish(dish)}
                        className="text-left font-display text-xl font-bold text-[#1B2F19] hover:underline underline-offset-4 cursor-pointer"
                      >
                        {dishName}
                      </button>
                      <span className="text-base font-bold tabular-nums text-[#1B2F19] shrink-0">
                        {formatCOP(dish.price)}
                      </span>
                    </div>

                    <p className="mt-2 text-sm text-[#1B2F19]/75 leading-relaxed flex-1">
                      {dishDesc}
                    </p>

                    <div className="mt-5 pt-4 border-t border-[#ECE8D9] flex items-center justify-between gap-3">
                      <div className="flex flex-col items-start gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => onSelectDish(dish)}
                          className="text-xs font-semibold text-[#1B2F19]/75 hover:text-[#1B2F19] underline-offset-4 hover:underline transition-colors cursor-pointer whitespace-nowrap"
                        >
                          {t.viewIngredients}
                        </button>
                        {dish.model3d && (
                          <button
                            type="button"
                            onClick={() => onViewDish3D(dish)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#1B2F19]/10 text-[#1B2F19] text-[11px] font-semibold hover:bg-[#1B2F19] hover:text-[#F6F5F0] transition-colors cursor-pointer whitespace-nowrap shadow-xs"
                          >
                            <Box className="w-3 h-3 text-[#D35230]" aria-hidden="true" />
                            {t.viewDish}
                          </button>
                        )}
                      </div>

                      {qtyInCart > 0 ? (
                        <div className="inline-flex items-center gap-2 bg-[#ECE8D9] rounded-full p-1">
                          <button
                            type="button"
                            onClick={() => onDecrementDish(dish.id)}
                            aria-label={`${t.removeOne} ${dishName}`}
                            className="w-8 h-8 rounded-full bg-white text-[#1B2F19] flex items-center justify-center hover:bg-[#1B2F19] hover:text-[#F6F5F0] transition-colors cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <span className="px-2 text-sm font-bold tabular-nums text-[#1B2F19]">
                            {qtyInCart}
                          </span>
                          <button
                            type="button"
                            onClick={() => onAddDish(dish)}
                            aria-label={`${t.addAnother} ${dishName}`}
                            className="w-8 h-8 rounded-full bg-[#1B2F19] text-[#F6F5F0] flex items-center justify-center hover:bg-[#294426] transition-colors cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onAddDish(dish)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1B2F19] text-[#F6F5F0] text-xs font-semibold hover:bg-[#294426] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t.add}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
