import crypto from 'node:crypto';
import env from '../../config/env.js';

const DEMO_INTEGRITY_SECRET = 'demo_integrity_tecnianova_local';
const DEMO_EVENTS_SECRET = 'demo_events_tecnianova_local';

const WOMPI_CHECKOUT_URL = 'https://checkout.wompi.co/p/';

function safeEqualHex(a, b) {
  const normA = String(a || '').trim().toLowerCase();
  const normB = String(b || '').trim().toLowerCase();
  if (!normA || !normB || normA.length !== normB.length) return false;
  return crypto.timingSafeEqual(Buffer.from(normA, 'utf8'), Buffer.from(normB, 'utf8'));
}

function getNestedProperty(obj, path) {
  const segments = String(path || '').split('.').filter(Boolean);
  let current = obj;
  for (const seg of segments) {
    if (
      seg === '__proto__' ||
      seg === 'constructor' ||
      seg === 'prototype' ||
      current == null ||
      typeof current !== 'object' ||
      !Object.prototype.hasOwnProperty.call(current, seg)
    ) {
      return undefined;
    }
    current = current[seg];
  }
  return current;
}

export function getPaymentGatewayConfig() {
  const hasRealWompi = Boolean(
    env.paymentPublicKey && env.paymentIntegritySecret && env.paymentEventsSecret
  );

  if (hasRealWompi && env.paymentProvider !== 'demo') {
    const isSandbox = env.paymentPublicKey.startsWith('pub_test_');
    return {
      provider: 'wompi',
      mode: isSandbox ? 'sandbox' : 'production',
      configured: true,
      demoEnabled: false,
      currency: 'COP',
      supportedMethods: ['Tarjeta', 'PSE', 'Nequi', 'Bancolombia'],
      apiBaseUrl: isSandbox
        ? 'https://sandbox.wompi.co/v1'
        : 'https://production.wompi.co/v1',
    };
  }

  if (env.paymentDemoEnabled) {
    return {
      provider: 'demo',
      mode: 'demo',
      configured: true,
      demoEnabled: true,
      currency: 'COP',
      supportedMethods: ['Tarjeta', 'PSE', 'Nequi', 'Bancolombia'],
      apiBaseUrl: '',
    };
  }

  return {
    provider: 'wompi',
    mode: 'unconfigured',
    configured: false,
    demoEnabled: false,
    currency: 'COP',
    supportedMethods: ['Tarjeta', 'PSE', 'Nequi', 'Bancolombia'],
    apiBaseUrl: 'https://production.wompi.co/v1',
  };
}

export function generateOrderReference() {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomPart = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `TN-${datePart}-${randomPart}`;
}

/**
 * Firma de integridad oficial de Wompi Checkout:
 * SHA-256("<reference><amountInCents><currency>[<expirationTime>]<integritySecret>")
 */
export function computeWompiIntegritySignature({
  reference,
  amountInCents,
  currency = 'COP',
  expirationTime = '',
  integritySecret,
}) {
  const raw = `${reference}${amountInCents}${currency}${expirationTime}${integritySecret}`;
  return crypto.createHash('sha256').update(raw, 'utf8').digest('hex');
}

function resolveReturnBase(returnOrigin) {
  if (returnOrigin && env.frontendUrls.includes(returnOrigin)) {
    return returnOrigin.replace(/\/+$/, '');
  }
  return env.siteUrl;
}

export function buildCheckoutSession({ order, returnOrigin }) {
  const gateway = getPaymentGatewayConfig();
  const base = resolveReturnBase(returnOrigin);
  const redirectUrl = `${base}/booking/result?reference=${encodeURIComponent(order.reference)}`;

  if (gateway.provider === 'demo') {
    const integritySignature = computeWompiIntegritySignature({
      reference: order.reference,
      amountInCents: order.amountInCents,
      currency: order.currency,
      integritySecret: DEMO_INTEGRITY_SECRET,
    });

    return {
      provider: 'demo',
      mode: 'demo',
      checkoutUrl: `${redirectUrl}&demo=1`,
      reference: order.reference,
      publicKey: 'pub_demo_tecnianova',
      amountInCents: order.amountInCents,
      currency: order.currency,
      integritySignature,
      redirectUrl,
    };
  }

  const integritySignature = computeWompiIntegritySignature({
    reference: order.reference,
    amountInCents: order.amountInCents,
    currency: order.currency,
    integritySecret: env.paymentIntegritySecret,
  });

  const params = new URLSearchParams({
    'public-key': env.paymentPublicKey,
    currency: order.currency,
    'amount-in-cents': String(order.amountInCents),
    reference: order.reference,
    'signature:integrity': integritySignature,
    'redirect-url': redirectUrl,
    'customer-data:email': order.customerEmail,
    'customer-data:full-name': order.customerName,
  });

  return {
    provider: 'wompi',
    mode: gateway.mode,
    checkoutUrl: `${WOMPI_CHECKOUT_URL}?${params.toString()}`,
    reference: order.reference,
    publicKey: env.paymentPublicKey,
    amountInCents: order.amountInCents,
    currency: order.currency,
    integritySignature,
    redirectUrl,
  };
}

/**
 * Validación criptográfica oficial de Webhooks de Wompi:
 * 1) Concatenar valores de `signature.properties` dentro de `payload.data`
 * 2) Concatenar `payload.timestamp`
 * 3) Concatenar `eventsSecret`
 * 4) Calcular SHA-256 hex y comparar en tiempo constante contra `signature.checksum`
 *    (y contra el header `x-event-checksum` si está presente).
 */
export function verifyWompiWebhookSignature(payload, headerChecksum = '', { useDemoSecret = false } = {}) {
  const secret = useDemoSecret ? DEMO_EVENTS_SECRET : env.paymentEventsSecret;
  if (!secret) {
    return { valid: false, reason: 'EVENTS_SECRET_NOT_CONFIGURED' };
  }

  const properties = payload?.signature?.properties;
  const checksum = payload?.signature?.checksum;
  const timestamp = payload?.timestamp;

  if (!Array.isArray(properties) || properties.length === 0 || !checksum || timestamp === undefined) {
    return { valid: false, reason: 'MISSING_SIGNATURE_FIELDS' };
  }

  if (headerChecksum && !safeEqualHex(headerChecksum, checksum)) {
    return { valid: false, reason: 'HEADER_CHECKSUM_MISMATCH' };
  }

  let concatenated = '';
  for (const propPath of properties) {
    const val = getNestedProperty(payload.data, propPath);
    if (val === undefined || val === null) {
      return { valid: false, reason: `MISSING_PROPERTY_${propPath}` };
    }
    concatenated += String(val);
  }
  concatenated += String(timestamp);
  concatenated += secret;

  const expected = crypto.createHash('sha256').update(concatenated, 'utf8').digest('hex');

  if (!safeEqualHex(expected, checksum)) {
    return { valid: false, reason: 'CHECKSUM_MISMATCH' };
  }

  return { valid: true };
}

/**
 * Construye un payload de webhook de Wompi válido y firmado criptográficamente
 * para probar todo el flujo real en modo desarrollo (demo).
 */
export function buildSignedDemoWebhookEvent({
  order,
  status = 'APPROVED',
  paymentMethodType = 'CARD',
}) {
  const timestamp = Math.floor(Date.now() / 1000);
  const txId = `demo-tx-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
  const normalizedStatus = String(status || 'APPROVED').toUpperCase();
  const normalizedMethod = String(paymentMethodType || 'CARD').toUpperCase();

  const statusMessages = {
    APPROVED: 'Transacción aprobada (modo pruebas)',
    DECLINED: 'Transacción rechazada por el emisor (modo pruebas)',
    ERROR: 'Error temporal procesando el pago (modo pruebas)',
    VOIDED: 'Transacción anulada / reembolsada (modo pruebas)',
  };

  const data = {
    transaction: {
      id: txId,
      created_at: new Date().toISOString(),
      amount_in_cents: order.amountInCents,
      reference: order.reference,
      customer_email: order.customerEmail,
      currency: order.currency,
      payment_method_type: normalizedMethod,
      status: normalizedStatus,
      status_message: statusMessages[normalizedStatus] || 'Actualización de transacción',
    },
  };

  const properties = [
    'transaction.id',
    'transaction.status',
    'transaction.amount_in_cents',
  ];

  const raw = `${txId}${normalizedStatus}${order.amountInCents}${timestamp}${DEMO_EVENTS_SECRET}`;
  const checksum = crypto.createHash('sha256').update(raw, 'utf8').digest('hex');

  return {
    payload: {
      event: 'transaction.updated',
      data,
      environment: 'test',
      signature: {
        properties,
        checksum,
      },
      timestamp,
      sent_at: new Date().toISOString(),
    },
    headerChecksum: checksum,
  };
}

/**
 * Consulta autoritativa servidor-a-servidor contra la API REST de Wompi
 * (usada únicamente como respaldo si el usuario regresa antes de que llegue el webhook).
 */
export async function fetchWompiTransaction(transactionId) {
  const gateway = getPaymentGatewayConfig();
  if (gateway.provider !== 'wompi' || !gateway.configured || !transactionId) {
    return null;
  }

  const safeId = String(transactionId).trim();
  if (!/^[a-zA-Z0-9_-]{4,100}$/.test(safeId)) {
    return null;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);

  try {
    const headers = { Accept: 'application/json' };
    if (env.paymentPrivateKey) {
      headers.Authorization = `Bearer ${env.paymentPrivateKey}`;
    }

    const response = await fetch(`${gateway.apiBaseUrl}/transactions/${encodeURIComponent(safeId)}`, {
      headers,
      signal: controller.signal,
    });

    if (!response.ok) return null;
    const body = await response.json();
    return body?.data || null;
  } catch (err) {
    console.warn('[wompi] no se pudo consultar transacción:', err.message);
    return null;
  } finally {
    clearTimeout(timer);
  }
}
