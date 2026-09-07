import { DEFAULT_LEAD_STATUS } from './contact.status.js';

/*
 * Repositorio en memoria para el MVP (Fase 1/2).
 * En Fase 2+ se reemplaza por PostgreSQL mediante el driver `pg`.
 * La interfaz (createContact / listContacts / getContactById / updateContactStatus)
 * se mantiene para no acoplar el service a la implementación.
 */
const contacts = new Map();
let sequence = 0;

export function createContact(contact) {
  const id = String((sequence += 1));
  const record = {
    id,
    ...contact,
    status: DEFAULT_LEAD_STATUS,
    createdAt: new Date().toISOString(),
  };
  contacts.set(id, record);
  return record;
}

export function listContacts() {
  return Array.from(contacts.values());
}

export function getContactById(id) {
  return contacts.get(id) || null;
}

export function updateContactStatus(id, status) {
  const record = contacts.get(id);
  if (!record) return null;

  record.status = status;
  record.updatedAt = new Date().toISOString();
  return record;
}
