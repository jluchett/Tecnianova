import { Router } from 'express';
import {
  getOrderStatusHandler,
  getPaymentConfigHandler,
  listAdminOrdersHandler,
  retryOrderHandler,
  simulateDemoPaymentHandler,
  updateAdminOrderStatusHandler,
  wompiWebhookHandler,
} from './payment.controller.js';
import { requireAdminKey } from '../../shared/middleware/requireAdminKey.js';
import { createRateLimiter } from '../../shared/middleware/rateLimit.js';

const router = Router();

const orderLookupLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 120,
  message: 'Demasiadas consultas de estado de pago. Intenta en unos minutos.',
});

const retryLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Has realizado demasiados reintentos de pago. Intenta nuevamente en unos minutos.',
});

const webhookLimiter = createRateLimiter({
  windowMs: 5 * 60 * 1000,
  max: 300,
  message: 'Límite de webhooks excedido.',
});

const adminOrdersLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 60,
  message: 'Demasiadas solicitudes administrativas. Intenta en unos minutos.',
});

// Públicos
router.get('/config', getPaymentConfigHandler);
router.get('/orders/:reference', orderLookupLimiter, getOrderStatusHandler);
router.post('/orders/:reference/retry', retryLimiter, retryOrderHandler);
router.post('/webhooks/wompi', webhookLimiter, wompiWebhookHandler);
router.post('/demo/simulate', retryLimiter, simulateDemoPaymentHandler);

// Administrativos
router.get('/orders', adminOrdersLimiter, requireAdminKey, listAdminOrdersHandler);
router.patch('/orders/:id/status', adminOrdersLimiter, requireAdminKey, updateAdminOrderStatusHandler);

export default router;
