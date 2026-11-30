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
    console.warn('[database] DATABASE_URL no configurado — usando repositorio en memoria.');
    return;
  }

  await db.query(`
    CREATE TABLE IF NOT EXISTS contacts (
      id SERIAL PRIMARY KEY,
      name VARCHAR(150) NOT NULL,
      email VARCHAR(255) NOT NULL,
      company VARCHAR(150) NOT NULL DEFAULT '',
      country VARCHAR(100) NOT NULL DEFAULT '',
      need VARCHAR(150) NOT NULL DEFAULT '',
      message TEXT NOT NULL,
      status VARCHAR(32) NOT NULL DEFAULT 'NEW',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  console.log('[database] PostgreSQL conectado y tabla contacts verificada.');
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
