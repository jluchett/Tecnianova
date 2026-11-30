import { DEFAULT_LEAD_STATUS } from './contact.status.js';
import { getPool } from '../../shared/database/pool.js';

/*
 * Repositorio de contactos:
 * - Si DATABASE_URL está configurado, persiste en PostgreSQL mediante `pg`.
 * - Si no está configurado (desarrollo local sin BD), usa un Map en memoria.
 */
const memoryContacts = new Map();
let sequence = 0;

function mapRow(row) {
  if (!row) return null;
  return {
    id: String(row.id),
    name: row.name,
    email: row.email,
    company: row.company,
    country: row.country,
    need: row.need,
    message: row.message,
    status: row.status,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
    updatedAt: row.updated_at instanceof Date ? row.updated_at.toISOString() : row.updated_at,
  };
}

export async function createContact(contact) {
  const db = getPool();
  if (!db) {
    const id = String((sequence += 1));
    const now = new Date().toISOString();
    const record = {
      id,
      ...contact,
      status: DEFAULT_LEAD_STATUS,
      createdAt: now,
      updatedAt: now,
    };
    memoryContacts.set(id, record);
    return record;
  }

  const { rows } = await db.query(
    `INSERT INTO contacts (name, email, company, country, need, message, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id, name, email, company, country, need, message, status, created_at, updated_at`,
    [
      contact.name,
      contact.email,
      contact.company || '',
      contact.country || '',
      contact.need || '',
      contact.message,
      DEFAULT_LEAD_STATUS,
    ]
  );

  return mapRow(rows[0]);
}

export async function listContacts() {
  const db = getPool();
  if (!db) {
    return Array.from(memoryContacts.values());
  }

  const { rows } = await db.query(
    `SELECT id, name, email, company, country, need, message, status, created_at, updated_at
     FROM contacts
     ORDER BY created_at DESC`
  );

  return rows.map(mapRow);
}

export async function getContactById(id) {
  const db = getPool();
  if (!db) {
    return memoryContacts.get(String(id)) || null;
  }

  if (!/^\d+$/.test(String(id))) return null;

  const { rows } = await db.query(
    `SELECT id, name, email, company, country, need, message, status, created_at, updated_at
     FROM contacts
     WHERE id = $1`,
    [Number(id)]
  );

  return mapRow(rows[0]);
}

export async function updateContactStatus(id, status) {
  const db = getPool();
  if (!db) {
    const record = memoryContacts.get(String(id));
    if (!record) return null;

    record.status = status;
    record.updatedAt = new Date().toISOString();
    return record;
  }

  if (!/^\d+$/.test(String(id))) return null;

  const { rows } = await db.query(
    `UPDATE contacts
     SET status = $2, updated_at = NOW()
     WHERE id = $1
     RETURNING id, name, email, company, country, need, message, status, created_at, updated_at`,
    [Number(id), status]
  );

  return mapRow(rows[0]);
}
