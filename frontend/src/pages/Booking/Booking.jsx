import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import PageHeader from '../../components/layout/PageHeader/PageHeader.jsx';
import Section from '../../components/ui/Section/Section.jsx';
import Badge from '../../components/ui/Badge/Badge.jsx';
import Button from '../../components/ui/Button/Button.jsx';
import Field from '../../components/ui/Field/Field.jsx';
import Input from '../../components/ui/Input/Input.jsx';
import Textarea from '../../components/ui/Textarea/Textarea.jsx';
import Icon from '../../components/ui/Icon/Icon.jsx';
import Seo from '../../components/Seo/Seo.jsx';
import { siteConfig } from '../../config/site.js';
import {
  createBooking,
  fetchAvailableSlots,
  fetchBookingCatalog,
} from '../../services/api/booking.js';
import { formatCop } from '../../services/api/payment.js';
import { trackCta, trackEvent } from '../../services/api/analytics.js';
import './Booking.css';

const FALLBACK_SERVICES = [
  {
    slug: 'discovery-call',
    name: 'Discovery Call',
    category: 'discovery',
    modality: 'single',
    modalityLabel: 'Sesión gratuita',
    sessionsCount: 1,
    durationMinutes: 30,
    priceCop: 0,
    originalPriceCop: null,
    currency: 'COP',
    paymentRequired: false,
    badge: 'Gratuita · 30 min',
    description:
      'Conversación inicial para entender tu contexto, resolver dudas clave y definir si y cómo podemos ayudarte.',
  },
  {
    slug: 'consultoria',
    name: 'Consultoría Tecnológica — Sesión 1:1',
    category: 'consultoria',
    modality: 'single',
    modalityLabel: 'Sesión individual',
    sessionsCount: 1,
    durationMinutes: 60,
    priceCop: 180000,
    originalPriceCop: null,
    currency: 'COP',
    paymentRequired: true,
    badge: 'Sesión 1:1 · 60 min',
    description:
      'Sesión enfocada en analizar un reto técnico, arquitectura, automatización o estrategia de IA para tu proyecto.',
  },
  {
    slug: 'consultoria-pack-3',
    name: 'Consultoría Tecnológica — Pack 3 sesiones',
    category: 'consultoria',
    modality: 'package',
    modalityLabel: 'Paquete · Ahorras $60.000',
    sessionsCount: 3,
    durationMinutes: 60,
    priceCop: 480000,
    originalPriceCop: 540000,
    currency: 'COP',
    paymentRequired: true,
    badge: 'Pack 3 × 60 min',
    description:
      'Acompañamiento técnico en 3 sesiones: diagnóstico, arquitectura/plan de acción y revisión de avances. Agendas tu 1ª sesión al reservar.',
  },
  {
    slug: 'mentoria',
    name: 'Mentoría Tecnológica — Sesión 1:1',
    category: 'mentoria',
    modality: 'single',
    modalityLabel: 'Sesión individual',
    sessionsCount: 1,
    durationMinutes: 60,
    priceCop: 120000,
    originalPriceCop: null,
    currency: 'COP',
    paymentRequired: true,
    badge: 'Sesión 1:1 · 60 min',
    description:
      'Sesión práctica 1 a 1 sobre desarrollo web, React, Node.js, APIs, bases de datos o implementación de IA.',
  },
  {
    slug: 'mentoria-programa-4',
    name: 'Mentoría Tecnológica — Programa 4 sesiones',
    category: 'mentoria',
    modality: 'package',
    modalityLabel: 'Programa · Ahorras $60.000',
    sessionsCount: 4,
    durationMinutes: 60,
    priceCop: 420000,
    originalPriceCop: 480000,
    currency: 'COP',
    paymentRequired: true,
    badge: 'Programa 4 × 60 min',
    description:
      'Programa guiado de 4 sesiones con plan personalizado, revisión de código o arquitectura y metas semanales. Agendas tu 1ª sesión al reservar.',
  },
];

const WEEKDAY_LABELS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const MONTH_LABELS = [
  'Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun',
  'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic',
];

function getNextBusinessDays(count = 10) {
  const days = [];
  const bogotaNow = new Date(Date.now() - 5 * 60 * 60 * 1000);
  const cursor = new Date(
    Date.UTC(bogotaNow.getUTCFullYear(), bogotaNow.getUTCMonth(), bogotaNow.getUTCDate())
  );

  while (days.length < count) {
    const dow = cursor.getUTCDay();
    if (dow >= 1 && dow <= 5) {
      const y = cursor.getUTCFullYear();
      const m = cursor.getUTCMonth();
      const d = cursor.getUTCDate();
      const value = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      days.push({
        value,
        dayName: WEEKDAY_LABELS[dow],
        dayNum: d,
        month: MONTH_LABELS[m],
      });
    }
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return days;
}

export default function Booking() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const quickDays = useMemo(() => getNextBusinessDays(10), []);

  const [services, setServices] = useState(FALLBACK_SERVICES);
  const [gateway, setGateway] = useState(null);
  const [serviceSlug, setServiceSlug] = useState('discovery-call');
  const [selectedDate, setSelectedDate] = useState(quickDays[0]?.value || '');
  const [slots, setSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotsError, setSlotsError] = useState('');
  const [isWeekend, setIsWeekend] = useState(false);
  const [timeSlot, setTimeSlot] = useState('');

  const [form, setForm] = useState({ name: '', email: '', company: '', notes: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [confirmed, setConfirmed] = useState(null);

  useEffect(() => {
    const param = searchParams.get('service');
    if (param && services.some((s) => s.slug === param)) {
      setServiceSlug(param);
    }
  }, [searchParams, services]);

  useEffect(() => {
    fetchBookingCatalog()
      .then((catalog) => {
        if (catalog?.services?.length) {
          setServices(catalog.services);
        }
        if (catalog?.gateway) {
          setGateway(catalog.gateway);
        }
      })
      .catch(() => {
        // Mantiene catálogo fallback si la red tarda.
      });
  }, []);

  useEffect(() => {
    if (!selectedDate) return;
    let active = true;
    setSlotsLoading(true);
    setSlotsError('');
    setTimeSlot('');

    fetchAvailableSlots(selectedDate)
      .then((res) => {
        if (!active) return;
        setIsWeekend(Boolean(res.isWeekend));
        setSlots(res.slots || []);
      })
      .catch((err) => {
        if (!active) return;
        setSlots([]);
        setSlotsError(err?.message || 'No se pudo cargar la disponibilidad.');
      })
      .finally(() => {
        if (active) setSlotsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedDate]);

  const currentService =
    services.find((s) => s.slug === serviceSlug) || services[0];

  const isPaidService = Boolean(currentService?.paymentRequired && currentService?.priceCop > 0);

  const handleFieldChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!timeSlot) nextErrors.timeSlot = 'Selecciona un horario disponible.';
    if (!form.name.trim()) nextErrors.name = 'Ingresa tu nombre.';
    if (!form.email.trim()) {
      nextErrors.email = 'Ingresa tu correo.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      nextErrors.email = 'Ingresa un correo válido.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    setSubmitError('');

    try {
      const booking = await createBooking({
        serviceSlug,
        date: selectedDate,
        timeSlot,
        ...form,
      });

      if (booking.paymentRequired && booking.checkout?.checkoutUrl) {
        trackEvent('checkout_started', { path: '/booking', label: serviceSlug });

        if (booking.checkout.provider === 'demo') {
          navigate(
            `/booking/result?reference=${encodeURIComponent(booking.order.reference)}&demo=1`
          );
          return;
        }

        // Pasarela externa Wompi (tarjetas, PSE, Nequi, Bancolombia)
        window.location.assign(booking.checkout.checkoutUrl);
        return;
      }

      trackEvent('booking_created', { path: '/booking', label: serviceSlug });
      setConfirmed(booking);
    } catch (err) {
      setSubmitError(err?.message || 'No se pudo completar la reserva.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetBooking = () => {
    setConfirmed(null);
    setTimeSlot('');
    setForm({ name: '', email: '', company: '', notes: '' });
    setSubmitError('');
  };

  return (
    <>
      <Seo
        title="Agendar y pagar sesión"
        description="Agenda una Discovery Call gratuita o reserva y paga en línea tu Consultoría Tecnológica o Mentoría con Tecnianova (sesión individual o paquetes)."
        path="/booking"
      />
      <PageHeader
        eyebrow="Agenda y pagos en línea"
        title="Reserva tu sesión con Tecnianova"
        description="Discovery Call gratuita de 30 min o sesiones y paquetes de Consultoría y Mentoría con pago seguro en línea (COP)."
      />

      <Section tone="light">
        {confirmed ? (
          <div className="booking-confirm">
            <div className="booking-confirm__icon">
              <Icon name="check-circle" size={34} />
            </div>
            <h2 className="booking-confirm__title">¡Tu reserva gratuita fue registrada!</h2>
            <p className="booking-confirm__text">
              Enviamos un correo de confirmación a <strong>{confirmed.email}</strong>. Pronto
              recibirás el enlace de la videollamada antes de la sesión.
            </p>

            <div className="booking-confirm__summary">
              <div>
                <span>Servicio</span>
                <strong>
                  {confirmed.serviceName} ({confirmed.durationMinutes} min)
                </strong>
              </div>
              <div>
                <span>Valor</span>
                <strong>Gratuita</strong>
              </div>
              <div>
                <span>Fecha</span>
                <strong>{confirmed.date}</strong>
              </div>
              <div>
                <span>Horario</span>
                <strong>{confirmed.timeSlot} (Hora Colombia, UTC-5)</strong>
              </div>
            </div>

            <div className="booking-confirm__actions">
              <Button
                href={confirmed.calendarUrl}
                target="_blank"
                rel="noreferrer"
                variant="primary"
                size="lg"
                onClick={() => trackCta('booking_add_google_calendar', '/booking')}
              >
                <Icon name="calendar" size={18} />
                Agregar a Google Calendar
              </Button>
              <Button
                href={`${siteConfig.whatsappLink}?text=${encodeURIComponent(
                  `Hola TECNIANOVA, acabo de reservar ${confirmed.serviceName} para el ${confirmed.date} a las ${confirmed.timeSlot} (hora Colombia).`
                )}`}
                target="_blank"
                rel="noreferrer"
                variant="secondary"
                size="lg"
                onClick={() => trackCta('booking_confirm_whatsapp', '/booking')}
              >
                <Icon name="message-circle" size={18} />
                Confirmar por WhatsApp
              </Button>
            </div>

            <button type="button" className="booking-confirm__again" onClick={resetBooking}>
              Agendar otra sesión
            </button>
          </div>
        ) : (
          <div className="booking__layout">
            <div className="booking__main">
              {/* Paso 1: Servicio y modalidad */}
              <div className="booking__step">
                <div className="booking__step-header">
                  <span className="booking__step-num">1</span>
                  <h2 className="booking__step-title">Selecciona servicio y modalidad</h2>
                </div>
                <div className="booking__services">
                  {services.map((service) => {
                    const active = service.slug === serviceSlug;
                    const isFree = !service.paymentRequired || service.priceCop <= 0;
                    return (
                      <button
                        key={service.slug}
                        type="button"
                        className={`booking-service${active ? ' booking-service--active' : ''}`}
                        onClick={() => setServiceSlug(service.slug)}
                      >
                        <div className="booking-service__top">
                          <div className="booking-service__title-wrap">
                            <strong>{service.name}</strong>
                            <div className="booking-service__badges">
                              <Badge tone={active ? 'primary' : 'neutral'}>{service.badge}</Badge>
                              {service.modality === 'package' && (
                                <Badge tone="accent">{service.modalityLabel}</Badge>
                              )}
                            </div>
                          </div>
                          <div className="booking-service__pricing">
                            {service.originalPriceCop && (
                              <span className="booking-service__old-price">
                                {formatCop(service.originalPriceCop)}
                              </span>
                            )}
                            <span
                              className={`booking-service__price${
                                isFree ? ' booking-service__price--free' : ''
                              }`}
                            >
                              {formatCop(service.priceCop)}
                            </span>
                          </div>
                        </div>
                        <p>{service.description}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Paso 2: Fecha */}
              <div className="booking__step">
                <div className="booking__step-header">
                  <span className="booking__step-num">2</span>
                  <h2 className="booking__step-title">
                    {currentService?.sessionsCount > 1
                      ? 'Elige la fecha de tu 1ª sesión (lunes a viernes)'
                      : 'Elige la fecha (lunes a viernes)'}
                  </h2>
                </div>
                <div className="booking__dates">
                  {quickDays.map((day) => {
                    const active = day.value === selectedDate;
                    return (
                      <button
                        key={day.value}
                        type="button"
                        className={`booking-date${active ? ' booking-date--active' : ''}`}
                        onClick={() => setSelectedDate(day.value)}
                      >
                        <span className="booking-date__dow">{day.dayName}</span>
                        <strong className="booking-date__num">{day.dayNum}</strong>
                        <span className="booking-date__month">{day.month}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="booking__date-picker">
                  <label htmlFor="custom-date">¿Buscas otra fecha?</label>
                  <input
                    id="custom-date"
                    type="date"
                    value={selectedDate}
                    min={quickDays[0]?.value}
                    onChange={(e) => setSelectedDate(e.target.value)}
                  />
                </div>
              </div>

              {/* Paso 3: Horario */}
              <div className="booking__step">
                <div className="booking__step-header">
                  <span className="booking__step-num">3</span>
                  <h2 className="booking__step-title">Selecciona el horario (Hora Colombia, UTC-5)</h2>
                </div>

                {slotsLoading ? (
                  <p className="booking__hint">Consultando horarios disponibles…</p>
                ) : slotsError ? (
                  <p className="booking__error">{slotsError}</p>
                ) : isWeekend ? (
                  <p className="booking__hint">
                    La agenda atiende de lunes a viernes. Selecciona un día hábil.
                  </p>
                ) : (
                  <div className="booking__slots">
                    {slots.map((slot) => {
                      const active = timeSlot === slot.time;
                      return (
                        <button
                          key={slot.time}
                          type="button"
                          disabled={!slot.available}
                          className={`booking-slot${active ? ' booking-slot--active' : ''}`}
                          onClick={() => {
                            setTimeSlot(slot.time);
                            setErrors((prev) => ({ ...prev, timeSlot: undefined }));
                          }}
                        >
                          {slot.time}
                        </button>
                      );
                    })}
                  </div>
                )}
                {errors.timeSlot && <p className="booking__error">{errors.timeSlot}</p>}
              </div>

              {/* Paso 4: Datos y pago */}
              <form className="booking__step booking__form" onSubmit={handleSubmit} noValidate>
                <div className="booking__step-header">
                  <span className="booking__step-num">4</span>
                  <h2 className="booking__step-title">
                    {isPaidService
                      ? 'Tus datos para la reserva y recibo de pago'
                      : 'Tus datos para la confirmación'}
                  </h2>
                </div>

                <div className="booking__row">
                  <Field label="Nombre completo" htmlFor="booking-name" required error={errors.name}>
                    <Input
                      id="booking-name"
                      name="name"
                      placeholder="Tu nombre"
                      value={form.name}
                      onChange={handleFieldChange}
                      invalid={Boolean(errors.name)}
                    />
                  </Field>
                  <Field label="Email" htmlFor="booking-email" required error={errors.email}>
                    <Input
                      id="booking-email"
                      name="email"
                      type="email"
                      placeholder="tucorreo@empresa.com"
                      value={form.email}
                      onChange={handleFieldChange}
                      invalid={Boolean(errors.email)}
                    />
                  </Field>
                </div>

                <Field label="Empresa o proyecto (opcional)" htmlFor="booking-company">
                  <Input
                    id="booking-company"
                    name="company"
                    placeholder="Nombre de tu empresa o proyecto"
                    value={form.company}
                    onChange={handleFieldChange}
                  />
                </Field>

                <Field
                  label="¿Qué te gustaría revisar en la sesión? (opcional)"
                  htmlFor="booking-notes"
                >
                  <Textarea
                    id="booking-notes"
                    name="notes"
                    placeholder="Cuéntanos brevemente tu contexto para preparar mejor la reunión…"
                    value={form.notes}
                    onChange={handleFieldChange}
                  />
                </Field>

                <Button type="submit" variant="primary" size="lg" disabled={submitting}>
                  <Icon name={isPaidService ? 'credit-card' : 'calendar'} size={18} />
                  {submitting
                    ? isPaidService
                      ? 'Preparando checkout seguro…'
                      : 'Confirmando reserva…'
                    : isPaidService
                      ? `Reservar y pagar ${formatCop(currentService?.priceCop)}`
                      : 'Confirmar Discovery Call gratuita'}
                </Button>

                {isPaidService && (
                  <p className="booking__payment-footnote">
                    <Icon name="shield" size={15} />
                    {gateway?.demoEnabled
                      ? 'Modo pruebas local activo: podrás simular la confirmación criptográfica de Wompi en el siguiente paso.'
                      : 'Serás redirigido al checkout seguro de Wompi (Tarjeta, PSE, Nequi y Bancolombia). Tu reserva se confirma automáticamente al aprobarse el pago.'}
                  </p>
                )}

                {submitError && (
                  <p className="booking__error" role="alert">
                    {submitError}
                  </p>
                )}
              </form>
            </div>

            <aside className="booking__summary">
              <h3>Resumen de tu reserva</h3>
              <dl className="booking__summary-list">
                <div>
                  <dt>Servicio</dt>
                  <dd>{currentService?.name}</dd>
                </div>
                <div>
                  <dt>Modalidad</dt>
                  <dd>
                    {currentService?.sessionsCount > 1
                      ? `${currentService.sessionsCount} sesiones × ${currentService.durationMinutes} min`
                      : `1 sesión · ${currentService?.durationMinutes} min`}
                  </dd>
                </div>
                <div>
                  <dt>Fecha {currentService?.sessionsCount > 1 ? '(1ª sesión)' : ''}</dt>
                  <dd>{selectedDate || 'Por seleccionar'}</dd>
                </div>
                <div>
                  <dt>Horario</dt>
                  <dd>{timeSlot ? `${timeSlot} (UTC-5)` : 'Por seleccionar'}</dd>
                </div>
                <div className="booking__summary-total">
                  <dt>Total</dt>
                  <dd className={isPaidService ? 'booking__summary-price' : 'booking__summary-free'}>
                    {formatCop(currentService?.priceCop)}
                  </dd>
                </div>
              </dl>

              {isPaidService && (
                <div className="booking__gateway-box">
                  <div className="booking__gateway-title">
                    <Icon name="lock" size={15} />
                    <span>
                      {gateway?.demoEnabled ? 'Checkout Demo (Desarrollo)' : 'Pago seguro con Wompi'}
                    </span>
                  </div>
                  <p>
                    Tarjetas crédito/débito, PSE, Nequi y Bancolombia. Confirmación automática con
                    recibo por correo.
                  </p>
                </div>
              )}

              {currentService?.sessionsCount > 1 && (
                <p className="booking__summary-note">
                  <Icon name="calendar" size={16} />
                  Las {currentService.sessionsCount - 1} sesiones restantes del paquete se coordinan
                  directamente contigo tras confirmar la primera.
                </p>
              )}

              <p className="booking__summary-note">
                <Icon name="clock" size={16} />
                Horario de atención: Lunes a viernes, 9:00 a 18:00 (Hora Colombia).
              </p>
            </aside>
          </div>
        )}
      </Section>
    </>
  );
}
