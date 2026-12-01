const API_URL = import.meta.env.VITE_API_URL || '';

export async function fetchBookingCatalog() {
  const response = await fetch(`${API_URL}/api/v1/bookings/services`);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.error?.message || 'No se pudo cargar el catálogo de agenda.');
  }
  return data.data;
}

export async function fetchAvailableSlots(date) {
  const response = await fetch(
    `${API_URL}/api/v1/bookings/slots?date=${encodeURIComponent(date)}`
  );
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.error?.message || 'No se pudo consultar la disponibilidad.');
  }
  return data.data;
}

export async function createBooking(payload) {
  const response = await fetch(`${API_URL}/api/v1/bookings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.error?.message || 'No se pudo completar la reserva.');
  }
  return data.data;
}
