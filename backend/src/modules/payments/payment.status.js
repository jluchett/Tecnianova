export const ORDER_STATUSES = [
  'PENDING',
  'APPROVED',
  'DECLINED',
  'ERROR',
  'REFUNDED',
  'EXPIRED',
];

export const PAYMENT_STATUSES = [
  'PENDING',
  'APPROVED',
  'DECLINED',
  'ERROR',
  'REFUNDED',
];

export function mapWompiStatus(wompiStatus, currentOrderStatus = 'PENDING') {
  const normalized = String(wompiStatus || '').trim().toUpperCase();

  switch (normalized) {
    case 'APPROVED':
      return 'APPROVED';
    case 'DECLINED':
      return 'DECLINED';
    case 'VOIDED':
      return currentOrderStatus === 'APPROVED' ? 'REFUNDED' : 'DECLINED';
    case 'ERROR':
      return 'ERROR';
    case 'PENDING':
    default:
      return 'PENDING';
  }
}

export function formatPaymentMethodLabel(methodType) {
  const map = {
    CARD: 'Tarjeta de crédito / débito',
    PSE: 'PSE',
    NEQUI: 'Nequi',
    BANCOLOMBIA_TRANSFER: 'Botón Bancolombia',
    BANCOLOMBIA_COLLECT: 'Corresponsal Bancolombia',
    BANCOLOMBIA_QR: 'Código QR Bancolombia',
    DAVIPLATA: 'Daviplata',
    PCOL: 'Puntos Colombia',
  };
  const key = String(methodType || '').trim().toUpperCase();
  return map[key] || (key || 'Pago en línea');
}
