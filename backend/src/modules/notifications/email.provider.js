import nodemailer from 'nodemailer';
import env from '../../config/env.js';

let transporter = null;

function getTransporter() {
  if (!env.smtpHost || !env.smtpUser || !env.smtpPass) return null;

  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.smtpHost,
      port: env.smtpPort,
      secure: env.smtpPort === 465,
      auth: {
        user: env.smtpUser,
        pass: env.smtpPass,
      },
    });
  }

  return transporter;
}

export async function sendEmail({ to, subject, text, html, replyTo }) {
  const mailer = getTransporter();

  if (!mailer) {
    // Desarrollo: sin SMTP configurado, se imprime en consola.
    console.log('\n──────────────────────────────────────────');
    console.log(`[email:dev] Para:   ${to}`);
    console.log(`[email:dev] De:     ${env.emailFrom}`);
    console.log(`[email:dev] Asunto: ${subject}`);
    console.log('──────────────────────────────────────────');
    console.log(text);
    console.log('──────────────────────────────────────────\n');
    return { ok: true, provider: 'console' };
  }

  await mailer.sendMail({
    from: env.emailFrom,
    to,
    subject,
    text,
    html,
    replyTo,
  });

  return { ok: true, provider: 'smtp' };
}
