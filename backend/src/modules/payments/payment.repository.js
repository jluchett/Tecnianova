import { getPool } from '../../shared/database/pool.js';
import * as bookingRepository from '../bookings/booking.repository.js';

const memoryOrders = new Map(); // id -> order
const memoryOrdersByRef = new Map(); // reference -> order
const memoryPayments = new Map(); // id -> payment
let orderSeq = 0;
let paymentSeq = 0;

function mapOrderRow(row) {
  if (!row) return null;
  return {
    id: String(row.id),
    reference: row.reference,
    bookingId: String(row.booking_id),
    serviceSlug: row.service_slug,
    serviceName: row.service_name,
    modality: row.modality || 'single',
    sessionsCount: Number(row.sessions_count || 1),
    amountCop: Number(row.amount_cop),
    amountInCents: Number(row.amount_in_cents),
    currency: row.currency || 'COP',
    customerName: row.customer_name,
    customerEmail: row.customer_email,
    provider: row.provider || 'wompi',
    status: row.status,
    expiresAt: row.expires_at instanceof Date ? row.expires_at.toISOString() : row.expires_at,
    paidAt: row.paid_at instanceof Date ? row.paid_at.toISOString() : row.paid_at || null,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
    updatedAt: row.updated_at instanceof Date ? row.updated_at.toISOString() : row.updated_at,
  };
}

function mapPaymentRow(row) {
  if (!row) return null;
  return {
    id: String(row.id),
    orderId: String(row.order_id),
    provider: row.provider || 'wompi',
    providerTxId: row.provider_tx_id || null,
    reference: row.reference,
    amountInCents: Number(row.amount_in_cents),
    currency: row.currency || 'COP',
    paymentMethodType: row.payment_method_type || '',
    status: row.status,
    statusMessage: row.status_message || '',
    signatureVerified: Boolean(row.signature_verified),
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
    updatedAt: row.updated_at instanceof Date ? row.updated_at.toISOString() : row.updated_at,
  };
}

/**
 * Libera automáticamente órdenes PENDING expiradas y cancela su reserva impaga
 * para no bloquear horarios indefinidamente.
 */
export async function expireStalePendingOrders() {
  const db = getPool();
  const nowMs = Date.now();

  if (!db) {
    let expiredCount = 0;
    for (const order of memoryOrders.values()) {
      if (order.status === 'PENDING' && new Date(order.expiresAt).getTime() <= nowMs) {
        order.status = 'EXPIRED';
        order.updatedAt = new Date().toISOString();
        const booking = await bookingRepository.getBookingById(order.bookingId);
        if (booking && booking.paymentRequired && booking.status === 'PENDING' && booking.paymentStatus !== 'APPROVED') {
          await bookingRepository.updateBookingPaymentOutcome(booking.id, {
            paymentStatus: 'EXPIRED',
            bookingStatus: 'CANCELLED',
          });
        }
        expiredCount += 1;
      }
    }
    return expiredCount;
  }

  const { rows } = await db.query(
    `UPDATE orders
     SET status = 'EXPIRED', updated_at = NOW()
     WHERE status = 'PENDING' AND expires_at <= NOW()
     RETURNING id, booking_id`
  );

  if (rows.length > 0) {
    const bookingIds = [...new Set(rows.map((r) => Number(r.booking_id)))];
    await db.query(
      `UPDATE bookings b
       SET status = 'CANCELLED',
           payment_status = 'EXPIRED',
           updated_at = NOW()
       WHERE b.id = ANY($1::int[])
         AND b.payment_required = TRUE
         AND b.status = 'PENDING'
         AND NOT EXISTS (
           SELECT 1 FROM orders o
           WHERE o.booking_id = b.id
             AND o.status IN ('PENDING', 'APPROVED')
         )`,
      [bookingIds]
    );
  }

  return rows.length;
}

export async function createOrder(data) {
  const db = getPool();
  if (!db) {
    const id = String((orderSeq += 1));
    const now = new Date().toISOString();
    const record = {
      id,
      reference: data.reference,
      bookingId: String(data.bookingId),
      serviceSlug: data.serviceSlug,
      serviceName: data.serviceName,
      modality: data.modality || 'single',
      sessionsCount: Number(data.sessionsCount || 1),
      amountCop: Number(data.amountCop),
      amountInCents: Number(data.amountInCents),
      currency: data.currency || 'COP',
      customerName: data.customerName,
      customerEmail: data.customerEmail,
      provider: data.provider || 'wompi',
      status: 'PENDING',
      expiresAt: data.expiresAt,
      paidAt: null,
      createdAt: now,
      updatedAt: now,
    };
    memoryOrders.set(id, record);
    memoryOrdersByRef.set(record.reference, record);
    return { ...record };
  }

  const { rows } = await db.query(
    `INSERT INTO orders (
       reference, booking_id, service_slug, service_name, modality, sessions_count,
       amount_cop, amount_in_cents, currency, customer_name, customer_email,
       provider, status, expires_at
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, 'PENDING', $13)
     RETURNING *`,
    [
      data.reference,
      Number(data.bookingId),
      data.serviceSlug,
      data.serviceName,
      data.modality || 'single',
      Number(data.sessionsCount || 1),
      Number(data.amountCop),
      Number(data.amountInCents),
      data.currency || 'COP',
      data.customerName,
      data.customerEmail,
      data.provider || 'wompi',
      data.expiresAt,
    ]
  );

  return mapOrderRow(rows[0]);
}

export async function getOrderByReference(reference) {
  const db = getPool();
  if (!db) {
    const order = memoryOrdersByRef.get(String(reference));
    return order ? { ...order } : null;
  }

  const { rows } = await db.query(
    `SELECT * FROM orders WHERE reference = $1`,
    [String(reference)]
  );
  return mapOrderRow(rows[0]);
}

export async function getOrderById(id) {
  const db = getPool();
  if (!db) {
    const order = memoryOrders.get(String(id));
    return order ? { ...order } : null;
  }

  if (!/^\d+$/.test(String(id))) return null;
  const { rows } = await db.query(`SELECT * FROM orders WHERE id = $1`, [Number(id)]);
  return mapOrderRow(rows[0]);
}

export async function getPaymentsByOrderId(orderId) {
  const db = getPool();
  if (!db) {
    return Array.from(memoryPayments.values())
      .filter((p) => p.orderId === String(orderId))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  if (!/^\d+$/.test(String(orderId))) return [];
  const { rows } = await db.query(
    `SELECT * FROM payments WHERE order_id = $1 ORDER BY created_at DESC`,
    [Number(orderId)]
  );
  return rows.map(mapPaymentRow);
}

export async function upsertPayment(data) {
  const db = getPool();
  if (!db) {
    const existing = data.providerTxId
      ? Array.from(memoryPayments.values()).find((p) => p.providerTxId === data.providerTxId)
      : null;

    if (existing) {
      const unchanged = existing.status === data.status;
      existing.status = data.status;
      existing.statusMessage = data.statusMessage || existing.statusMessage;
      existing.paymentMethodType = data.paymentMethodType || existing.paymentMethodType;
      existing.signatureVerified = Boolean(data.signatureVerified);
      existing.updatedAt = new Date().toISOString();
      return { payment: { ...existing }, duplicate: unchanged };
    }

    const id = String((paymentSeq += 1));
    const now = new Date().toISOString();
    const record = {
      id,
      orderId: String(data.orderId),
      provider: data.provider || 'wompi',
      providerTxId: data.providerTxId || null,
      reference: data.reference,
      amountInCents: Number(data.amountInCents),
      currency: data.currency || 'COP',
      paymentMethodType: data.paymentMethodType || '',
      status: data.status,
      statusMessage: data.statusMessage || '',
      signatureVerified: Boolean(data.signatureVerified),
      createdAt: now,
      updatedAt: now,
    };
    memoryPayments.set(id, record);
    return { payment: { ...record }, duplicate: false };
  }

  if (data.providerTxId) {
    const existingRes = await db.query(
      `SELECT * FROM payments WHERE provider_tx_id = $1`,
      [data.providerTxId]
    );

    if (existingRes.rows[0]) {
      const prev = existingRes.rows[0];
      const unchanged = prev.status === data.status;
      const { rows } = await db.query(
        `UPDATE payments
         SET status = $2,
             status_message = $3,
             payment_method_type = COALESCE(NULLIF($4, ''), payment_method_type),
             signature_verified = $5,
             raw_payload = $6::jsonb,
             updated_at = NOW()
         WHERE id = $1
         RETURNING *`,
        [
          prev.id,
          data.status,
          data.statusMessage || '',
          data.paymentMethodType || '',
          Boolean(data.signatureVerified),
          JSON.stringify(data.rawPayload || {}),
        ]
      );
      return { payment: mapPaymentRow(rows[0]), duplicate: unchanged };
    }
  }

  const { rows } = await db.query(
    `INSERT INTO payments (
       order_id, provider, provider_tx_id, reference, amount_in_cents,
       currency, payment_method_type, status, status_message,
       signature_verified, raw_payload
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11::jsonb)
     RETURNING *`,
    [
      Number(data.orderId),
      data.provider || 'wompi',
      data.providerTxId || null,
      data.reference,
      Number(data.amountInCents),
      data.currency || 'COP',
      data.paymentMethodType || '',
      data.status,
      data.statusMessage || '',
      Boolean(data.signatureVerified),
      JSON.stringify(data.rawPayload || {}),
    ]
  );

  return { payment: mapPaymentRow(rows[0]), duplicate: false };
}

export async function updateOrderStatus(orderId, { status, paidAt = null }) {
  const db = getPool();
  if (!db) {
    const order = memoryOrders.get(String(orderId));
    if (!order) return null;
    order.status = status;
    if (paidAt) order.paidAt = paidAt;
    order.updatedAt = new Date().toISOString();
    return { ...order };
  }

  if (!/^\d+$/.test(String(orderId))) return null;
  const { rows } = await db.query(
    `UPDATE orders
     SET status = $2,
         paid_at = COALESCE($3, paid_at),
         updated_at = NOW()
     WHERE id = $1
     RETURNING *`,
    [Number(orderId), status, paidAt]
  );

  return mapOrderRow(rows[0]);
}

export async function listOrdersWithDetails() {
  const db = getPool();
  if (!db) {
    const orders = Array.from(memoryOrders.values()).sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );
    const enriched = await Promise.all(
      orders.map(async (order) => {
        const booking = await bookingRepository.getBookingById(order.bookingId);
        const payments = await getPaymentsByOrderId(order.id);
        return {
          ...order,
          booking: booking
            ? {
                id: booking.id,
                date: booking.date,
                timeSlot: booking.timeSlot,
                durationMinutes: booking.durationMinutes,
                status: booking.status,
                company: booking.company,
              }
            : null,
          payments,
          latestPayment: payments[0] || null,
        };
      })
    );
    return enriched;
  }

  const { rows: orderRows } = await db.query(
    `SELECT
       o.*,
       TO_CHAR(b.booking_date, 'YYYY-MM-DD') AS booking_date,
       b.time_slot AS booking_time_slot,
       b.duration_minutes AS booking_duration_minutes,
       b.status AS booking_status,
       b.company AS booking_company
     FROM orders o
     LEFT JOIN bookings b ON b.id = o.booking_id
     ORDER BY o.created_at DESC`
  );

  const { rows: paymentRows } = await db.query(
    `SELECT * FROM payments ORDER BY created_at DESC`
  );

  const paymentsByOrder = new Map();
  for (const row of paymentRows) {
    const mapped = mapPaymentRow(row);
    const list = paymentsByOrder.get(mapped.orderId) || [];
    list.push(mapped);
    paymentsByOrder.set(mapped.orderId, list);
  }

  return orderRows.map((row) => {
    const order = mapOrderRow(row);
    const payments = paymentsByOrder.get(order.id) || [];
    return {
      ...order,
      booking: row.booking_date
        ? {
            id: String(row.booking_id),
            date: String(row.booking_date).slice(0, 10),
            timeSlot: row.booking_time_slot,
            durationMinutes: Number(row.booking_duration_minutes || 60),
            status: row.booking_status,
            company: row.booking_company || '',
          }
        : null,
      payments,
      latestPayment: payments[0] || null,
    };
  });
}

export async function getRevenueMetrics(days = 30) {
  const safeDays = Math.min(Math.max(Number.parseInt(days, 10) || 30, 1), 365);
  const db = getPool();

  if (!db) {
    const cutoff = Date.now() - safeDays * 24 * 60 * 60 * 1000;
    const recent = Array.from(memoryOrders.values()).filter(
      (o) => new Date(o.createdAt).getTime() >= cutoff
    );
    const approved = recent.filter((o) => o.status === 'APPROVED');
    return {
      ordersTotal: recent.length,
      paidOrders: approved.length,
      revenueCop: approved.reduce((sum, o) => sum + o.amountCop, 0),
    };
  }

  const { rows } = await db.query(
    `SELECT
       COUNT(*)::int AS orders_total,
       COUNT(*) FILTER (WHERE status = 'APPROVED')::int AS paid_orders,
       COALESCE(SUM(amount_cop) FILTER (WHERE status = 'APPROVED'), 0)::bigint AS revenue_cop
     FROM orders
     WHERE created_at >= NOW() - ($1::int * INTERVAL '1 day')`,
    [safeDays]
  );

  return {
    ordersTotal: Number(rows[0]?.orders_total || 0),
    paidOrders: Number(rows[0]?.paid_orders || 0),
    revenueCop: Number(rows[0]?.revenue_cop || 0),
  };
}
