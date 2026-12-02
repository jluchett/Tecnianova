import { asyncHandler } from '../../shared/middleware/asyncHandler.js';
import {
  getPublicOrderStatus,
  getPublicPaymentConfig,
  handleWompiWebhook,
  listAdminOrders,
  retryOrderCheckout,
  simulateDemoWebhook,
  updateAdminOrderStatus,
} from './payment.service.js';

export const getPaymentConfigHandler = asyncHandler(async (req, res) => {
  res.json({ success: true, data: getPublicPaymentConfig() });
});

export const getOrderStatusHandler = asyncHandler(async (req, res) => {
  const data = await getPublicOrderStatus(req.params.reference, {
    transactionId: req.query.id ? String(req.query.id) : '',
  });
  res.json({ success: true, data });
});

export const retryOrderHandler = asyncHandler(async (req, res) => {
  const returnOrigin = req.get('origin') || '';
  const data = await retryOrderCheckout(req.params.reference, { returnOrigin });
  res.status(201).json({ success: true, data });
});

export const wompiWebhookHandler = asyncHandler(async (req, res) => {
  const headerChecksum = req.get('x-event-checksum') || '';
  const result = await handleWompiWebhook(req.body, headerChecksum, { useDemoSecret: false });
  res.status(200).json({
    success: true,
    data: {
      received: true,
      ignored: Boolean(result.ignored),
      duplicate: Boolean(result.duplicate),
      orderStatus: result.order?.status || null,
      bookingStatus: result.booking?.status || null,
    },
  });
});

export const simulateDemoPaymentHandler = asyncHandler(async (req, res) => {
  const data = await simulateDemoWebhook({
    reference: req.body?.reference,
    outcome: req.body?.outcome,
    paymentMethodType: req.body?.paymentMethodType,
  });
  res.json({ success: true, data });
});

export const listAdminOrdersHandler = asyncHandler(async (req, res) => {
  const data = await listAdminOrders();
  res.json({ success: true, data });
});

export const updateAdminOrderStatusHandler = asyncHandler(async (req, res) => {
  const data = await updateAdminOrderStatus(req.params.id, req.body?.status);
  res.json({ success: true, data });
});
