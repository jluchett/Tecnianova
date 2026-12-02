import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import PageHeader from '../../components/layout/PageHeader/PageHeader.jsx';
import Section from '../../components/ui/Section/Section.jsx';
import Badge from '../../components/ui/Badge/Badge.jsx';
import Button from '../../components/ui/Button/Button.jsx';
import Icon from '../../components/ui/Icon/Icon.jsx';
import Seo from '../../components/Seo/Seo.jsx';
import { siteConfig } from '../../config/site.js';
import {
  fetchOrderStatus,
  formatCop,
  retryOrderPayment,
  simulateDemoPayment,
} from '../../services/api/payment.js';
import { trackCta } from '../../services/api/analytics.js';
import './BookingResult.css';

const DEMO_METHODS = [
  { value: 'CARD', label: 'Tarjeta crédito / débito' },
  { value: 'PSE', label: 'PSE' },
  { value: 'NEQUI', label: 'Nequi' },
  { value: 'BANCOLOMBIA_TRANSFER', label: 'Botón Bancolombia' },
];

const STATUS_META = {
  APPROVED: {
    tone: 'success',
    icon: 'check-circle',
    title: '¡Pago aprobado y reserva confirmada!',
    description:
      'Validamos tu pago de forma segura. Enviamos el recibo y los detalles de tu sesión a tu correo electrónico.',
  },
  PENDING: {
    tone: 'info',
    icon: 'clock',
    title: 'Pago pendiente de confirmación',
    description:
      'Estamos esperando la confirmación oficial de la pasarela (webhook). Si pagaste con PSE o Nequi puede tardar unos segundos.',
  },
  DECLINED: {
    tone: 'error',
    icon: 'alert-circle',
    title: 'El pago fue rechazado',
    description:
      'Tu banco o medio de pago no aprobó la transacción. Tu horario sigue reservado temporalmente por si deseas intentar con otro medio.',
  },
  ERROR: {
    tone: 'error',
    icon: 'alert-circle',
    title: 'Ocurrió un error procesando el pago',
    description:
      'No pudimos completar la transacción con la pasarela. Puedes reintentar el pago sin volver a llenar tus datos.',
  },
  EXPIRED: {
    tone: 'warning',
    icon: 'clock',
    title: 'La orden de pago expiró',
    description:
      'El tiempo límite para completar el pago finalizó y el horario fue liberado. Puedes agendar nuevamente cuando gustes.',
  },
  REFUNDED: {
    tone: 'warning',
    icon: 'receipt',
    title: 'Pago reembolsado / anulado',
    description:
      'Esta transacción fue anulada o reembolsada y la reserva asociada fue cancelada.',
  },
};

export default function BookingResult() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const reference = searchParams.get('reference') || '';
  const transactionId = searchParams.get('id') || '';

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionBusy, setActionBusy] = useState(false);
  const [actionError, setActionError] = useState('');
  const [demoMethod, setDemoMethod] = useState('CARD');
  const pollCountRef = useRef(0);

  const loadStatus = useCallback(
    async ({ silent = false } = {}) => {
      if (!reference) {
        setError('Falta la referencia de la orden en la URL.');
        setLoading(false);
        return;
      }

      if (!silent) setLoading(true);
      setError('');

      try {
        const result = await fetchOrderStatus(reference, transactionId);
        setData(result);
      } catch (err) {
        setError(err?.message || 'No se pudo consultar el estado de tu orden.');
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [reference, transactionId]
  );

  useEffect(() => {
    pollCountRef.current = 0;
    loadStatus();
  }, [loadStatus]);

  // Auto-polling suave solo cuando la orden real sigue PENDING esperando webhook de Wompi
  useEffect(() => {
    if (!data || data.order?.status !== 'PENDING' || data.demoMode) return undefined;
    if (pollCountRef.current >= 10) return undefined;

    const timer = setTimeout(() => {
      pollCountRef.current += 1;
      loadStatus({ silent: true });
    }, 3000);

    return () => clearTimeout(timer);
  }, [data, loadStatus]);

  const handleDemoSimulate = async (outcome) => {
    setActionBusy(true);
    setActionError('');
    try {
      const updated = await simulateDemoPayment({
        reference,
        outcome,
        paymentMethodType: demoMethod,
      });
      setData(updated);
    } catch (err) {
      setActionError(err?.message || 'No se pudo simular la transacción.');
    } finally {
      setActionBusy(false);
    }
  };

  const handleRetry = async () => {
    setActionBusy(true);
    setActionError('');
    try {
      const retry = await retryOrderPayment(reference);
      if (retry?.checkout?.provider === 'demo') {
        navigate(`/booking/result?reference=${encodeURIComponent(retry.order.reference)}&demo=1`, {
          replace: true,
        });
        return;
      }
      if (retry?.checkout?.checkoutUrl) {
        window.location.assign(retry.checkout.checkoutUrl);
      }
    } catch (err) {
      setActionError(err?.message || 'No se pudo iniciar un nuevo intento de pago.');
    } finally {
      setActionBusy(false);
    }
  };

  const order = data?.order;
  const booking = data?.booking;
  const payment = data?.payment;
  const status = order?.status || 'PENDING';
  const meta = STATUS_META[status] || STATUS_META.PENDING;

  return (
    <>
      <Seo
        title="Estado de tu pago y reserva"
        description="Consulta el estado confirmado de tu orden y reserva en Tecnianova."
        path="/booking/result"
        noIndex
      />
      <PageHeader
        eyebrow="Confirmación de pago"
        title="Estado de tu reserva y pago"
        description="El estado mostrado proviene directamente de la verificación de nuestro servidor."
      />

      <Section tone="light">
        <div className="result-card">
          {loading ? (
            <div className="result-card__loading">
              <div className="result-card__icon result-card__icon--info">
                <Icon name="clock" size={32} />
              </div>
              <h2>Consultando estado oficial de tu pago…</h2>
              <p>Verificando referencia {reference || '—'} con el servidor.</p>
            </div>
          ) : error ? (
            <div className="result-card__loading">
              <div className="result-card__icon result-card__icon--error">
                <Icon name="alert-circle" size={32} />
              </div>
              <h2>No pudimos encontrar la orden</h2>
              <p>{error}</p>
              <div className="result-card__actions">
                <Button to="/booking" variant="primary" size="lg">
                  Volver a la agenda
                </Button>
              </div>
            </div>
          ) : (
            <>
              <div className={`result-card__icon result-card__icon--${meta.tone}`}>
                <Icon name={meta.icon} size={34} />
              </div>

              <div className="result-card__head">
                <Badge tone={status === 'APPROVED' ? 'primary' : 'neutral'}>
                  Orden {order.reference} · {status}
                </Badge>
                <h2 className="result-card__title">
                  {status === 'PENDING' && data.demoMode
                    ? 'Checkout de pruebas (Modo Demo local)'
                    : meta.title}
                </h2>
                <p className="result-card__desc">
                  {status === 'PENDING' && data.demoMode
                    ? 'Esta orden fue creada en modo desarrollo sin llaves Wompi activas. Elige un método de pago y simula la respuesta para probar el webhook firmado con SHA-256, la confirmación automática y el recibo.'
                    : meta.description}
                </p>
              </div>

              {/* Simulador interactivo únicamente cuando el backend está en modo Demo */}
              {status === 'PENDING' && data.demoMode && (
                <div className="demo-checkout">
                  <div className="demo-checkout__header">
                    <Icon name="shield" size={18} />
                    <strong>Simulador Wompi (firma SHA-256 real)</strong>
                  </div>
                  <div className="demo-checkout__methods">
                    {DEMO_METHODS.map((m) => (
                      <button
                        key={m.value}
                        type="button"
                        className={`demo-method${demoMethod === m.value ? ' demo-method--active' : ''}`}
                        onClick={() => setDemoMethod(m.value)}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                  <div className="demo-checkout__buttons">
                    <Button
                      variant="primary"
                      size="md"
                      disabled={actionBusy}
                      onClick={() => handleDemoSimulate('APPROVED')}
                    >
                      <Icon name="check-circle" size={16} />
                      {actionBusy ? 'Procesando webhook…' : 'Simular pago APROBADO'}
                    </Button>
                    <Button
                      variant="secondary"
                      size="md"
                      disabled={actionBusy}
                      onClick={() => handleDemoSimulate('DECLINED')}
                    >
                      Simular RECHAZADO
                    </Button>
                    <Button
                      variant="ghost"
                      size="md"
                      disabled={actionBusy}
                      onClick={() => handleDemoSimulate('ERROR')}
                    >
                      Simular ERROR
                    </Button>
                  </div>
                </div>
              )}

              {/* Resumen / Recibo de la orden y reserva */}
              <div className="result-summary">
                <div>
                  <span>Referencia</span>
                  <strong>{order.reference}</strong>
                </div>
                <div>
                  <span>Total</span>
                  <strong>{formatCop(order.amountCop)}</strong>
                </div>
                <div>
                  <span>Servicio</span>
                  <strong>{order.serviceName}</strong>
                </div>
                <div>
                  <span>Modalidad</span>
                  <strong>
                    {order.sessionsCount > 1
                      ? `${order.sessionsCount} sesiones × ${booking?.durationMinutes || 60} min`
                      : `1 sesión · ${booking?.durationMinutes || 60} min`}
                  </strong>
                </div>
                {booking && (
                  <>
                    <div>
                      <span>Fecha {order.sessionsCount > 1 ? '(1ª sesión)' : ''}</span>
                      <strong>
                        {booking.date} · {booking.timeSlot} (UTC-5)
                      </strong>
                    </div>
                    <div>
                      <span>Estado de reserva</span>
                      <strong>{booking.status}</strong>
                    </div>
                  </>
                )}
                {payment && (
                  <>
                    <div>
                      <span>Método de pago</span>
                      <strong>{payment.paymentMethodLabel}</strong>
                    </div>
                    <div>
                      <span>ID transacción</span>
                      <strong>{payment.providerTxId || '—'}</strong>
                    </div>
                  </>
                )}
              </div>

              {status === 'APPROVED' && order.sessionsCount > 1 && (
                <p className="result-package-note">
                  Tu paquete incluye <strong>{order.sessionsCount} sesiones</strong>. La primera ya
                  quedó confirmada y coordinaremos contigo las fechas de las{' '}
                  {order.sessionsCount - 1} sesiones restantes.
                </p>
              )}

              {actionError && (
                <p className="result-error" role="alert">
                  {actionError}
                </p>
              )}

              <div className="result-card__actions">
                {status === 'APPROVED' && booking && (
                  <>
                    <Button
                      href={booking.calendarUrl}
                      target="_blank"
                      rel="noreferrer"
                      variant="primary"
                      size="lg"
                      onClick={() => trackCta('payment_add_google_calendar', '/booking/result')}
                    >
                      <Icon name="calendar" size={18} />
                      Agregar a Google Calendar
                    </Button>
                    <Button
                      href={`${siteConfig.whatsappLink}?text=${encodeURIComponent(
                        `Hola TECNIANOVA, confirmé mi pago ${order.reference} (${order.serviceName}) para el ${booking.date} a las ${booking.timeSlot}.`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      variant="secondary"
                      size="lg"
                      onClick={() => trackCta('payment_confirm_whatsapp', '/booking/result')}
                    >
                      <Icon name="message-circle" size={18} />
                      Escribir por WhatsApp
                    </Button>
                  </>
                )}

                {status === 'PENDING' && !data.demoMode && (
                  <Button
                    variant="primary"
                    size="lg"
                    disabled={loading}
                    onClick={() => loadStatus()}
                  >
                    <Icon name="refresh-cw" size={17} />
                    Verificar estado nuevamente
                  </Button>
                )}

                {data.canRetry && (
                  <Button
                    variant="primary"
                    size="lg"
                    disabled={actionBusy}
                    onClick={handleRetry}
                  >
                    <Icon name="credit-card" size={18} />
                    {actionBusy ? 'Generando nuevo intento…' : 'Reintentar pago'}
                  </Button>
                )}

                {status !== 'APPROVED' && (
                  <Button to="/booking" variant="secondary" size="lg">
                    Volver a la agenda
                  </Button>
                )}
              </div>
            </>
          )}
        </div>
      </Section>
    </>
  );
}
