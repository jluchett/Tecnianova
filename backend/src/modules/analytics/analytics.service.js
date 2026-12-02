import { AppError } from '../../shared/errors/AppError.js';
import * as analyticsRepository from './analytics.repository.js';

const ALLOWED_EVENTS = new Set([
  'page_view',
  'cta_click',
  'contact_submitted',
  'booking_created',
  'checkout_started',
  'payment_approved',
]);

function normalizeReferrer(raw) {
  const str = String(raw || '').trim();
  if (!str) return '';
  try {
    const url = new URL(str);
    const host = url.hostname.replace(/^www\./, '');
    // Ignorar auto-referencias internas del mismo dominio
    if (host === 'tecnianova.site' || host === 'localhost') return '';
    return host.slice(0, 255);
  } catch {
    return str.slice(0, 255);
  }
}

export async function trackEvent(payload) {
  const input = payload || {};
  const eventType = String(input.eventType || '').trim();

  if (!ALLOWED_EVENTS.has(eventType)) {
    throw new AppError(422, 'VALIDATION_ERROR', 'eventType inválido.');
  }

  const rawPath = String(input.path || '/').trim();
  const path = (rawPath.startsWith('/') ? rawPath : `/${rawPath}`).split('?')[0].slice(0, 255);

  // Nunca registrar navegación dentro del panel administrativo
  if (path.startsWith('/admin')) {
    return { tracked: false };
  }

  await analyticsRepository.recordEvent({
    eventType,
    path,
    label: String(input.label || '').trim().slice(0, 160),
    referrer: normalizeReferrer(input.referrer),
    utmSource: String(input.utmSource || '').trim().slice(0, 100),
    utmMedium: String(input.utmMedium || '').trim().slice(0, 100),
    utmCampaign: String(input.utmCampaign || '').trim().slice(0, 100),
  });

  return { tracked: true };
}

export async function getAnalyticsSummary(days) {
  return analyticsRepository.getSummary(days);
}
