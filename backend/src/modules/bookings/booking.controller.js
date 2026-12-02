import { asyncHandler } from '../../shared/middleware/asyncHandler.js';
import {
  createBooking,
  getAvailableSlots,
  getBookingCatalog,
  listBookings,
  updateBookingStatus,
} from './booking.service.js';

export const getCatalogHandler = asyncHandler(async (req, res) => {
  res.json({ success: true, data: getBookingCatalog() });
});

export const getSlotsHandler = asyncHandler(async (req, res) => {
  const data = await getAvailableSlots(req.query.date);
  res.json({ success: true, data });
});

export const createBookingHandler = asyncHandler(async (req, res) => {
  const returnOrigin = req.get('origin') || '';
  const booking = await createBooking(req.body, { returnOrigin });
  res.status(201).json({ success: true, data: booking });
});

export const listBookingsHandler = asyncHandler(async (req, res) => {
  const bookings = await listBookings();
  res.json({ success: true, data: bookings });
});

export const updateBookingStatusHandler = asyncHandler(async (req, res) => {
  const booking = await updateBookingStatus(req.params.id, req.body?.status);
  res.json({ success: true, data: booking });
});
