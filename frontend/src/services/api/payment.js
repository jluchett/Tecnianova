const API_URL = import.meta.env.VITE_API_URL || '';

export function formatCop(amount) {
  const numeric = Number(amount || 0);
  if (numeric <= 0) return 'Gratuita';
  return `$${numeric.toLocaleString('es-CO')} COP`;
}

export async function fetchPaymentConfig() {
  const response = await fetch(`${API_URL}/api/v1/payments/config`);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.error?.message || 'No se pudo consultar la configuración de pagos.');
  }
  return data.data;
}

export async function fetchOrderStatus(reference, transactionId = '') {
  const query = transactionId ? `?id=${encodeURIComponent(transactionId)}` : '';
  const response = await fetch(
    `${API_URL}/api/v1/payments/orders/${encodeURIComponent(reference)}${query}`
  );
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.error?.message || 'No se pudo consultar el estado de la orden.');
  }
  return data.data;
}

export async function retryOrderPayment(reference) {
  const response = await fetch(
    `${API_URL}/api/v1/payments/orders/${encodeURIComponent(reference)}/retry`,
    { method: 'POST', headers: { 'Content-Type': 'application/json' } }
  );
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.error?.message || 'No se pudo generar un nuevo intento de pago.');
  }
  return data.data;
}

export async function simulateDemoPayment({ reference, outcome, paymentMethodType }) {
  const response = await fetch(`${API_URL}/api/v1/payments/demo/simulate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ reference, outcome, paymentMethodType }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.error?.message || 'No se pudo simular el resultado del pago.');
  }
  return data.data;
}
