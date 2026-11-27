import { useMemo, useState, useEffect } from 'react';
import { Check } from 'lucide-react';
import { DISHES, Dish, DishExtra } from './data/menuData';
import { Language, TRANSLATIONS } from './data/translations';
import { Navbar, TopAnnouncementBar } from './components/Navbar';
import { MobileBottomNav } from './components/MobileBottomNav';
import { Hero3DCarousel } from './components/Hero3DCarousel';
import { MenuSection } from './components/MenuSection';
import { EditorialBanner } from './components/EditorialBanner';
import { FocacceriaSection } from './components/FocacceriaSection';
import { BookingSection } from './components/BookingSection';
import { DishDetailModal } from './components/DishDetailModal';
import { DishARModal } from './components/DishARModal';
import { OrderDrawer, CartItem } from './components/OrderDrawer';
import { Footer } from './components/Footer';

export default function App() {
  const [lang, setLang] = useState<Language>('es');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedDish, setSelectedDish] = useState<Dish | null>(null);
  const [arDish, setArDish] = useState<Dish | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const showFeedback = (dish: Dish) => {
    const label = lang === 'en' ? dish.nameEn : dish.name;
    const msg = `"${label}" ${TRANSLATIONS[lang].toast.addedSuffix}`;
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2400);
  };

  const handleQuickAdd = (dish: Dish) => {
    const simpleKey = `${dish.id}__plain`;
    setCart((prev) => {
      const existing = prev.find((item) => item.cartItemId === simpleKey);
      if (existing) {
        return prev.map((item) =>
          item.cartItemId === simpleKey
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [
        ...prev,
        {
          cartItemId: simpleKey,
          dish,
          quantity: 1,
          extras: [],
          note: '',
        },
      ];
    });
    showFeedback(dish);
  };

  const handleAddCustomized = (
    dish: Dish,
    quantity: number,
    extras: DishExtra[],
    note: string
  ) => {
    const extrasSignature = extras
      .map((e) => e.id)
      .sort()
      .join(',');
    const cartKey =
      extras.length === 0 && !note
        ? `${dish.id}__plain`
        : `${dish.id}__${extrasSignature}__${note}__${Date.now()}`;

    setCart((prev) => {
      if (extras.length === 0 && !note) {
        const existing = prev.find((item) => item.cartItemId === cartKey);
        if (existing) {
          return prev.map((item) =>
            item.cartItemId === cartKey
              ? { ...item, quantity: item.quantity + quantity }
              : item
          );
        }
      }
      return [
        ...prev,
        {
          cartItemId: cartKey,
          dish,
          quantity,
          extras,
          note,
        },
      ];
    });
    showFeedback(dish);
  };

  const handleDecrementPlainDish = (dishId: string) => {
    setCart((prev) => {
      const targetIndex = [...prev]
        .reverse()
        .findIndex((item) => item.dish.id === dishId);
      if (targetIndex === -1) return prev;
      const actualIndex = prev.length - 1 - targetIndex;
      const targetItem = prev[actualIndex];
      if (targetItem.quantity <= 1) {
        return prev.filter((_, idx) => idx !== actualIndex);
      }
      return prev.map((item, idx) =>
        idx === actualIndex ? { ...item, quantity: item.quantity - 1 } : item
      );
    });
  };

  const handleUpdateCartQuantity = (cartItemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartItemId === cartItemId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (cartItemId: string) => {
    setCart((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  };

  const totalItems = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartQuantitiesByDish = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const item of cart) {
      counts[item.dish.id] = (counts[item.dish.id] || 0) + item.quantity;
    }
    return counts;
  }, [cart]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F5F0] text-[#1B2F19]">
      <TopAnnouncementBar lang={lang} />
      <Navbar
        cartCount={totalItems}
        lang={lang}
        onChangeLang={setLang}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <main className="flex-1">
        <Hero3DCarousel
          dishes={DISHES}
          lang={lang}
          onAddToCart={handleQuickAdd}
          onSelectDish={setSelectedDish}
        />

        <MenuSection
          dishes={DISHES}
          lang={lang}
          cartQuantities={cartQuantitiesByDish}
          onAddDish={handleQuickAdd}
          onDecrementDish={handleDecrementPlainDish}
          onSelectDish={setSelectedDish}
          onViewDish3D={setArDish}
        />

        <EditorialBanner lang={lang} />

        <FocacceriaSection lang={lang} />

        <BookingSection lang={lang} />
      </main>

      <Footer lang={lang} />

      <DishDetailModal
        dish={selectedDish}
        lang={lang}
        onClose={() => setSelectedDish(null)}
        onAddCustomized={handleAddCustomized}
        onViewDish3D={setArDish}
      />

      <DishARModal
        dish={arDish}
        lang={lang}
        onClose={() => setArDish(null)}
        onAddToCart={handleQuickAdd}
      />

      <OrderDrawer
        isOpen={isCartOpen}
        lang={lang}
        items={cart}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={() => setCart([])}
      />

      <MobileBottomNav
        cartCount={totalItems}
        lang={lang}
        onChangeLang={setLang}
        onOpenCart={() => setIsCartOpen(true)}
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 md:bottom-5 right-4 md:right-5 z-40 flex items-center gap-2.5 px-4 py-3 rounded-full bg-[#1B2F19] text-[#F6F5F0] text-xs font-semibold shadow-xl border border-[#C6BC95]/30"
        >
          <Check className="w-4 h-4 text-[#C6BC95]" aria-hidden="true" />
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="ml-1 underline underline-offset-4 text-[#C6BC95] hover:text-white cursor-pointer"
          >
            {TRANSLATIONS[lang].toast.viewOrder}
          </button>
        </div>
      )}
    </div>
  );
}
