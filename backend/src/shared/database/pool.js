import pg from 'pg';
import env from '../../config/env.js';

const { Pool } = pg;

let pool = null;

export function hasDatabase() {
  return Boolean(env.databaseUrl);
}

export function getPool() {
  if (!env.databaseUrl) return null;

  if (!pool) {
    pool = new Pool({
      connectionString: env.databaseUrl,
      max: 5,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
    });

    pool.on('error', (err) => {
      console.error('[database] error inesperado en cliente inactivo de PostgreSQL:', err);
    });
  }

  return pool;
}

export async function initDatabase() {
  const db = getPool();
  if (!db) {
    console.warn('[database] DATABASE_URL no configurado — usando repositorios en memoria.');
    return;
  }

  await db.query(`
    CREATE TABLE IF NOT EXISTS contacts (
      id SERIAL PRIMARY KEY,
      name VARCHAR(150) NOT NULL,
      email VARCHAR(255) NOT NULL,
      company VARCHAR(150) NOT NULL DEFAULT '',
      role VARCHAR(120) NOT NULL DEFAULT '',
      country VARCHAR(100) NOT NULL DEFAULT '',
      need VARCHAR(150) NOT NULL DEFAULT '',
      budget VARCHAR(80) NOT NULL DEFAULT '',
      source VARCHAR(120) NOT NULL DEFAULT '',
      message TEXT NOT NULL,
      status VARCHAR(32) NOT NULL DEFAULT 'NEW',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await db.query(`
    ALTER TABLE contacts ADD COLUMN IF NOT EXISTS role VARCHAR(120) NOT NULL DEFAULT '';
    ALTER TABLE contacts ADD COLUMN IF NOT EXISTS budget VARCHAR(80) NOT NULL DEFAULT '';
    ALTER TABLE contacts ADD COLUMN IF NOT EXISTS source VARCHAR(120) NOT NULL DEFAULT '';
  `);

  await db.query(`
    CREATE TABLE IF NOT EXISTS bookings (
      id SERIAL PRIMARY KEY,
      service_slug VARCHAR(64) NOT NULL,
      service_name VARCHAR(150) NOT NULL,
      booking_date DATE NOT NULL,
      time_slot VARCHAR(10) NOT NULL,
      duration_minutes INTEGER NOT NULL,
      timezone VARCHAR(64) NOT NULL DEFAULT 'America/Bogota',
      name VARCHAR(150) NOT NULL,
      email VARCHAR(255) NOT NULL,
      company VARCHAR(150) NOT NULL DEFAULT '',
      notes TEXT NOT NULL DEFAULT '',
      status VARCHAR(32) NOT NULL DEFAULT 'PENDING',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE UNIQUE INDEX IF NOT EXISTS bookings_unique_active_slot
      ON bookings (booking_date, time_slot)
      WHERE status IN ('PENDING', 'CONFIRMED');
  `);

  await db.query(`
    ALTER TABLE bookings ADD COLUMN IF NOT EXISTS modality VARCHAR(32) NOT NULL DEFAULT 'single';
    ALTER TABLE bookings ADD COLUMN IF NOT EXISTS sessions_count INTEGER NOT NULL DEFAULT 1;
    ALTER TABLE bookings ADD COLUMN IF NOT EXISTS price_cop INTEGER NOT NULL DEFAULT 0;
    ALTER TABLE bookings ADD COLUMN IF NOT EXISTS currency VARCHAR(10) NOT NULL DEFAULT 'COP';
    ALTER TABLE bookings ADD COLUMN IF NOT EXISTS payment_required BOOLEAN NOT NULL DEFAULT FALSE;
    ALTER TABLE bookings ADD COLUMN IF NOT EXISTS payment_status VARCHAR(32) NOT NULL DEFAULT 'NOT_REQUIRED';
  `);

  await db.query(`
    CREATE TABLE IF NOT EXISTS orders (
      id SERIAL PRIMARY KEY,
      reference VARCHAR(64) NOT NULL UNIQUE,
      booking_id INTEGER NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
      service_slug VARCHAR(64) NOT NULL,
      service_name VARCHAR(150) NOT NULL,
      modality VARCHAR(32) NOT NULL DEFAULT 'single',
      sessions_count INTEGER NOT NULL DEFAULT 1,
      amount_cop INTEGER NOT NULL,
      amount_in_cents BIGINT NOT NULL,
      currency VARCHAR(10) NOT NULL DEFAULT 'COP',
      customer_name VARCHAR(150) NOT NULL,
      customer_email VARCHAR(255) NOT NULL,
      provider VARCHAR(32) NOT NULL DEFAULT 'wompi',
      status VARCHAR(32) NOT NULL DEFAULT 'PENDING',
      expires_at TIMESTAMPTZ NOT NULL,
      paid_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS orders_booking_id_idx ON orders (booking_id);
    CREATE INDEX IF NOT EXISTS orders_status_idx ON orders (status);
    CREATE INDEX IF NOT EXISTS orders_created_at_idx ON orders (created_at DESC);
  `);

  await db.query(`
    CREATE TABLE IF NOT EXISTS payments (
      id SERIAL PRIMARY KEY,
      order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      provider VARCHAR(32) NOT NULL DEFAULT 'wompi',
      provider_tx_id VARCHAR(120) UNIQUE,
      reference VARCHAR(64) NOT NULL,
      amount_in_cents BIGINT NOT NULL,
      currency VARCHAR(10) NOT NULL DEFAULT 'COP',
      payment_method_type VARCHAR(64) NOT NULL DEFAULT '',
      status VARCHAR(32) NOT NULL DEFAULT 'PENDING',
      status_message TEXT NOT NULL DEFAULT '',
      signature_verified BOOLEAN NOT NULL DEFAULT FALSE,
      raw_payload JSONB NOT NULL DEFAULT '{}'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS payments_order_id_idx ON payments (order_id);
    CREATE INDEX IF NOT EXISTS payments_reference_idx ON payments (reference);
    CREATE INDEX IF NOT EXISTS payments_status_idx ON payments (status);
  `);

  await db.query(`
    CREATE TABLE IF NOT EXISTS analytics_events (
      id SERIAL PRIMARY KEY,
      event_type VARCHAR(40) NOT NULL,
      path VARCHAR(255) NOT NULL DEFAULT '/',
      label VARCHAR(160) NOT NULL DEFAULT '',
      referrer VARCHAR(255) NOT NULL DEFAULT '',
      utm_source VARCHAR(100) NOT NULL DEFAULT '',
      utm_medium VARCHAR(100) NOT NULL DEFAULT '',
      utm_campaign VARCHAR(100) NOT NULL DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS analytics_events_created_at_idx
      ON analytics_events (created_at DESC);
    CREATE INDEX IF NOT EXISTS analytics_events_type_idx
      ON analytics_events (event_type);
  `);

  console.log(
    '[database] PostgreSQL conectado y tablas (contacts, bookings, orders, payments, analytics_events) verificadas.'
  );
}

export async function checkDatabaseHealth() {
  const db = getPool();
  if (!db) return 'memory';

  try {
    await db.query('SELECT 1');
    return 'connected';
  } catch (err) {
    console.error('[database] healthcheck falló:', err.message);
    return 'error';
  }
}

export async function closeDatabase() {
  if (pool) {
    await pool.end();
    pool = null;
  }
}
