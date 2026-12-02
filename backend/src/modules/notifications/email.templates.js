import env from '../../config/env.js';

const WHATSAPP_DEFAULT_MESSAGE = 'Hola TECNIANOVA, me gustaría saber más sobre sus servicios.';

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[char]);
}

export function buildClientConfirmation({ name }) {
  const whatsappUrl = `${env.whatsappLink}?text=${encodeURIComponent(WHATSAPP_DEFAULT_MESSAGE)}`;
  const logoUrl = `${env.siteUrl}/logo.png`;

  const text = [
    `Hola ${name},`,
    '',
    'Gracias por contactar a TECNIANOVA. Hemos recibido tu mensaje y te responderemos a la brevedad.',
    '',
    '¿Prefieres hablar por WhatsApp? Escríbenos aquí:',
    whatsappUrl,
    '',
    'Tecnología con propósito. Innovación con resultados.',
    `— TECNIANOVA · ${env.siteUrl}`,
  ].join('\n');

  const html = `<!doctype html>
<html>
  <body style="margin:0;padding:0;background-color:#f1f5f9;font-family:Arial,'Segoe UI',Helvetica,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f1f5f9;">
      <tr>
        <td align="center" style="padding:32px 16px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;">
            <tr>
              <td style="background-color:#0B1F3A;padding:24px 32px;border-radius:14px 14px 0 0;">
                <table role="presentation" cellpadding="0" cellspacing="0">
                  <tr>
                    <td style="vertical-align:middle;">
                      <img src="${logoUrl}" width="52" height="52" alt="TECNIANOVA" style="display:block;border-radius:12px;border:0;" />
                    </td>
                    <td style="vertical-align:middle;padding-left:14px;color:#ffffff;font-size:19px;font-weight:700;letter-spacing:2px;">TECNIANOVA</td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="background-color:#ffffff;padding:36px 32px;border-radius:0 0 14px 14px;">
                <p style="margin:0 0 10px;color:#0B1F3A;font-size:21px;font-weight:700;">Hola ${escapeHtml(name)},</p>
                <p style="margin:0 0 18px;color:#475569;font-size:15px;line-height:1.65;">Gracias por contactar a <strong>TECNIANOVA</strong>. Hemos recibido tu mensaje y te responderemos a la brevedad.</p>
                <p style="margin:0 0 22px;color:#475569;font-size:15px;line-height:1.65;">Si lo prefieres, también puedes escribirnos directamente por WhatsApp:</p>
                <table role="presentation" cellpadding="0" cellspacing="0">
                  <tr>
                    <td align="center" style="border-radius:10px;background-color:#25D366;">
                      <a href="${whatsappUrl}" style="display:inline-block;padding:13px 28px;color:#ffffff;font-size:15px;font-weight:700;text-decoration:none;">💬 Escríbenos por WhatsApp</a>
                    </td>
                  </tr>
                </table>
                <p style="margin:26px 0 0;color:#94a3b8;font-size:13px;">También puedes responder directamente a este correo.</p>
              </td>
            </tr>
            <tr>
              <td style="padding:22px 32px 8px;text-align:center;">
                <p style="margin:0 0 6px;color:#0B1F3A;font-size:13px;font-weight:600;">Tecnología con propósito. Innovación con resultados.</p>
                <p style="margin:0;color:#94a3b8;font-size:12px;">
                  <a href="${env.siteUrl}" style="color:#06B6D4;text-decoration:none;">${env.siteUrl.replace('https://', '')}</a>
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return { text, html };
}

export function buildAdminAlert({ contact }) {
  const text = [
    'Nuevo contacto recibido desde el sitio web:',
    '',
    `Nombre:      ${contact.name}`,
    `Email:       ${contact.email}`,
    `Empresa:     ${contact.company || '—'}`,
    `Rol:         ${contact.role || '—'}`,
    `País:        ${contact.country || '—'}`,
    `Necesidad:   ${contact.need || '—'}`,
    `Presupuesto: ${contact.budget || '—'}`,
    `Origen:      ${contact.source || '—'}`,
    '',
    `Mensaje: ${contact.message}`,
  ].join('\n');

  return { text };
}

export function buildBookingClientConfirmation({ booking }) {
  const whatsappUrl = `${env.whatsappLink}?text=${encodeURIComponent(
    `Hola TECNIANOVA, acabo de agendar una sesión de ${booking.serviceName} para el ${booking.date} a las ${booking.timeSlot} (hora Colombia).`
  )}`;
  const logoUrl = `${env.siteUrl}/logo.png`;

  const text = [
    `Hola ${booking.name},`,
    '',
    'Hemos recibido tu solicitud de reserva en TECNIANOVA:',
    '',
    `Servicio: ${booking.serviceName} (${booking.durationMinutes} min)`,
    `Fecha:    ${booking.date}`,
    `Horario:  ${booking.timeSlot} (${booking.timezone}, UTC-5)`,
    '',
    'Te enviaremos el enlace de la videollamada por correo antes de la sesión.',
    '',
    `Agregar a Google Calendar: ${booking.calendarUrl}`,
    `WhatsApp: ${whatsappUrl}`,
    '',
    `— TECNIANOVA · ${env.siteUrl}`,
  ].join('\n');

  const html = `<!doctype html>
<html>
  <body style="margin:0;padding:0;background-color:#f1f5f9;font-family:Arial,'Segoe UI',Helvetica,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f1f5f9;">
      <tr>
        <td align="center" style="padding:32px 16px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;">
            <tr>
              <td style="background-color:#0B1F3A;padding:24px 32px;border-radius:14px 14px 0 0;">
                <table role="presentation" cellpadding="0" cellspacing="0">
                  <tr>
                    <td style="vertical-align:middle;">
                      <img src="${logoUrl}" width="52" height="52" alt="TECNIANOVA" style="display:block;border-radius:12px;border:0;" />
                    </td>
                    <td style="vertical-align:middle;padding-left:14px;color:#ffffff;font-size:19px;font-weight:700;letter-spacing:2px;">TECNIANOVA</td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="background-color:#ffffff;padding:36px 32px;border-radius:0 0 14px 14px;">
                <p style="margin:0 0 10px;color:#0B1F3A;font-size:21px;font-weight:700;">¡Reserva recibida, ${escapeHtml(booking.name)}!</p>
                <p style="margin:0 0 20px;color:#475569;font-size:15px;line-height:1.65;">Hemos apartado tu espacio en nuestra agenda. Pronto recibirás la confirmación y el enlace de la reunión.</p>
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;margin-bottom:24px;">
                  <tr>
                    <td style="padding:18px 20px;color:#334155;font-size:14px;line-height:1.8;">
                      <strong>Servicio:</strong> ${escapeHtml(booking.serviceName)} (${booking.durationMinutes} min)<br />
                      <strong>Fecha:</strong> ${escapeHtml(booking.date)}<br />
                      <strong>Horario:</strong> ${escapeHtml(booking.timeSlot)} (Hora Colombia, UTC-5)
                    </td>
                  </tr>
                </table>
                <table role="presentation" cellpadding="0" cellspacing="0">
                  <tr>
                    <td style="border-radius:10px;background-color:#2563EB;">
                      <a href="${booking.calendarUrl}" style="display:inline-block;padding:12px 22px;color:#ffffff;font-size:14px;font-weight:700;text-decoration:none;">📅 Agregar a Google Calendar</a>
                    </td>
                    <td style="width:12px;"></td>
                    <td style="border-radius:10px;background-color:#25D366;">
                      <a href="${whatsappUrl}" style="display:inline-block;padding:12px 22px;color:#ffffff;font-size:14px;font-weight:700;text-decoration:none;">💬 WhatsApp</a>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:22px 32px 8px;text-align:center;">
                <p style="margin:0 0 6px;color:#0B1F3A;font-size:13px;font-weight:600;">Tecnología con propósito. Innovación con resultados.</p>
                <p style="margin:0;color:#94a3b8;font-size:12px;">
                  <a href="${env.siteUrl}" style="color:#06B6D4;text-decoration:none;">${env.siteUrl.replace('https://', '')}</a>
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return { text, html };
}

export function buildBookingAdminAlert({ booking }) {
  const text = [
    'Nueva reserva agendada desde el sitio web:',
    '',
    `Servicio: ${booking.serviceName} (${booking.durationMinutes} min)`,
    `Fecha:    ${booking.date}`,
    `Horario:  ${booking.timeSlot} (${booking.timezone})`,
    `Nombre:   ${booking.name}`,
    `Email:    ${booking.email}`,
    `Empresa:  ${booking.company || '—'}`,
    '',
    `Notas:    ${booking.notes || '—'}`,
    '',
    `Google Calendar: ${booking.calendarUrl}`,
  ].join('\n');

  return { text };
}

function formatCopAmount(amount) {
  return `$${Number(amount || 0).toLocaleString('es-CO')} COP`;
}

export function buildPaymentReceiptClient({ booking, order, payment }) {
  const formattedAmount = formatCopAmount(order.amountCop);
  const methodLabel = payment?.paymentMethodLabel || payment?.paymentMethodType || 'Pago en línea';
  const sessionsInfo =
    Number(order.sessionsCount || 1) > 1
      ? `${order.sessionsCount} sesiones de ${booking.durationMinutes} min (1ª sesión agendada)`
      : `1 sesión de ${booking.durationMinutes} min`;

  const whatsappUrl = `${env.whatsappLink}?text=${encodeURIComponent(
    `Hola TECNIANOVA, acabo de confirmar y pagar mi reserva ${order.reference} (${order.serviceName}) para el ${booking.date} a las ${booking.timeSlot} (hora Colombia).`
  )}`;
  const logoUrl = `${env.siteUrl}/logo.png`;

  const text = [
    `Hola ${booking.name},`,
    '',
    '¡Tu pago fue aprobado y tu reserva en TECNIANOVA está CONFIRMADA!',
    '',
    '--- RECIBO DE PAGO ---',
    `Referencia:      ${order.reference}`,
    `Transacción:     ${payment?.providerTxId || '—'}`,
    `Servicio:        ${order.serviceName}`,
    `Modalidad:       ${sessionsInfo}`,
    `Monto pagado:    ${formattedAmount}`,
    `Método de pago:  ${methodLabel}`,
    `Estado reserva:  CONFIRMADA`,
    '',
    '--- DETALLE DE TU SESIÓN ---',
    `Fecha:           ${booking.date}`,
    `Horario:         ${booking.timeSlot} (${booking.timezone}, UTC-5)`,
    Number(order.sessionsCount || 1) > 1
      ? 'Nota: Coordinaremos contigo las fechas de las sesiones restantes de tu paquete.'
      : '',
    '',
    'Te enviaremos el enlace de la videollamada por correo antes de la sesión.',
    '',
    `Agregar a Google Calendar: ${booking.calendarUrl}`,
    `WhatsApp: ${whatsappUrl}`,
    '',
    `— TECNIANOVA · ${env.siteUrl}`,
  ]
    .filter((line) => line !== null)
    .join('\n');

  const packageNoteHtml =
    Number(order.sessionsCount || 1) > 1
      ? `<p style="margin:0 0 20px;padding:12px 16px;background-color:#eff6ff;border-left:4px solid #2563EB;border-radius:6px;color:#1e3a8a;font-size:13px;line-height:1.55;">
           <strong>Tu paquete incluye ${order.sessionsCount} sesiones.</strong> La primera ya quedó confirmada en el horario elegido; coordinaremos contigo las fechas de las ${order.sessionsCount - 1} sesiones restantes.
         </p>`
      : '';

  const html = `<!doctype html>
<html>
  <body style="margin:0;padding:0;background-color:#f1f5f9;font-family:Arial,'Segoe UI',Helvetica,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f1f5f9;">
      <tr>
        <td align="center" style="padding:32px 16px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;">
            <tr>
              <td style="background-color:#0B1F3A;padding:24px 32px;border-radius:14px 14px 0 0;">
                <table role="presentation" cellpadding="0" cellspacing="0">
                  <tr>
                    <td style="vertical-align:middle;">
                      <img src="${logoUrl}" width="52" height="52" alt="TECNIANOVA" style="display:block;border-radius:12px;border:0;" />
                    </td>
                    <td style="vertical-align:middle;padding-left:14px;color:#ffffff;font-size:19px;font-weight:700;letter-spacing:2px;">TECNIANOVA</td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="background-color:#ffffff;padding:36px 32px;border-radius:0 0 14px 14px;">
                <p style="margin:0 0 6px;color:#16a34a;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:1px;">✓ Pago aprobado · Reserva confirmada</p>
                <p style="margin:0 0 10px;color:#0B1F3A;font-size:21px;font-weight:700;">¡Gracias por tu compra, ${escapeHtml(booking.name)}!</p>
                <p style="margin:0 0 22px;color:#475569;font-size:15px;line-height:1.65;">Confirmamos la recepción de tu pago. Aquí tienes tu recibo y los datos de tu sesión reservada:</p>

                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;margin-bottom:20px;">
                  <tr>
                    <td style="padding:18px 20px;color:#334155;font-size:14px;line-height:1.85;">
                      <strong>Referencia:</strong> ${escapeHtml(order.reference)}<br />
                      <strong>Transacción:</strong> ${escapeHtml(payment?.providerTxId || '—')}<br />
                      <strong>Servicio:</strong> ${escapeHtml(order.serviceName)}<br />
                      <strong>Modalidad:</strong> ${escapeHtml(sessionsInfo)}<br />
                      <strong>Total pagado:</strong> <span style="color:#0B1F3A;font-weight:700;">${escapeHtml(formattedAmount)}</span><br />
                      <strong>Método de pago:</strong> ${escapeHtml(methodLabel)}<br />
                      <strong>Fecha 1ª sesión:</strong> ${escapeHtml(booking.date)} · ${escapeHtml(booking.timeSlot)} (Hora Colombia, UTC-5)
                    </td>
                  </tr>
                </table>

                ${packageNoteHtml}

                <p style="margin:0 0 20px;color:#475569;font-size:14px;line-height:1.6;">Te enviaremos el enlace de la videollamada por correo antes de iniciar la sesión.</p>

                <table role="presentation" cellpadding="0" cellspacing="0">
                  <tr>
                    <td style="border-radius:10px;background-color:#2563EB;">
                      <a href="${booking.calendarUrl}" style="display:inline-block;padding:12px 22px;color:#ffffff;font-size:14px;font-weight:700;text-decoration:none;">📅 Agregar a Google Calendar</a>
                    </td>
                    <td style="width:12px;"></td>
                    <td style="border-radius:10px;background-color:#25D366;">
                      <a href="${whatsappUrl}" style="display:inline-block;padding:12px 22px;color:#ffffff;font-size:14px;font-weight:700;text-decoration:none;">💬 WhatsApp</a>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:22px 32px 8px;text-align:center;">
                <p style="margin:0 0 6px;color:#0B1F3A;font-size:13px;font-weight:600;">Tecnología con propósito. Innovación con resultados.</p>
                <p style="margin:0;color:#94a3b8;font-size:12px;">
                  <a href="${env.siteUrl}" style="color:#06B6D4;text-decoration:none;">${env.siteUrl.replace('https://', '')}</a>
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return { text, html };
}

export function buildPaymentApprovedAdminAlert({ booking, order, payment }) {
  const formattedAmount = formatCopAmount(order.amountCop);
  const text = [
    'Nuevo pago APROBADO y reserva CONFIRMADA automáticamente:',
    '',
    `Referencia:     ${order.reference}`,
    `Monto:          ${formattedAmount}`,
    `Proveedor:      ${order.provider}`,
    `Transacción:    ${payment?.providerTxId || '—'}`,
    `Método:         ${payment?.paymentMethodLabel || payment?.paymentMethodType || '—'}`,
    `Firma válida:   ${payment?.signatureVerified ? 'Sí' : 'No'}`,
    '',
    `Servicio:       ${order.serviceName} (${order.sessionsCount} sesión/es · ${booking.durationMinutes} min)`,
    `Fecha:          ${booking.date}`,
    `Horario:        ${booking.timeSlot} (${booking.timezone})`,
    `Cliente:        ${booking.name}`,
    `Email:          ${booking.email}`,
    `Empresa:        ${booking.company || '—'}`,
    `Notas:          ${booking.notes || '—'}`,
    '',
    `Google Calendar: ${booking.calendarUrl}`,
  ].join('\n');

  return { text };
}
