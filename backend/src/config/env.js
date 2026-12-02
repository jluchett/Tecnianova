import 'dotenv/config';

const nodeEnv = process.env.NODE_ENV || 'development';
const paymentPublicKey = (process.env.PAYMENT_PUBLIC_KEY || '').trim();
const paymentPrivateKey = (process.env.PAYMENT_PRIVATE_KEY || '').trim();
const paymentIntegritySecret = (process.env.PAYMENT_INTEGRITY_SECRET || '').trim();
const paymentEventsSecret = (process.env.PAYMENT_EVENTS_SECRET || '').trim();

const hasWompiKeys = Boolean(
  paymentPublicKey && paymentIntegritySecret && paymentEventsSecret
);

const paymentDemoEnabled =
  process.env.PAYMENT_DEMO_ENABLED !== undefined
    ? process.env.PAYMENT_DEMO_ENABLED === 'true'
    : nodeEnv !== 'production' && !hasWompiKeys;

const env = {
  nodeEnv,
  port: Number.parseInt(process.env.PORT || '5050', 10),
  frontendUrls: (process.env.FRONTEND_URL || 'http://localhost:5175')
    .split(',')
    .map((url) => url.trim())
    .filter(Boolean),
  databaseUrl: process.env.DATABASE_URL || '',
  smtpHost: process.env.SMTP_HOST || '',
  smtpPort: Number.parseInt(process.env.SMTP_PORT || '587', 10),
  smtpUser: process.env.SMTP_USER || '',
  smtpPass: process.env.SMTP_PASS || '',
  adminEmail: process.env.EMAIL_TO || 'contacto@tecnianova.site',
  emailFrom: process.env.EMAIL_FROM || 'TECNIANOVA <contacto@tecnianova.site>',
  siteUrl: (process.env.SITE_URL || 'https://tecnianova.site').replace(/\/+$/, ''),
  whatsappLink: process.env.WHATSAPP_LINK || 'https://wa.me/573194638932',
  adminApiKey: process.env.ADMIN_API_KEY || '',

  // Pagos — Wompi (Colombia: tarjetas, PSE, Nequi, Bancolombia) + modo demo en desarrollo
  paymentProvider: (process.env.PAYMENT_PROVIDER || (hasWompiKeys ? 'wompi' : 'demo')).trim().toLowerCase(),
  paymentPublicKey,
  paymentPrivateKey,
  paymentIntegritySecret,
  paymentEventsSecret,
  paymentDemoEnabled,
  paymentOrderTtlMinutes: Number.parseInt(process.env.PAYMENT_ORDER_TTL_MINUTES || '30', 10),
};

export default env;
