import { sendEmail } from './email.provider.js';
import env from '../../config/env.js';
import {
  buildClientConfirmation,
  buildAdminAlert,
  buildBookingClientConfirmation,
  buildBookingAdminAlert,
  buildPaymentReceiptClient,
  buildPaymentApprovedAdminAlert,
} from './email.templates.js';

/*
 * Notification Service — centraliza todos los emails/notificaciones.
 * Principio: los controllers/modules no envían emails directamente; pasan por aquí.
 */

export async function notifyContactCreated(contact) {
  // 1) Confirmación al cliente (HTML con logo y botón de WhatsApp)
  const clientEmail = buildClientConfirmation({ name: contact.name });

  await sendEmail({
    to: contact.email,
    subject: 'Hemos recibido tu mensaje — TECNIANOVA',
    text: clientEmail.text,
    html: clientEmail.html,
    replyTo: env.adminEmail,
  });

  // 2) Aviso al administrador (texto plano)
  const adminEmail = buildAdminAlert({ contact });

  await sendEmail({
    to: env.adminEmail,
    subject: `Nuevo lead: ${contact.name}`,
    text: adminEmail.text,
  });
}

export async function notifyBookingCreated(booking) {
  const clientEmail = buildBookingClientConfirmation({ booking });

  await sendEmail({
    to: booking.email,
    subject: `Reserva recibida: ${booking.serviceName} (${booking.date} ${booking.timeSlot}) — TECNIANOVA`,
    text: clientEmail.text,
    html: clientEmail.html,
    replyTo: env.adminEmail,
  });

  const adminEmail = buildBookingAdminAlert({ booking });

  await sendEmail({
    to: env.adminEmail,
    subject: `Nueva reserva: ${booking.serviceName} · ${booking.date} ${booking.timeSlot} (${booking.name})`,
    text: adminEmail.text,
  });
}

export async function notifyPaymentApproved({ booking, order, payment }) {
  const clientReceipt = buildPaymentReceiptClient({ booking, order, payment });

  await sendEmail({
    to: booking.email,
    subject: `Recibo y confirmación (${order.reference}): ${order.serviceName} — TECNIANOVA`,
    text: clientReceipt.text,
    html: clientReceipt.html,
    replyTo: env.adminEmail,
  });

  const adminAlert = buildPaymentApprovedAdminAlert({ booking, order, payment });

  await sendEmail({
    to: env.adminEmail,
    subject: `Pago aprobado $${Number(order.amountCop || 0).toLocaleString('es-CO')} COP · ${order.serviceName} (${booking.name})`,
    text: adminAlert.text,
  });
}
