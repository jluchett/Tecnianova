import {
  BOOKING_SLOTS,
  findBookableService,
  getBogotaNow,
  isWeekday,
} from './booking.catalog.js';

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateBookingDate(dateStr) {
  const clean = String(dateStr || '').trim();
  if (!DATE_REGEX.test(clean)) {
    return { valid: false, error: 'date: formato inválido (usa YYYY-MM-DD).' };
  }

  const { validDate, weekday } = isWeekday(clean);
  if (!validDate) {
    return { valid: false, error: 'date: fecha inexistente.' };
  }

  const now = getBogotaNow();
  if (clean < now.dateStr) {
    return { valid: false, error: 'date: no puedes agendar en una fecha pasada.' };
  }

  // Máximo 60 días hacia adelante
  const maxDate = new Date(Date.now() + 60 * 24 * 60 * 60 * 1000);
  const maxStr = maxDate.toISOString().slice(0, 10);
  if (clean > maxStr) {
    return { valid: false, error: 'date: solo se permiten reservas hasta 60 días adelante.' };
  }

  return { valid: true, value: clean, weekday, isToday: clean === now.dateStr };
}

export function isSlotBookableForDate(dateStr, timeSlot) {
  const now = getBogotaNow();
  if (dateStr > now.dateStr) return true;
  if (dateStr < now.dateStr) return false;

  const [hh, mm] = timeSlot.split(':').map(Number);
  const slotMinutes = hh * 60 + mm;
  // Exigir al menos 60 minutos de anticipación el mismo día
  return slotMinutes >= now.totalMinutes + 60;
}

export function validateBookingInput(input) {
  const payload = input || {};
  const errors = [];

  const serviceSlug = String(payload.serviceSlug || '').trim();
  const service = findBookableService(serviceSlug);
  if (!service) {
    errors.push('serviceSlug: selecciona un servicio válido.');
  }

  const dateCheck = validateBookingDate(payload.date);
  if (!dateCheck.valid) {
    errors.push(dateCheck.error);
  } else if (!dateCheck.weekday) {
    errors.push('date: la agenda está disponible de lunes a viernes.');
  }

  const timeSlot = String(payload.timeSlot || '').trim();
  if (!BOOKING_SLOTS.includes(timeSlot)) {
    errors.push('timeSlot: horario no disponible en la agenda (09:00–17:00 UTC-5).');
  } else if (dateCheck.valid && !isSlotBookableForDate(dateCheck.value, timeSlot)) {
    errors.push('timeSlot: elige un horario con al menos 1 hora de anticipación.');
  }

  const name = String(payload.name || '').trim();
  if (!name) errors.push('name: el nombre es obligatorio.');

  const email = String(payload.email || '').trim();
  if (!email) {
    errors.push('email: el correo es obligatorio.');
  } else if (!EMAIL_REGEX.test(email)) {
    errors.push('email: formato inválido.');
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    value: {
      serviceSlug: service.slug,
      serviceName: service.name,
      modality: service.modality,
      sessionsCount: service.sessionsCount,
      durationMinutes: service.durationMinutes,
      priceCop: service.priceCop,
      currency: service.currency,
      paymentRequired: Boolean(service.paymentRequired),
      paymentStatus: service.paymentRequired ? 'PENDING' : 'NOT_REQUIRED',
      date: dateCheck.value,
      timeSlot,
      name: name.slice(0, 150),
      email: email.slice(0, 255),
      company: String(payload.company || '').trim().slice(0, 150),
      notes: String(payload.notes || '').trim().slice(0, 2000),
    },
  };
}
