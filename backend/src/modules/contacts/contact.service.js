import { AppError } from '../../shared/errors/AppError.js';
import { validateContactInput } from './contact.validation.js';
import { LEAD_STATUSES } from './contact.status.js';
import * as contactRepository from './contact.repository.js';
import { notifyContactCreated } from '../notifications/notification.service.js';

export async function createContact(payload) {
  const result = validateContactInput(payload);

  if (!result.valid) {
    throw new AppError(422, 'VALIDATION_ERROR', result.errors.join(' '));
  }

  const contact = await contactRepository.createContact(result.value);

  // Disparar notificaciones sin bloquear la respuesta (fire-and-forget).
  notifyContactCreated(contact).catch((err) => {
    console.error('[notifications] error al notificar contacto:', err);
  });

  return contact;
}

export async function listContacts() {
  return contactRepository.listContacts();
}

export async function updateContactStatus(id, status) {
  if (!LEAD_STATUSES.includes(status)) {
    throw new AppError(
      422,
      'VALIDATION_ERROR',
      `Estado inválido. Valores permitidos: ${LEAD_STATUSES.join(', ')}.`
    );
  }

  const contact = await contactRepository.updateContactStatus(id, status);

  if (!contact) {
    throw new AppError(404, 'NOT_FOUND', 'Contacto no encontrado.');
  }

  return contact;
}
