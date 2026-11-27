import { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { CheckCircle2, Calendar, Clock } from 'lucide-react';
import { buildWhatsAppUrl } from '../data/menuData';
import { Language, TRANSLATIONS } from '../data/translations';
import { WhatsAppIcon } from './WhatsAppIcon';

export function BookingSection({ lang }: { lang: Language }) {
  const todayIso = useMemo(() => new Date().toISOString().split('T')[0], []);
  const [guestName, setGuestName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [guestCount, setGuestCount] = useState('2');
  const [reserveDate, setReserveDate] = useState(todayIso);
  const [reserveTime, setReserveTime] = useState('13:00');
  const [formError, setFormError] = useState('');
  const [confirmedReservationUrl, setConfirmedReservationUrl] = useState<
    string | null
  >(null);
  const shouldReduceMotion = useReducedMotion();

  const t = TRANSLATIONS[lang].booking;
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const isFormValid =
    guestName.trim().length > 0 &&
    phone.trim().length > 0 &&
    isEmailValid &&
    reserveDate.trim().length > 0 &&
    reserveTime.trim().length > 0;

  const formattedDate = useMemo(() => {
    if (!reserveDate) return '';
    const [year, month, day] = reserveDate.split('-');
    return `${day}/${month}/${year}`;
  }, [reserveDate]);

  const whatsappReservationUrl = useMemo(() => {
    const peopleLabel =
      lang === 'en'
        ? guestCount === '1'
          ? '1 guest'
          : `${guestCount} guests`
        : guestCount === '1'
          ? '1 persona'
          : `${guestCount} personas`;

    const lines =
      lang === 'en'
        ? [
            '*Table Reservation Request — Francook Cocina*',
            '',
            `Name: ${guestName.trim() || '-'}`,
            `WhatsApp: ${phone.trim() || '-'}`,
            `Confirmation Email: ${email.trim() || '-'}`,
            `Guests: ${peopleLabel}`,
            `Date: ${formattedDate || reserveDate}`,
            `Time: ${reserveTime}`,
            '',
            'Thank you! Looking forward to confirming my table in Bocagrande.',
          ]
        : [
            '*Solicitud de Reserva — Francook Cocina*',
            '',
            `Nombre: ${guestName.trim() || '-'}`,
            `WhatsApp: ${phone.trim() || '-'}`,
            `Correo para confirmación: ${email.trim() || '-'}`,
            `Personas: ${peopleLabel}`,
            `Fecha: ${formattedDate || reserveDate}`,
            `Hora: ${reserveTime}`,
            '',
            '¡Gracias! Quedo atento a la confirmación de mi mesa en Bocagrande.',
          ];
    return buildWhatsAppUrl(lines.join('\n'));
  }, [
    lang,
    guestName,
    phone,
    email,
    guestCount,
    formattedDate,
    reserveDate,
    reserveTime,
  ]);

  const handleReserveClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (
      !guestName.trim() ||
      !phone.trim() ||
      !email.trim() ||
      !reserveDate.trim() ||
      !reserveTime.trim()
    ) {
      e.preventDefault();
      setFormError(t.errorMissing);
      return;
    }
    if (!isEmailValid) {
      e.preventDefault();
      setFormError(t.errorEmail);
      return;
    }
    setFormError('');
    setConfirmedReservationUrl(whatsappReservationUrl);
  };

  return (
    <section
      id="reservas"
      className="w-full bg-[#F6F5F0] text-[#1B2F19] border-t border-[#DAD3BA]"
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 items-stretch min-h-[680px]">
        {/* Left 50%: Francook Cartagena Table Photography */}
        <div className="relative min-h-[380px] lg:min-h-[700px] overflow-hidden bg-[#1B2F19]">
          <img
            src="/src/assets/images/booking_mesa_francook_1795711695036.jpg"
            alt={t.imgAlt}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#111E10]/85 via-[#111E10]/20 to-transparent"
          />
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.58, ease: [0.22, 1, 0.36, 1] }}
            className="absolute bottom-0 left-0 right-0 p-7 sm:p-10 lg:p-12"
          >
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#C6BC95]">
              {t.leftKicker}
            </p>
            <h2 className="mt-2 font-display text-5xl sm:text-6xl lg:text-[4.25rem] font-black tracking-tight leading-none text-[#F6F5F0] uppercase">
              {t.leftTitle}
            </h2>
          </motion.div>
        </div>

        {/* Right 50%: Titled Reservation Form */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.18 }}
          transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="bg-[#F6F5F0] px-6 py-12 sm:px-12 lg:px-16 xl:px-20 flex flex-col justify-center"
        >
          {confirmedReservationUrl ? (
            <div className="max-w-lg mx-auto w-full py-10 px-6 text-center bg-white rounded-2xl border border-[#DAD3BA]">
              <CheckCircle2
                className="w-10 h-10 mx-auto text-[#1B2F19]"
                aria-hidden="true"
              />
              <h3 className="mt-4 font-display text-2xl font-bold text-[#1B2F19]">
                {t.confirmedTitle}
              </h3>
              <p className="mt-2 text-sm text-[#1B2F19]/75 leading-relaxed">
                {t.confirmedText1} {guestCount} {t.confirmedText2}{' '}
                {formattedDate} {t.confirmedText3} {reserveTime}. {t.confirmedText4}{' '}
                <span className="font-semibold text-[#1B2F19]">{email}</span>.
              </p>
              <div className="mt-6 flex flex-col items-center gap-3">
                <a
                  href={confirmedReservationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#1B2F19] text-[#F6F5F0] text-xs font-semibold uppercase tracking-wider hover:bg-[#294426] transition-colors"
                >
                  <WhatsAppIcon className="w-4 h-4 shrink-0" />
                  <span>{t.openWhatsApp}</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmedReservationUrl(null);
                    setGuestName('');
                    setPhone('');
                    setEmail('');
                  }}
                  className="text-xs font-semibold text-[#1B2F19]/75 underline underline-offset-4 hover:text-[#1B2F19] cursor-pointer"
                >
                  {t.makeAnother}
                </button>
              </div>
            </div>
          ) : (
            <div className="max-w-lg mx-auto w-full">
              <div className="mb-7">
                <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#1B2F19]/65">
                  {t.hoursKicker}
                </p>
                <h3 className="mt-1.5 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#1B2F19]">
                  {t.formTitle}
                </h3>
                <p className="mt-2 text-sm text-[#1B2F19]/75 leading-relaxed">
                  {t.formSubtitle}
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="booking-name"
                    className="block text-[11px] font-bold tracking-[0.12em] uppercase text-[#1B2F19] mb-1.5"
                  >
                    {t.nameLabel}
                  </label>
                  <input
                    id="booking-name"
                    type="text"
                    value={guestName}
                    onChange={(e) => {
                      setGuestName(e.target.value);
                      if (formError) setFormError('');
                    }}
                    placeholder={t.namePlaceholder}
                    className="w-full px-4 py-3 rounded-md bg-[#ECE8D9] border border-transparent text-sm text-[#1B2F19] placeholder:text-[#1B2F19]/45 focus:outline-none focus:bg-white focus:border-[#1B2F19] transition-colors"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="booking-phone"
                      className="block text-[11px] font-bold tracking-[0.12em] uppercase text-[#1B2F19] mb-1.5"
                    >
                      {t.phoneLabel}
                    </label>
                    <input
                      id="booking-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (formError) setFormError('');
                      }}
                      placeholder={t.phonePlaceholder}
                      className="w-full px-4 py-3 rounded-md bg-[#ECE8D9] border border-transparent text-sm text-[#1B2F19] placeholder:text-[#1B2F19]/45 focus:outline-none focus:bg-white focus:border-[#1B2F19] transition-colors"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="booking-email"
                      className="block text-[11px] font-bold tracking-[0.12em] uppercase text-[#1B2F19] mb-1.5"
                    >
                      {t.emailLabel}
                    </label>
                    <input
                      id="booking-email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (formError) setFormError('');
                      }}
                      placeholder={t.emailPlaceholder}
                      className="w-full px-4 py-3 rounded-md bg-[#ECE8D9] border border-transparent text-sm text-[#1B2F19] placeholder:text-[#1B2F19]/45 focus:outline-none focus:bg-white focus:border-[#1B2F19] transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="booking-guests"
                    className="block text-[11px] font-bold tracking-[0.12em] uppercase text-[#1B2F19] mb-1.5"
                  >
                    {t.guestsLabel}
                  </label>
                  <select
                    id="booking-guests"
                    value={guestCount}
                    onChange={(e) => setGuestCount(e.target.value)}
                    className="w-full px-4 py-3 rounded-md bg-[#ECE8D9] border border-transparent text-sm text-[#1B2F19] focus:outline-none focus:bg-white focus:border-[#1B2F19] transition-colors cursor-pointer"
                  >
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                    <option value="4">4</option>
                    <option value="5">5</option>
                    <option value="6+">{t.guestsSixPlus}</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="booking-date"
                      className="flex items-center gap-1.5 text-[11px] font-bold tracking-[0.12em] uppercase text-[#1B2F19] mb-1.5"
                    >
                      <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t.dateLabel}</span>
                    </label>
                    <input
                      id="booking-date"
                      type="date"
                      min={todayIso}
                      value={reserveDate}
                      onChange={(e) => {
                        setReserveDate(e.target.value);
                        if (formError) setFormError('');
                      }}
                      className="w-full px-4 py-3 rounded-md bg-[#ECE8D9] border border-transparent text-sm text-[#1B2F19] tabular-nums focus:outline-none focus:bg-white focus:border-[#1B2F19] transition-colors cursor-pointer"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="booking-time"
                      className="flex items-center gap-1.5 text-[11px] font-bold tracking-[0.12em] uppercase text-[#1B2F19] mb-1.5"
                    >
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t.timeLabel}</span>
                    </label>
                    <input
                      id="booking-time"
                      type="time"
                      min="11:30"
                      max="21:30"
                      value={reserveTime}
                      onChange={(e) => {
                        setReserveTime(e.target.value);
                        if (formError) setFormError('');
                      }}
                      className="w-full px-4 py-3 rounded-md bg-[#ECE8D9] border border-transparent text-sm text-[#1B2F19] tabular-nums focus:outline-none focus:bg-white focus:border-[#1B2F19] transition-colors cursor-pointer"
                    />
                  </div>
                </div>

                {formError && (
                  <p role="alert" className="text-xs font-medium text-red-700">
                    {formError}
                  </p>
                )}

                <a
                  href={isFormValid ? whatsappReservationUrl : '#reservas'}
                  target={isFormValid ? '_blank' : undefined}
                  rel={isFormValid ? 'noopener noreferrer' : undefined}
                  onClick={handleReserveClick}
                  className="w-full inline-flex items-center justify-center gap-2.5 py-3.5 px-6 rounded-md bg-[#1B2F19] text-[#F6F5F0] text-xs font-bold tracking-[0.14em] uppercase hover:bg-[#294426] transition-colors cursor-pointer"
                >
                  <WhatsAppIcon className="w-4 h-4 shrink-0" />
                  <span>{t.submitCta}</span>
                </a>

                <p className="text-[11px] text-[#1B2F19]/65 leading-relaxed">
                  {t.consentNote}
                </p>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
}
