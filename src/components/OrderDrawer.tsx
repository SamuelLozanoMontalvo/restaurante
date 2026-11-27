import { useState, useEffect, useMemo } from 'react';
import {
  X,
  Plus,
  Minus,
  Trash2,
  CheckCircle2,
  ShoppingBag,
} from 'lucide-react';
import { Dish, DishExtra, formatCOP, buildWhatsAppUrl } from '../data/menuData';
import { Language, TRANSLATIONS } from '../data/translations';
import { WhatsAppIcon } from './WhatsAppIcon';

export interface CartItem {
  cartItemId: string;
  dish: Dish;
  quantity: number;
  extras: DishExtra[];
  note: string;
}

type FulfillmentMode = 'mesa' | 'recoger' | 'domicilio';

interface OrderDrawerProps {
  isOpen: boolean;
  lang: Language;
  items: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (cartItemId: string, delta: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onClearCart: () => void;
}

export function OrderDrawer({
  isOpen,
  lang,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}: OrderDrawerProps) {
  const [mode, setMode] = useState<FulfillmentMode>('domicilio');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<{
    code: string;
    whatsappUrl: string;
    email: string;
  } | null>(null);

  const t = TRANSLATIONS[lang].drawer;

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  const subtotal = items.reduce((sum, item) => {
    const extrasCost = item.extras.reduce((s, ex) => s + ex.price, 0);
    return sum + (item.dish.price + extrasCost) * item.quantity;
  }, 0);

  const deliveryFee = mode === 'domicilio' && items.length > 0 ? 6000 : 0;
  const total = subtotal + deliveryFee;

  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail.trim());

  const isFormValid =
    customerName.trim().length > 0 &&
    customerPhone.trim().length > 0 &&
    isEmailValid &&
    (mode !== 'domicilio' || customerAddress.trim().length > 0);

  const whatsappOrderUrl = useMemo(() => {
    const modeLabel =
      lang === 'en'
        ? mode === 'domicilio'
          ? 'Delivery in Cartagena'
          : mode === 'recoger'
            ? 'Pickup in Bocagrande (Cra. 5 #6-75)'
            : 'Dine-in table'
        : mode === 'domicilio'
          ? 'Domicilio en Cartagena'
          : mode === 'recoger'
            ? 'Recoger en Bocagrande (Cra. 5 #6-75)'
            : 'Consumo en mesa';

    const lines = [
      lang === 'en'
        ? '*New Order — Francook Cocina*'
        : '*Nuevo Pedido — Francook Cocina*',
      '',
      ...items.map((item) => {
        const unitPrice =
          item.dish.price + item.extras.reduce((s, ex) => s + ex.price, 0);
        const itemName = lang === 'en' ? item.dish.nameEn : item.dish.name;
        const extrasText =
          item.extras.length > 0
            ? ` (+ ${item.extras
                .map((e) => (lang === 'en' ? e.labelEn : e.label))
                .join(', ')})`
            : '';
        const noteText = item.note
          ? ` | ${lang === 'en' ? 'Note' : 'Nota'}: ${item.note}`
          : '';
        return `• ${item.quantity}x ${itemName}${extrasText}${noteText} — ${formatCOP(
          unitPrice * item.quantity
        )}`;
      }),
      '',
      `${lang === 'en' ? 'Order type' : 'Modalidad'}: ${modeLabel}`,
      `${lang === 'en' ? 'Name' : 'Nombre'}: ${customerName.trim() || '-'}`,
      `${lang === 'en' ? 'Phone' : 'Teléfono'}: ${customerPhone.trim() || '-'}`,
      `${lang === 'en' ? 'Email' : 'Correo'}: ${customerEmail.trim() || '-'}`,
      ...(mode === 'domicilio'
        ? [
            `${lang === 'en' ? 'Address' : 'Dirección'}: ${
              customerAddress.trim() || '-'
            }`,
          ]
        : []),
      `Subtotal: ${formatCOP(subtotal)}`,
      ...(deliveryFee > 0
        ? [
            `${lang === 'en' ? 'Delivery' : 'Domicilio'}: ${formatCOP(
              deliveryFee
            )}`,
          ]
        : []),
      `*Total: ${formatCOP(total)}*`,
    ];

    return buildWhatsAppUrl(lines.join('\n'));
  }, [
    lang,
    items,
    mode,
    customerName,
    customerPhone,
    customerEmail,
    customerAddress,
    subtotal,
    deliveryFee,
    total,
  ]);

  if (!isOpen) return null;

  const handleCheckoutClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!customerName.trim() || !customerPhone.trim() || !customerEmail.trim()) {
      e.preventDefault();
      setErrorMessage(t.errorMissing);
      return;
    }
    if (!isEmailValid) {
      e.preventDefault();
      setErrorMessage(t.errorEmail);
      return;
    }
    if (mode === 'domicilio' && !customerAddress.trim()) {
      e.preventDefault();
      setErrorMessage(t.errorAddress);
      return;
    }
    setErrorMessage('');
    const orderNum = `FC-${Math.floor(1000 + Math.random() * 9000)}`;
    setConfirmedOrder({
      code: orderNum,
      whatsappUrl: whatsappOrderUrl,
      email: customerEmail.trim(),
    });
    onClearCart();
  };

  const resetAndClose = () => {
    setConfirmedOrder(null);
    setErrorMessage('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1B2F19]/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={t.title}
      onClick={resetAndClose}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md h-full bg-[#F6F5F0] text-[#1B2F19] border-l border-[#DAD3BA] flex flex-col shadow-2xl"
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#DAD3BA] flex items-center justify-between gap-4">
          <h2 className="font-display text-2xl font-bold text-[#1B2F19]">
            {t.title}
          </h2>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label={t.closeAria}
            className="w-9 h-9 rounded-full border border-[#DAD3BA] bg-white text-[#1B2F19] flex items-center justify-center hover:bg-[#1B2F19] hover:text-[#F6F5F0] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {confirmedOrder ? (
            <div className="py-10 text-center">
              <div className="w-14 h-14 mx-auto rounded-full bg-[#1B2F19] text-[#C6BC95] flex items-center justify-center">
                <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
              </div>
              <p className="mt-4 text-xs font-semibold text-[#1B2F19]/65">
                {t.refPrefix} {confirmedOrder.code}
              </p>
              <h3 className="mt-1 font-display text-2xl font-bold text-[#1B2F19]">
                {t.sentTitle}
              </h3>
              <p className="mt-3 text-sm text-[#1B2F19]/75 leading-relaxed">
                {t.sentBody1}{' '}
                <span className="font-semibold text-[#1B2F19]">
                  {confirmedOrder.email}
                </span>
                .
              </p>
              <div className="mt-6 flex flex-col gap-3">
                <a
                  href={confirmedOrder.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#1B2F19] text-[#F6F5F0] text-sm font-semibold hover:bg-[#294426] transition-colors"
                >
                  <WhatsAppIcon className="w-4 h-4 shrink-0" />
                  <span>{t.openWaChat}</span>
                </a>
                <button
                  type="button"
                  onClick={resetAndClose}
                  className="px-6 py-2.5 rounded-full border border-[#1B2F19]/25 text-[#1B2F19] text-sm font-semibold hover:bg-[#ECE8D9] transition-colors cursor-pointer"
                >
                  {t.backToMenu}
                </button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="py-14 text-center">
              <div className="w-12 h-12 mx-auto rounded-full bg-[#ECE8D9] text-[#1B2F19]/70 flex items-center justify-center">
                <ShoppingBag className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-display text-xl font-bold text-[#1B2F19]">
                {t.emptyTitle}
              </h3>
              <p className="mt-2 text-sm text-[#1B2F19]/70 max-w-xs mx-auto">
                {t.emptySubtitle}
              </p>
              <div className="mt-6 flex flex-col items-center gap-3">
                <a
                  href="#menu"
                  onClick={onClose}
                  className="inline-flex px-5 py-2.5 rounded-full bg-[#1B2F19] text-[#F6F5F0] text-sm font-semibold hover:bg-[#294426] transition-colors"
                >
                  {t.goToMenu}
                </a>
                <a
                  href={buildWhatsAppUrl(t.directWaMsg)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-xs font-semibold text-[#1B2F19] underline underline-offset-4 hover:text-[#294426]"
                >
                  <WhatsAppIcon className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.writeDirectWa}</span>
                </a>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div>
                <p className="text-xs font-semibold text-[#1B2F19]/70 mb-2">
                  {t.deliveryModeLabel}
                </p>
                <div className="grid grid-cols-3 gap-1 p-1 bg-[#ECE8D9] rounded-xl">
                  {(
                    [
                      { id: 'domicilio', label: t.modes.domicilio },
                      { id: 'recoger', label: t.modes.recoger },
                      { id: 'mesa', label: t.modes.mesa },
                    ] as const
                  ).map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setMode(option.id)}
                      className={`py-2 px-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                        mode === option.id
                          ? 'bg-[#1B2F19] text-[#F6F5F0]'
                          : 'text-[#1B2F19]/75 hover:text-[#1B2F19]'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              <ul className="divide-y divide-[#DAD3BA]">
                {items.map((item) => {
                  const unitPrice =
                    item.dish.price +
                    item.extras.reduce((sum, ex) => sum + ex.price, 0);
                  const itemName =
                    lang === 'en' ? item.dish.nameEn : item.dish.name;
                  return (
                    <li key={item.cartItemId} className="py-4 flex gap-3.5">
                      <img
                        src={item.dish.image}
                        alt={itemName}
                        referrerPolicy="no-referrer"
                        className="w-16 h-16 rounded-xl object-cover shrink-0 bg-[#ECE8D9]"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-display text-base font-bold text-[#1B2F19] truncate">
                            {itemName}
                          </h4>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.cartItemId)}
                            aria-label={`${t.removePrefix} ${itemName}`}
                            className="text-[#1B2F19]/45 hover:text-[#1B2F19] cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>

                        {item.extras.length > 0 && (
                          <p className="mt-0.5 text-xs text-[#1B2F19]/70">
                            {item.extras
                              .map((e) => (lang === 'en' ? e.labelEn : e.label))
                              .join(' · ')}
                          </p>
                        )}
                        {item.note && (
                          <p className="mt-0.5 text-xs italic text-[#1B2F19]/65">
                            {t.notePrefix} {item.note}
                          </p>
                        )}

                        <div className="mt-2.5 flex items-center justify-between gap-2">
                          <div className="inline-flex items-center gap-1.5 bg-[#ECE8D9] rounded-full p-0.5">
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(item.cartItemId, -1)}
                              aria-label="-"
                              className="w-7 h-7 rounded-full bg-white text-[#1B2F19] flex items-center justify-center hover:bg-[#1B2F19] hover:text-[#F6F5F0] transition-colors cursor-pointer"
                            >
                              <Minus className="w-3 h-3" aria-hidden="true" />
                            </button>
                            <span className="px-2 text-xs font-bold tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(item.cartItemId, 1)}
                              aria-label="+"
                              className="w-7 h-7 rounded-full bg-white text-[#1B2F19] flex items-center justify-center hover:bg-[#1B2F19] hover:text-[#F6F5F0] transition-colors cursor-pointer"
                            >
                              <Plus className="w-3 h-3" aria-hidden="true" />
                            </button>
                          </div>

                          <span className="text-sm font-bold tabular-nums text-[#1B2F19]">
                            {formatCOP(unitPrice * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div className="pt-4 border-t border-[#DAD3BA] space-y-3">
                <p className="text-xs font-semibold text-[#1B2F19]/70">
                  {t.detailsLabel}
                </p>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => {
                    setCustomerName(e.target.value);
                    if (errorMessage) setErrorMessage('');
                  }}
                  placeholder={t.namePlaceholder}
                  aria-label={t.namePlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#DAD3BA] text-sm text-[#1B2F19] placeholder:text-[#1B2F19]/45 focus:outline-none focus:border-[#1B2F19]"
                />
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => {
                    setCustomerPhone(e.target.value);
                    if (errorMessage) setErrorMessage('');
                  }}
                  placeholder={t.phonePlaceholder}
                  aria-label={t.phonePlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#DAD3BA] text-sm text-[#1B2F19] placeholder:text-[#1B2F19]/45 focus:outline-none focus:border-[#1B2F19]"
                />
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => {
                    setCustomerEmail(e.target.value);
                    if (errorMessage) setErrorMessage('');
                  }}
                  placeholder={t.emailPlaceholder}
                  aria-label={t.emailPlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#DAD3BA] text-sm text-[#1B2F19] placeholder:text-[#1B2F19]/45 focus:outline-none focus:border-[#1B2F19]"
                />
                {mode === 'domicilio' && (
                  <input
                    type="text"
                    value={customerAddress}
                    onChange={(e) => {
                      setCustomerAddress(e.target.value);
                      if (errorMessage) setErrorMessage('');
                    }}
                    placeholder={t.addressPlaceholder}
                    aria-label={t.addressPlaceholder}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#DAD3BA] text-sm text-[#1B2F19] placeholder:text-[#1B2F19]/45 focus:outline-none focus:border-[#1B2F19]"
                  />
                )}
                {errorMessage && (
                  <p role="alert" className="text-xs font-medium text-red-700">
                    {errorMessage}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {items.length > 0 && !confirmedOrder && (
          <div className="px-6 py-5 bg-white border-t border-[#DAD3BA] space-y-3">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#1B2F19]/75">
                <span>{t.subtotal}</span>
                <span className="tabular-nums font-medium">{formatCOP(subtotal)}</span>
              </div>
              {deliveryFee > 0 && (
                <div className="flex justify-between text-[#1B2F19]/75">
                  <span>{t.deliveryFee}</span>
                  <span className="tabular-nums font-medium">
                    {formatCOP(deliveryFee)}
                  </span>
                </div>
              )}
              <div className="pt-2 border-t border-[#ECE8D9] flex justify-between text-base font-bold text-[#1B2F19]">
                <span>{t.total}</span>
                <span className="tabular-nums">{formatCOP(total)}</span>
              </div>
            </div>

            <a
              href={isFormValid ? whatsappOrderUrl : '#checkout'}
              target={isFormValid ? '_blank' : undefined}
              rel={isFormValid ? 'noopener noreferrer' : undefined}
              onClick={handleCheckoutClick}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-full bg-[#1B2F19] text-[#F6F5F0] text-sm font-semibold hover:bg-[#294426] transition-colors cursor-pointer"
            >
              <WhatsAppIcon className="w-4 h-4 shrink-0" />
              <span>{t.submitWa}</span>
            </a>
          </div>
        )}
      </aside>
    </div>
  );
}
