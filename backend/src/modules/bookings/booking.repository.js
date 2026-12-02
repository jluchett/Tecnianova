import { BOOKING_TIMEZONE, DEFAULT_BOOKING_STATUS } from './booking.catalog.js';
import { getPool } from '../../shared/database/pool.js';
import { AppError } from '../../shared/errors/AppError.js';

const memoryBookings = new Map();
let sequence = 0;

const SELECT_COLUMNS = `
  id, service_slug, service_name,
  modality, sessions_count, price_cop, currency,
  payment_required, payment_status,
  TO_CHAR(booking_date, 'YYYY-MM-DD') AS booking_date,
  time_slot, duration_minutes, timezone,
  name, email, company, notes, status,
  created_at, updated_at
`;

function mapRow(row) {
  if (!row) return null;
  return {
    id: String(row.id),
    serviceSlug: row.service_slug,
    serviceName: row.service_name,
    modality: row.modality || 'single',
    sessionsCount: Number(row.sessions_count || 1),
    priceCop: Number(row.price_cop || 0),
    currency: row.currency || 'COP',
    paymentRequired: Boolean(row.payment_required),
    paymentStatus: row.payment_status || 'NOT_REQUIRED',
    date: String(row.booking_date).slice(0, 10),
    timeSlot: row.time_slot,
    durationMinutes: Number(row.duration_minutes),
    timezone: row.timezone || BOOKING_TIMEZONE,
    name: row.name,
    email: row.email,
    company: row.company || '',
    notes: row.notes || '',
    status: row.status,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
    updatedAt: row.updated_at instanceof Date ? row.updated_at.toISOString() : row.updated_at,
  };
}

export async function getBookedSlotsByDate(date) {
  const db = getPool();
  if (!db) {
    return Array.from(memoryBookings.values())
      .filter((b) => b.date === date && (b.status === 'PENDING' || b.status === 'CONFIRMED'))
      .map((b) => b.timeSlot);
  }

  const { rows } = await db.query(
    `SELECT time_slot
     FROM bookings
     WHERE booking_date = $1
       AND status IN ('PENDING', 'CONFIRMED')`,
    [date]
  );

  return rows.map((r) => r.time_slot);
}

export async function createBooking(data) {
  const db = getPool();
  if (!db) {
    const conflict = Array.from(memoryBookings.values()).find(
      (b) =>
        b.date === data.date &&
        b.timeSlot === data.timeSlot &&
        (b.status === 'PENDING' || b.status === 'CONFIRMED')
    );
    if (conflict) {
      throw new AppError(
        409,
        'SLOT_UNAVAILABLE',
        'Ese horario ya fue reservado. Por favor elige otro.'
      );
    }

    const id = String((sequence += 1));
    const now = new Date().toISOString();
    const record = {
      id,
      ...data,
      timezone: BOOKING_TIMEZONE,
      status: DEFAULT_BOOKING_STATUS,
      createdAt: now,
      updatedAt: now,
    };
    memoryBookings.set(id, record);
    return record;
  }

  try {
    const { rows } = await db.query(
      `INSERT INTO bookings (
         service_slug, service_name, modality, sessions_count,
         price_cop, currency, payment_required, payment_status,
         booking_date, time_slot, duration_minutes, timezone,
         name, email, company, notes, status
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
       RETURNING ${SELECT_COLUMNS}`,
      [
        data.serviceSlug,
        data.serviceName,
        data.modality || 'single',
        data.sessionsCount || 1,
        data.priceCop || 0,
        data.currency || 'COP',
        Boolean(data.paymentRequired),
        data.paymentStatus || (data.paymentRequired ? 'PENDING' : 'NOT_REQUIRED'),
        data.date,
        data.timeSlot,
        data.durationMinutes,
        BOOKING_TIMEZONE,
        data.name,
        data.email,
        data.company || '',
        data.notes || '',
        DEFAULT_BOOKING_STATUS,
      ]
    );

    return mapRow(rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      throw new AppError(
        409,
        'SLOT_UNAVAILABLE',
        'Ese horario ya fue reservado. Por favor elige otro.'
      );
    }
    throw err;
  }
}

export async function getBookingById(id) {
  const db = getPool();
  if (!db) {
    return memoryBookings.get(String(id)) || null;
  }

  if (!/^\d+$/.test(String(id))) return null;

  const { rows } = await db.query(
    `SELECT ${SELECT_COLUMNS}
     FROM bookings
     WHERE id = $1`,
    [Number(id)]
  );

  return mapRow(rows[0]);
}

export async function listBookings() {
  const db = getPool();
  if (!db) {
    return Array.from(memoryBookings.values()).reverse();
  }

  const { rows } = await db.query(
    `SELECT ${SELECT_COLUMNS}
     FROM bookings
     ORDER BY booking_date DESC, time_slot DESC, created_at DESC`
  );

  return rows.map(mapRow);
}

export async function updateBookingStatus(id, status) {
  const db = getPool();
  if (!db) {
    const record = memoryBookings.get(String(id));
    if (!record) return null;
    record.status = status;
    record.updatedAt = new Date().toISOString();
    return record;
  }

  if (!/^\d+$/.test(String(id))) return null;

  const { rows } = await db.query(
    `UPDATE bookings
     SET status = $2, updated_at = NOW()
     WHERE id = $1
     RETURNING ${SELECT_COLUMNS}`,
    [Number(id), status]
  );

  return mapRow(rows[0]);
}

export async function updateBookingPaymentOutcome(id, { paymentStatus, bookingStatus }) {
  const db = getPool();
  if (!db) {
    const record = memoryBookings.get(String(id));
    if (!record) return null;
    if (paymentStatus) record.paymentStatus = paymentStatus;
    if (bookingStatus) record.status = bookingStatus;
    record.updatedAt = new Date().toISOString();
    return record;
  }

  if (!/^\d+$/.test(String(id))) return null;

  const { rows } = await db.query(
    `UPDATE bookings
     SET payment_status = COALESCE($2, payment_status),
         status = COALESCE($3, status),
         updated_at = NOW()
     WHERE id = $1
     RETURNING ${SELECT_COLUMNS}`,
    [Number(id), paymentStatus || null, bookingStatus || null]
  );

  return mapRow(rows[0]);
}
