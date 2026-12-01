import { Router } from 'express';
import { getAnalyticsSummaryHandler, trackEventHandler } from './analytics.controller.js';
import { requireAdminKey } from '../../shared/middleware/requireAdminKey.js';
import { createRateLimiter } from '../../shared/middleware/rateLimit.js';

const router = Router();

const trackLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 150,
  message: 'Límite de eventos alcanzado.',
});

const adminAnalyticsLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 60,
  message: 'Demasiadas consultas de analytics.',
});

router.post('/event', trackLimiter, trackEventHandler);
router.get('/summary', adminAnalyticsLimiter, requireAdminKey, getAnalyticsSummaryHandler);

export default router;
