import { useState, useEffect } from 'react';
import { X, Plus, Minus, Check, Box } from 'lucide-react';
import {
  CATEGORY_LABELS,
  Dish,
  DishExtra,
  formatCOP,
  buildWhatsAppUrl,
} from '../data/menuData';
import { Language, TRANSLATIONS } from '../data/translations';
import { WhatsAppIcon } from './WhatsAppIcon';

interface DishDetailModalProps {
  dish: Dish | null;
  lang: Language;
  onClose: () => void;
  onAddCustomized: (
    dish: Dish,
    quantity: number,
    selectedExtras: DishExtra[],
    note: string
  ) => void;
  onViewDish3D?: (dish: Dish) => void;
}

export function DishDetailModal({
  dish,
  lang,
  onClose,
  onAddCustomized,
  onViewDish3D,
}: DishDetailModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [selectedExtraIds, setSelectedExtraIds] = useState<string[]>([]);
  const [note, setNote] = useState('');

  const t = TRANSLATIONS[lang].modal;

  useEffect(() => {
    if (dish) {
      setQuantity(1);
      setSelectedExtraIds([]);
      setNote('');
    }
  }, [dish]);

  useEffect(() => {
    if (!dish) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [dish, onClose]);

  if (!dish) return null;

  const chosenExtras = dish.extras.filter((ex) =>
    selectedExtraIds.includes(ex.id)
  );
  const unitTotal =
    dish.price + chosenExtras.reduce((sum, ex) => sum + ex.price, 0);
  const lineTotal = unitTotal * quantity;

  const dishName = lang === 'en' ? dish.nameEn : dish.name;
  const dishCategory = CATEGORY_LABELS[dish.category][lang];
  const dishPrepNote = lang === 'en' ? dish.prepNoteEn : dish.prepNote;
  const dishFullDesc =
    lang === 'en' ? dish.fullDescriptionEn : dish.fullDescription;
  const dishIngredients = lang === 'en' ? dish.ingredientsEn : dish.ingredients;

  const toggleExtra = (extraId: string) => {
    setSelectedExtraIds((prev) =>
      prev.includes(extraId)
        ? prev.filter((id) => id !== extraId)
        : [...prev, extraId]
    );
  };

  const handleConfirm = () => {
    onAddCustomized(dish, quantity, chosenExtras, note.trim());
    onClose();
  };

  const singleWaMsg = [
    lang === 'en'
      ? 'Hi Francook! I would like to order:'
      : 'Hola Francook! Quiero pedir:',
    `• ${quantity}x ${dishName}${
      chosenExtras.length > 0
        ? ` (+ ${chosenExtras
            .map((e) => (lang === 'en' ? e.labelEn : e.label))
            .join(', ')})`
        : ''
    }${note.trim() ? ` | ${lang === 'en' ? 'Note' : 'Nota'}: ${note.trim()}` : ''}`,
    `Total: ${formatCOP(lineTotal)}`,
  ].join('\n');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#1B2F19]/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dish-modal-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#F6F5F0] text-[#1B2F19] rounded-2xl border border-[#DAD3BA] shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t.closeAria}
          className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white/90 text-[#1B2F19] border border-[#DAD3BA] flex items-center justify-center hover:bg-[#1B2F19] hover:text-[#F6F5F0] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>

        <div className="aspect-[16/10] w-full overflow-hidden bg-[#C6BC95]/40">
          <img
            src={dish.image}
            alt={dishName}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="p-6 sm:p-8">
          <div className="flex items-center gap-2 text-xs text-[#1B2F19]/65">
            <span>{dishCategory}</span>
            <span aria-hidden="true">·</span>
            <span>{dishPrepNote}</span>
          </div>

          <div className="mt-2 flex flex-wrap items-baseline justify-between gap-3">
            <h3
              id="dish-modal-title"
              className="font-display text-2xl sm:text-3xl font-bold text-[#1B2F19]"
            >
              {dishName}
            </h3>
            <span className="text-xl font-bold tabular-nums text-[#1B2F19]">
              {formatCOP(dish.price)}
            </span>
          </div>

          {dish.model3d && onViewDish3D && (
            <div className="mt-3">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onViewDish3D(dish);
                }}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1B2F19] text-[#F6F5F0] text-xs font-semibold shadow hover:bg-[#2A4727] transition-all cursor-pointer"
              >
                <Box className="w-3.5 h-3.5 text-[#D35230]" />
                <span>
                  {lang === 'en'
                    ? 'View on your table (3D / AR)'
                    : 'Ver en tu mesa (3D / AR)'}
                </span>
              </button>
            </div>
          )}

          <p className="mt-3 text-sm sm:text-base text-[#1B2F19]/80 leading-relaxed">
            {dishFullDesc}
          </p>

          <div className="mt-6 pt-5 border-t border-[#DAD3BA]">
            <h4 className="text-xs font-semibold tracking-wide text-[#1B2F19]/70">
              {t.ingredientsTitle}
            </h4>
            <p className="mt-2 text-sm text-[#1B2F19]/85 leading-relaxed">
              {dishIngredients.join(' · ')}
            </p>
          </div>

          {dish.extras.length > 0 && (
            <div className="mt-6 pt-5 border-t border-[#DAD3BA]">
              <h4 className="text-xs font-semibold tracking-wide text-[#1B2F19]/70">
                {t.customizeTitle}
              </h4>
              <div className="mt-3 space-y-2">
                {dish.extras.map((extra) => {
                  const checked = selectedExtraIds.includes(extra.id);
                  const extraLabel = lang === 'en' ? extra.labelEn : extra.label;
                  return (
                    <button
                      key={extra.id}
                      type="button"
                      onClick={() => toggleExtra(extra.id)}
                      className={`w-full flex items-center justify-between gap-4 px-4 py-3 rounded-xl border text-left transition-colors cursor-pointer ${
                        checked
                          ? 'bg-white border-[#1B2F19]'
                          : 'bg-white/60 border-[#DAD3BA] hover:bg-white'
                      }`}
                    >
                      <span className="flex items-center gap-3 text-sm font-medium text-[#1B2F19]">
                        <span
                          className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                            checked
                              ? 'bg-[#1B2F19] border-[#1B2F19] text-[#F6F5F0]'
                              : 'border-[#1B2F19]/35 bg-white'
                          }`}
                        >
                          {checked && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                        </span>
                        <span>{extraLabel}</span>
                      </span>
                      <span className="text-sm font-semibold tabular-nums text-[#1B2F19]/80 shrink-0">
                        {extra.price > 0 ? `+ ${formatCOP(extra.price)}` : t.noCost}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="mt-6">
            <label
              htmlFor="kitchen-note"
              className="block text-xs font-semibold tracking-wide text-[#1B2F19]/70"
            >
              {t.noteLabel}
            </label>
            <input
              id="kitchen-note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t.notePlaceholder}
              className="mt-2 w-full px-4 py-2.5 rounded-xl bg-white border border-[#DAD3BA] text-sm text-[#1B2F19] placeholder:text-[#1B2F19]/45 focus:outline-none focus:border-[#1B2F19]"
            />
          </div>

          <div className="mt-7 pt-5 border-t border-[#DAD3BA] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
            <div className="inline-flex items-center justify-between sm:justify-start gap-3 bg-[#ECE8D9] rounded-full p-1.5">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label={t.decreaseQty}
                className="w-9 h-9 rounded-full bg-white text-[#1B2F19] flex items-center justify-center hover:bg-[#1B2F19] hover:text-[#F6F5F0] transition-colors cursor-pointer"
              >
                <Minus className="w-4 h-4" aria-hidden="true" />
              </button>
              <span className="px-3 text-base font-bold tabular-nums text-[#1B2F19]">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                aria-label={t.increaseQty}
                className="w-9 h-9 rounded-full bg-white text-[#1B2F19] flex items-center justify-center hover:bg-[#1B2F19] hover:text-[#F6F5F0] transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleConfirm}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-3 px-7 py-3.5 rounded-full bg-[#1B2F19] text-[#F6F5F0] text-sm font-semibold hover:bg-[#294426] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>{t.addToOrder}</span>
              <span className="tabular-nums font-bold text-[#C6BC95]">
                {formatCOP(lineTotal)}
              </span>
            </button>
          </div>

          <div className="mt-4 text-center sm:text-right">
            <a
              href={buildWhatsAppUrl(singleWaMsg)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B2F19]/80 hover:text-[#1B2F19] underline underline-offset-4"
            >
              <WhatsAppIcon className="w-4 h-4 shrink-0" />
              <span>{t.orderSingleWa}</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
