import { AppError } from '../../shared/errors/AppError.js';
import {
  BOOKABLE_SERVICES,
  BOOKING_CURRENCY,
  BOOKING_SLOTS,
  BOOKING_STATUSES,
  BOOKING_TIMEZONE,
  buildGoogleCalendarUrl,
} from './booking.catalog.js';
import {
  isSlotBookableForDate,
  validateBookingDate,
  validateBookingInput,
} from './booking.validation.js';
import * as bookingRepository from './booking.repository.js';
import { notifyBookingCreated } from '../notifications/notification.service.js';
import {
  createOrderForBooking,
  expireStaleOrders,
  getPublicPaymentConfig,
} from '../payments/payment.service.js';

export function getBookingCatalog() {
  return {
    timezone: BOOKING_TIMEZONE,
    currency: BOOKING_CURRENCY,
    schedule: 'Lunes a viernes, 9:00 a 18:00 (hora Colombia, UTC-5)',
    gateway: getPublicPaymentConfig(),
    services: BOOKABLE_SERVICES,
  };
}

export async function getAvailableSlots(dateStr) {
  await expireStaleOrders();

  const dateCheck = validateBookingDate(dateStr);
  if (!dateCheck.valid) {
    throw new AppError(422, 'VALIDATION_ERROR', dateCheck.error);
  }

  if (!dateCheck.weekday) {
    return {
      date: dateCheck.value,
      timezone: BOOKING_TIMEZONE,
      isWeekend: true,
      slots: [],
    };
  }

  const occupied = new Set(await bookingRepository.getBookedSlotsByDate(dateCheck.value));
  const slots = BOOKING_SLOTS.map((time) => ({
    time,
    available: !occupied.has(time) && isSlotBookableForDate(dateCheck.value, time),
  }));

  return {
    date: dateCheck.value,
    timezone: BOOKING_TIMEZONE,
    isWeekend: false,
    slots,
  };
}

export async function createBooking(payload, { returnOrigin = '' } = {}) {
  await expireStaleOrders();

  const result = validateBookingInput(payload);
  if (!result.valid) {
    throw new AppError(422, 'VALIDATION_ERROR', result.errors.join(' '));
  }

  const booking = await bookingRepository.createBooking(result.value);
  const calendarUrl = buildGoogleCalendarUrl(booking);

  if (booking.paymentRequired) {
    try {
      const { order, checkout } = await createOrderForBooking(booking, { returnOrigin });
      return {
        ...booking,
        calendarUrl,
        order,
        checkout,
      };
    } catch (err) {
      // Liberar el horario inmediatamente si la pasarela no está disponible
      await bookingRepository
        .updateBookingPaymentOutcome(booking.id, {
          paymentStatus: 'ERROR',
          bookingStatus: 'CANCELLED',
        })
        .catch(() => {});
      throw err;
    }
  }

  const enriched = { ...booking, calendarUrl, order: null, checkout: null };

  notifyBookingCreated(enriched).catch((err) => {
    console.error('[notifications] error al notificar reserva:', err);
  });

  return enriched;
}

export async function listBookings() {
  await expireStaleOrders();
  const bookings = await bookingRepository.listBookings();
  return bookings.map((b) => ({ ...b, calendarUrl: buildGoogleCalendarUrl(b) }));
}

export async function updateBookingStatus(id, status) {
  if (!BOOKING_STATUSES.includes(status)) {
    throw new AppError(
      422,
      'VALIDATION_ERROR',
      `Estado inválido. Valores permitidos: ${BOOKING_STATUSES.join(', ')}.`
    );
  }

  const booking = await bookingRepository.updateBookingStatus(id, status);
  if (!booking) {
    throw new AppError(404, 'NOT_FOUND', 'Reserva no encontrada.');
  }

  return { ...booking, calendarUrl: buildGoogleCalendarUrl(booking) };
}
