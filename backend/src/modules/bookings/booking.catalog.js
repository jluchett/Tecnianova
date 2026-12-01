export const BOOKING_TIMEZONE = 'America/Bogota';
export const BOOKING_UTC_OFFSET_HOURS = -5; // Colombia no usa horario de verano

export const BOOKING_STATUSES = [
  'PENDING',
  'CONFIRMED',
  'CANCELLED',
  'COMPLETED',
  'NO_SHOW',
];

export const DEFAULT_BOOKING_STATUS = 'PENDING';

export const BOOKING_SLOTS = [
  '09:00',
  '10:00',
  '11:00',
  '12:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
];

export const BOOKABLE_SERVICES = [
  {
    slug: 'discovery-call',
    name: 'Discovery Call',
    durationMinutes: 30,
    badge: 'Gratuita · 30 min',
    description:
      'Conversación inicial para entender tu contexto, resolver dudas clave y definir si y cómo podemos ayudarte.',
  },
  {
    slug: 'consultoria',
    name: 'Consultoría Tecnológica',
    durationMinutes: 60,
    badge: 'Sesión 1:1 · 60 min',
    description:
      'Sesión enfocada en analizar un reto técnico, arquitectura, automatización o estrategia de IA para tu proyecto.',
  },
  {
    slug: 'mentoria',
    name: 'Mentoría Tecnológica',
    durationMinutes: 60,
    badge: 'Acompañamiento · 60 min',
    description:
      'Sesión práctica 1 a 1 sobre desarrollo web, React, Node.js, APIs, bases de datos o implementación de IA.',
  },
];

export function findBookableService(slug) {
  return BOOKABLE_SERVICES.find((s) => s.slug === slug) || null;
}

export function getBogotaNow() {
  // Desplaza el reloj UTC en -5h para leer fecha/hora local de Colombia sin depender del TZ del SO.
  const shifted = new Date(Date.now() + BOOKING_UTC_OFFSET_HOURS * 60 * 60 * 1000);
  const year = shifted.getUTCFullYear();
  const month = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  const day = String(shifted.getUTCDate()).padStart(2, '0');
  const hours = shifted.getUTCHours();
  const minutes = shifted.getUTCMinutes();

  return {
    dateStr: `${year}-${month}-${day}`,
    hours,
    minutes,
    totalMinutes: hours * 60 + minutes,
  };
}

export function isWeekday(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (
    dt.getUTCFullYear() !== y ||
    dt.getUTCMonth() + 1 !== m ||
    dt.getUTCDate() !== d
  ) {
    return { validDate: false, weekday: false };
  }
  const dow = dt.getUTCDay(); // 0=Dom, 6=Sab
  return { validDate: true, weekday: dow >= 1 && dow <= 5 };
}

export function buildGoogleCalendarUrl(booking) {
  const [y, m, d] = String(booking.date).slice(0, 10).split('-').map(Number);
  const [hh, mm] = String(booking.timeSlot).split(':').map(Number);
  // Convertir hora local UTC-5 a UTC sumando 5 horas.
  const startUtc = new Date(Date.UTC(y, m - 1, d, hh - BOOKING_UTC_OFFSET_HOURS, mm, 0));
  const endUtc = new Date(startUtc.getTime() + (booking.durationMinutes || 30) * 60 * 1000);

  const fmt = (dt) =>
    dt.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${booking.serviceName} — TECNIANOVA`,
    dates: `${fmt(startUtc)}/${fmt(endUtc)}`,
    details: [
      `Sesión agendada con TECNIANOVA (${booking.serviceName}).`,
      booking.notes ? `Notas: ${booking.notes}` : '',
      'Enlace de reunión: se enviará por correo antes de la sesión.',
    ]
      .filter(Boolean)
      .join('\n'),
    location: 'Reunión en línea (TECNIANOVA)',
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
