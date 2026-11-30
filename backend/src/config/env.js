import 'dotenv/config';

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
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
  siteUrl: process.env.SITE_URL || 'https://tecnianova.site',
  whatsappLink: process.env.WHATSAPP_LINK || 'https://wa.me/573194638932',
  adminApiKey: process.env.ADMIN_API_KEY || '',
};

export default env;
