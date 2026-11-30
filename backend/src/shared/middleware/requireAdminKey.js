import crypto from 'node:crypto';
import env from '../../config/env.js';
import { AppError } from '../errors/AppError.js';

function extractApiKey(req) {
  const headerKey = req.get('x-api-key');
  if (headerKey) return headerKey.trim();

  const authHeader = req.get('authorization') || '';
  if (authHeader.toLowerCase().startsWith('bearer ')) {
    return authHeader.slice(7).trim();
  }

  return '';
}

function safeEqual(a, b) {
  const bufA = Buffer.from(String(a), 'utf8');
  const bufB = Buffer.from(String(b), 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function requireAdminKey(req, res, next) {
  if (!env.adminApiKey) {
    return next(
      new AppError(
        503,
        'ADMIN_AUTH_NOT_CONFIGURED',
        'Autenticación administrativa no configurada en el servidor.'
      )
    );
  }

  const provided = extractApiKey(req);
  if (!provided || !safeEqual(provided, env.adminApiKey)) {
    return next(new AppError(401, 'UNAUTHORIZED', 'No autorizado.'));
  }

  return next();
}
