import { Router } from 'express';
import {
  createContactHandler,
  listContactsHandler,
  updateContactStatusHandler,
} from './contact.controller.js';
import { requireAdminKey } from '../../shared/middleware/requireAdminKey.js';
import { createRateLimiter } from '../../shared/middleware/rateLimit.js';

const router = Router();

const contactSubmitLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: 'Has enviado demasiados mensajes. Por favor intenta nuevamente en unos minutos.',
});

const adminContactsLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: 'Demasiadas solicitudes administrativas. Intenta nuevamente en unos minutos.',
});

router.post('/', contactSubmitLimiter, createContactHandler);
router.get('/', adminContactsLimiter, requireAdminKey, listContactsHandler);
router.patch('/:id/status', adminContactsLimiter, requireAdminKey, updateContactStatusHandler);

export default router;
