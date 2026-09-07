import { sendEmail } from './email.provider.js';
import env from '../../config/env.js';
import { buildClientConfirmation, buildAdminAlert } from './email.templates.js';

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
