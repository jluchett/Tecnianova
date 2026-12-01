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

  console.log('[database] PostgreSQL conectado y tablas (contacts, bookings, analytics_events) verificadas.');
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
