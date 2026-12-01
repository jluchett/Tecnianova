import { Router } from 'express';
import {
  createBookingHandler,
  getCatalogHandler,
  getSlotsHandler,
  listBookingsHandler,
  updateBookingStatusHandler,
} from './booking.controller.js';
import { requireAdminKey } from '../../shared/middleware/requireAdminKey.js';
import { createRateLimiter } from '../../shared/middleware/rateLimit.js';

const router = Router();

const bookingSubmitLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: 'Has realizado demasiadas reservas recientes. Intenta nuevamente en unos minutos.',
});

const bookingSlotsLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 120,
  message: 'Demasiadas consultas de disponibilidad. Intenta en unos minutos.',
});

const adminBookingsLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 60,
  message: 'Demasiadas solicitudes administrativas. Intenta en unos minutos.',
});

router.get('/services', getCatalogHandler);
router.get('/slots', bookingSlotsLimiter, getSlotsHandler);
router.post('/', bookingSubmitLimiter, createBookingHandler);
router.get('/', adminBookingsLimiter, requireAdminKey, listBookingsHandler);
router.patch('/:id/status', adminBookingsLimiter, requireAdminKey, updateBookingStatusHandler);

export default router;
