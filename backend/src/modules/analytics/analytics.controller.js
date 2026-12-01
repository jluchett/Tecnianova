import { asyncHandler } from '../../shared/middleware/asyncHandler.js';
import { getAnalyticsSummary, trackEvent } from './analytics.service.js';

export const trackEventHandler = asyncHandler(async (req, res) => {
  const result = await trackEvent(req.body);
  res.status(202).json({ success: true, data: result });
});

export const getAnalyticsSummaryHandler = asyncHandler(async (req, res) => {
  const summary = await getAnalyticsSummary(req.query.days);
  res.json({ success: true, data: summary });
});
