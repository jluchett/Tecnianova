import env from '../../config/env.js';
import { AppError } from '../../shared/errors/AppError.js';
import { buildGoogleCalendarUrl } from '../bookings/booking.catalog.js';
import * as bookingRepository from '../bookings/booking.repository.js';
import { recordEvent } from '../analytics/analytics.repository.js';
import { notifyPaymentApproved } from '../notifications/notification.service.js';
import * as paymentRepository from './payment.repository.js';
import {
  ORDER_STATUSES,
  formatPaymentMethodLabel,
  mapWompiStatus,
} from './payment.status.js';
import {
  buildCheckoutSession,
  buildSignedDemoWebhookEvent,
  fetchWompiTransaction,
  generateOrderReference,
  getPaymentGatewayConfig,
  verifyWompiWebhookSignature,
} from './wompi.provider.js';

export function getPublicPaymentConfig() {
  const cfg = getPaymentGatewayConfig();
  return {
    provider: cfg.provider,
    mode: cfg.mode,
    configured: cfg.configured,
    demoEnabled: cfg.demoEnabled,
    currency: cfg.currency,
    supportedMethods: cfg.supportedMethods,
  };
}

export async function expireStaleOrders() {
  return paymentRepository.expireStalePendingOrders();
}

export async function createOrderForBooking(booking, { returnOrigin = '' } = {}) {
  const gateway = getPaymentGatewayConfig();
  if (!gateway.configured) {
    throw new AppError(
      503,
      'PAYMENT_GATEWAY_NOT_CONFIGURED',
      'La pasarela de pagos aún no está configurada en el servidor. Contáctanos por WhatsApp o correo para coordinar tu sesión.'
    );
  }

  const amountCop = Number(booking.priceCop || 0);
  if (amountCop <= 0) {
    throw new AppError(422, 'INVALID_ORDER_AMOUNT', 'El servicio seleccionado no requiere pago.');
  }

  const reference = generateOrderReference();
  const ttlMinutes = Math.max(env.paymentOrderTtlMinutes || 30, 5);
  const expiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000).toISOString();

  const order = await paymentRepository.createOrder({
    reference,
    bookingId: booking.id,
    serviceSlug: booking.serviceSlug,
    serviceName: booking.serviceName,
    modality: booking.modality || 'single',
    sessionsCount: booking.sessionsCount || 1,
    amountCop,
    amountInCents: amountCop * 100,
    currency: booking.currency || 'COP',
    customerName: booking.name,
    customerEmail: booking.email,
    provider: gateway.provider,
    expiresAt,
  });

  const checkout = buildCheckoutSession({ order, returnOrigin });
  return { order, checkout };
}

/**
 * Aplica de forma idempotente el resultado de una transacción verificada
 * (desde webhook firmado o desde consulta directa autoritativa a la API de Wompi).
 */
async function applyVerifiedTransaction({
  order,
  provider,
  providerTxId,
  amountInCents,
  currency,
  paymentMethodType,
  rawStatus,
  statusMessage,
  signatureVerified,
  rawPayload,
}) {
  if (Number(amountInCents) !== Number(order.amountInCents)) {
    throw new AppError(
      422,
      'AMOUNT_MISMATCH',
      'El monto reportado por la pasarela no coincide con el de la orden.'
    );
  }

  if (String(currency || '').toUpperCase() !== String(order.currency || 'COP').toUpperCase()) {
    throw new AppError(
      422,
      'CURRENCY_MISMATCH',
      'La moneda reportada por la pasarela no coincide con la orden.'
    );
  }

  const nextStatus = mapWompiStatus(rawStatus, order.status);
  const wasAlreadyApproved = order.status === 'APPROVED';

  const { payment, duplicate } = await paymentRepository.upsertPayment({
    orderId: order.id,
    provider,
    providerTxId,
    reference: order.reference,
    amountInCents: Number(amountInCents),
    currency: String(currency || 'COP').toUpperCase(),
    paymentMethodType: String(paymentMethodType || '').toUpperCase(),
    status: nextStatus,
    statusMessage: statusMessage || '',
    signatureVerified,
    rawPayload,
  });

  // Evitar degradar una orden ya aprobada salvo reembolso/anulación explícita.
  let finalOrder = order;
  if (!(wasAlreadyApproved && nextStatus !== 'REFUNDED')) {
    finalOrder = await paymentRepository.updateOrderStatus(order.id, {
      status: nextStatus,
      paidAt: nextStatus === 'APPROVED' && !order.paidAt ? new Date().toISOString() : null,
    });
  }

  let booking = await bookingRepository.getBookingById(order.bookingId);
  if (booking) {
    if (nextStatus === 'APPROVED') {
      const nextBookingStatus =
        booking.status === 'PENDING' || booking.status === 'CANCELLED'
          ? 'CONFIRMED'
          : booking.status;
      booking = await bookingRepository.updateBookingPaymentOutcome(booking.id, {
        paymentStatus: 'APPROVED',
        bookingStatus: nextBookingStatus,
      });
    } else if (nextStatus === 'REFUNDED') {
      booking = await bookingRepository.updateBookingPaymentOutcome(booking.id, {
        paymentStatus: 'REFUNDED',
        bookingStatus: booking.status === 'COMPLETED' ? 'COMPLETED' : 'CANCELLED',
      });
    } else if (!wasAlreadyApproved && (nextStatus === 'DECLINED' || nextStatus === 'ERROR')) {
      booking = await bookingRepository.updateBookingPaymentOutcome(booking.id, {
        paymentStatus: nextStatus,
      });
    }
  }

  // Solo disparamos correo de recibo + analytics en la transición única hacia APPROVED
  if (nextStatus === 'APPROVED' && !wasAlreadyApproved && booking) {
    const enrichedBooking = {
      ...booking,
      calendarUrl: buildGoogleCalendarUrl(booking),
    };

    recordEvent({
      eventType: 'payment_approved',
      path: '/booking/result',
      label: order.serviceSlug,
      referrer: provider,
      utmSource: paymentMethodType || '',
      utmMedium: '',
      utmCampaign: '',
    }).catch((err) => {
      console.error('[analytics] error registrando payment_approved:', err.message);
    });

    notifyPaymentApproved({
      booking: enrichedBooking,
      order: finalOrder,
      payment: {
        ...payment,
        paymentMethodLabel: formatPaymentMethodLabel(payment.paymentMethodType),
      },
    }).catch((err) => {
      console.error('[notifications] error enviando recibo de pago:', err);
    });
  }

  return {
    duplicate,
    order: finalOrder,
    payment,
    booking: booking ? { ...booking, calendarUrl: buildGoogleCalendarUrl(booking) } : null,
  };
}

/**
 * Procesa webhooks de Wompi con verificación criptográfica SHA-256 obligatoria.
 */
export async function handleWompiWebhook(payload, headerChecksum = '', { useDemoSecret = false } = {}) {
  const sigResult = verifyWompiWebhookSignature(payload, headerChecksum, { useDemoSecret });
  if (!sigResult.valid) {
    console.warn(`[payments/webhook] firma inválida (${sigResult.reason})`);
    throw new AppError(401, 'INVALID_WEBHOOK_SIGNATURE', 'Firma criptográfica de webhook inválida.');
  }

  if (payload?.event !== 'transaction.updated') {
    return { ignored: true, reason: `Evento no procesado: ${payload?.event || 'desconocido'}` };
  }

  const tx = payload?.data?.transaction;
  if (!tx || !tx.reference) {
    throw new AppError(422, 'INVALID_WEBHOOK_PAYLOAD', 'Payload de transacción incompleto.');
  }

  const order = await paymentRepository.getOrderByReference(tx.reference);
  if (!order) {
    console.warn(`[payments/webhook] referencia no encontrada: ${tx.reference}`);
    return { ignored: true, reason: 'ORDER_NOT_FOUND' };
  }

  return applyVerifiedTransaction({
    order,
    provider: useDemoSecret ? 'demo' : 'wompi',
    providerTxId: String(tx.id || ''),
    amountInCents: Number(tx.amount_in_cents),
    currency: tx.currency,
    paymentMethodType: tx.payment_method_type,
    rawStatus: tx.status,
    statusMessage: tx.status_message || '',
    signatureVerified: true,
    rawPayload: payload,
  });
}

/**
 * Consulta el estado autoritativo de una orden desde el backend (para /booking/result).
 * Nunca confía en parámetros de estado del frontend; como respaldo opcional en Wompi real,
 * si llega ?id=<wompiTxId> y la orden sigue PENDING, verifica server-to-server con la API de Wompi.
 */
export async function getPublicOrderStatus(reference, { transactionId = '' } = {}) {
  await paymentRepository.expireStalePendingOrders();

  const cleanRef = String(reference || '').trim();
  if (!cleanRef || !/^[A-Z0-9-]{6,64}$/i.test(cleanRef)) {
    throw new AppError(422, 'VALIDATION_ERROR', 'Referencia de orden inválida.');
  }

  let order = await paymentRepository.getOrderByReference(cleanRef);
  if (!order) {
    throw new AppError(404, 'ORDER_NOT_FOUND', 'Orden no encontrada.');
  }

  // Fallback autoritativo server-to-server si el usuario vuelve antes del webhook
  if (order.status === 'PENDING' && transactionId && order.provider === 'wompi') {
    const tx = await fetchWompiTransaction(transactionId);
    if (tx && tx.reference === order.reference && tx.status && tx.status !== 'PENDING') {
      const synced = await applyVerifiedTransaction({
        order,
        provider: 'wompi',
        providerTxId: String(tx.id),
        amountInCents: Number(tx.amount_in_cents),
        currency: tx.currency,
        paymentMethodType: tx.payment_method_type,
        rawStatus: tx.status,
        statusMessage: tx.status_message || 'Verificado vía API Wompi',
        signatureVerified: true,
        rawPayload: { source: 'wompi_api_lookup', transaction: tx },
      });
      order = synced.order;
    }
  }

  const booking = await bookingRepository.getBookingById(order.bookingId);
  const payments = await paymentRepository.getPaymentsByOrderId(order.id);
  const latestPayment = payments[0] || null;
  const gateway = getPaymentGatewayConfig();

  return {
    order: {
      id: order.id,
      reference: order.reference,
      serviceSlug: order.serviceSlug,
      serviceName: order.serviceName,
      modality: order.modality,
      sessionsCount: order.sessionsCount,
      amountCop: order.amountCop,
      currency: order.currency,
      customerName: order.customerName,
      customerEmail: order.customerEmail,
      provider: order.provider,
      status: order.status,
      expiresAt: order.expiresAt,
      paidAt: order.paidAt,
      createdAt: order.createdAt,
    },
    booking: booking
      ? {
          id: booking.id,
          serviceName: booking.serviceName,
          date: booking.date,
          timeSlot: booking.timeSlot,
          durationMinutes: booking.durationMinutes,
          sessionsCount: booking.sessionsCount,
          timezone: booking.timezone,
          status: booking.status,
          paymentStatus: booking.paymentStatus,
          calendarUrl: buildGoogleCalendarUrl(booking),
        }
      : null,
    payment: latestPayment
      ? {
          id: latestPayment.id,
          providerTxId: latestPayment.providerTxId,
          status: latestPayment.status,
          paymentMethodType: latestPayment.paymentMethodType,
          paymentMethodLabel: formatPaymentMethodLabel(latestPayment.paymentMethodType),
          statusMessage: latestPayment.statusMessage,
          signatureVerified: latestPayment.signatureVerified,
          updatedAt: latestPayment.updatedAt,
        }
      : null,
    canRetry:
      (order.status === 'DECLINED' || order.status === 'ERROR') &&
      Boolean(booking) &&
      booking.status === 'PENDING',
    demoMode: gateway.demoEnabled && order.provider === 'demo',
  };
}

/**
 * Permite reintentar el pago con una nueva referencia (Wompi exige referencia única por intento)
 * sobre una reserva PENDING cuya orden anterior fue rechazada o dio error.
 */
export async function retryOrderCheckout(reference, { returnOrigin = '' } = {}) {
  await paymentRepository.expireStalePendingOrders();

  const existing = await paymentRepository.getOrderByReference(String(reference || '').trim());
  if (!existing) {
    throw new AppError(404, 'ORDER_NOT_FOUND', 'Orden no encontrada.');
  }

  if (existing.status === 'APPROVED') {
    throw new AppError(409, 'ORDER_ALREADY_PAID', 'Esta orden ya fue pagada y confirmada.');
  }

  if (existing.status !== 'DECLINED' && existing.status !== 'ERROR') {
    throw new AppError(
      409,
      'ORDER_NOT_RETRYABLE',
      'Solo se puede reintentar el pago de una orden rechazada o con error.'
    );
  }

  const booking = await bookingRepository.getBookingById(existing.bookingId);
  if (!booking || booking.status !== 'PENDING') {
    throw new AppError(
      409,
      'BOOKING_NO_LONGER_ACTIVE',
      'La reserva expiró o fue cancelada. Por favor selecciona un nuevo horario.'
    );
  }

  await bookingRepository.updateBookingPaymentOutcome(booking.id, {
    paymentStatus: 'PENDING',
  });

  return createOrderForBooking(booking, { returnOrigin });
}

/**
 * Simulador seguro disponible ÚNICAMENTE en modo demo de desarrollo.
 * Genera un webhook real con firma criptográfica SHA-256 y lo procesa por el mismo pipeline.
 */
export async function simulateDemoWebhook({
  reference,
  outcome = 'APPROVED',
  paymentMethodType = 'CARD',
}) {
  const gateway = getPaymentGatewayConfig();
  if (!gateway.demoEnabled || gateway.provider !== 'demo') {
    throw new AppError(
      403,
      'DEMO_DISABLED',
      'El simulador de pagos solo está habilitado en modo de pruebas local.'
    );
  }

  const allowedOutcomes = ['APPROVED', 'DECLINED', 'ERROR'];
  const normalizedOutcome = String(outcome || '').trim().toUpperCase();
  if (!allowedOutcomes.includes(normalizedOutcome)) {
    throw new AppError(
      422,
      'VALIDATION_ERROR',
      `Resultado inválido. Usa: ${allowedOutcomes.join(', ')}.`
    );
  }

  const order = await paymentRepository.getOrderByReference(String(reference || '').trim());
  if (!order) {
    throw new AppError(404, 'ORDER_NOT_FOUND', 'Orden no encontrada.');
  }

  if (order.provider !== 'demo') {
    throw new AppError(403, 'DEMO_DISABLED', 'No se puede simular una orden de pasarela real.');
  }

  const { payload, headerChecksum } = buildSignedDemoWebhookEvent({
    order,
    status: normalizedOutcome,
    paymentMethodType,
  });

  await handleWompiWebhook(payload, headerChecksum, { useDemoSecret: true });
  return getPublicOrderStatus(order.reference);
}

/**
 * Endpoints administrativos (/admin)
 */
export async function listAdminOrders() {
  await paymentRepository.expireStalePendingOrders();
  const orders = await paymentRepository.listOrdersWithDetails();
  const approvedOrders = orders.filter((o) => o.status === 'APPROVED');
  const pendingOrders = orders.filter((o) => o.status === 'PENDING');
  const totalRevenueCop = approvedOrders.reduce((sum, o) => sum + o.amountCop, 0);

  return {
    gateway: getPublicPaymentConfig(),
    summary: {
      totalOrders: orders.length,
      approvedCount: approvedOrders.length,
      pendingCount: pendingOrders.length,
      totalRevenueCop,
      currency: 'COP',
    },
    orders: orders.map((order) => ({
      ...order,
      latestPayment: order.latestPayment
        ? {
            ...order.latestPayment,
            paymentMethodLabel: formatPaymentMethodLabel(order.latestPayment.paymentMethodType),
          }
        : null,
    })),
  };
}

export async function updateAdminOrderStatus(id, status) {
  const normalized = String(status || '').trim().toUpperCase();
  if (!ORDER_STATUSES.includes(normalized)) {
    throw new AppError(
      422,
      'VALIDATION_ERROR',
      `Estado de orden inválido. Valores permitidos: ${ORDER_STATUSES.join(', ')}.`
    );
  }

  const existing = await paymentRepository.getOrderById(id);
  if (!existing) {
    throw new AppError(404, 'NOT_FOUND', 'Orden no encontrada.');
  }

  const wasAlreadyApproved = existing.status === 'APPROVED';
  const updatedOrder = await paymentRepository.updateOrderStatus(existing.id, {
    status: normalized,
    paidAt: normalized === 'APPROVED' && !existing.paidAt ? new Date().toISOString() : null,
  });

  let booking = await bookingRepository.getBookingById(existing.bookingId);
  if (booking) {
    if (normalized === 'APPROVED') {
      booking = await bookingRepository.updateBookingPaymentOutcome(booking.id, {
        paymentStatus: 'APPROVED',
        bookingStatus: booking.status === 'PENDING' ? 'CONFIRMED' : booking.status,
      });

      if (!wasAlreadyApproved) {
        const { payment } = await paymentRepository.upsertPayment({
          orderId: existing.id,
          provider: 'manual-admin',
          providerTxId: `admin-manual-${existing.id}-${Date.now()}`,
          reference: existing.reference,
          amountInCents: existing.amountInCents,
          currency: existing.currency,
          paymentMethodType: 'MANUAL',
          status: 'APPROVED',
          statusMessage: 'Confirmado manualmente desde panel administrativo',
          signatureVerified: true,
          rawPayload: { source: 'admin_manual_override' },
        });

        notifyPaymentApproved({
          booking: { ...booking, calendarUrl: buildGoogleCalendarUrl(booking) },
          order: updatedOrder,
          payment: { ...payment, paymentMethodLabel: 'Confirmación administrativa' },
        }).catch((err) => {
          console.error('[notifications] error enviando recibo manual:', err);
        });
      }
    } else if (normalized === 'REFUNDED' || normalized === 'EXPIRED') {
      booking = await bookingRepository.updateBookingPaymentOutcome(booking.id, {
        paymentStatus: normalized,
        bookingStatus: booking.status === 'COMPLETED' ? 'COMPLETED' : 'CANCELLED',
      });
    } else {
      booking = await bookingRepository.updateBookingPaymentOutcome(booking.id, {
        paymentStatus: normalized,
      });
    }
  }

  const payments = await paymentRepository.getPaymentsByOrderId(updatedOrder.id);
  const latestPayment = payments[0] || null;

  return {
    ...updatedOrder,
    booking: booking
      ? {
          id: booking.id,
          date: booking.date,
          timeSlot: booking.timeSlot,
          durationMinutes: booking.durationMinutes,
          status: booking.status,
          company: booking.company,
        }
      : null,
    payments,
    latestPayment: latestPayment
      ? {
          ...latestPayment,
          paymentMethodLabel: formatPaymentMethodLabel(latestPayment.paymentMethodType),
        }
      : null,
  };
}
