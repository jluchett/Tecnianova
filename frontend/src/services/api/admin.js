const API_URL = import.meta.env.VITE_API_URL || '';

async function adminFetch(path, apiKey, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      ...(options.headers || {}),
    },
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const err = new Error(data?.error?.message || 'Error en la solicitud administrativa.');
    err.status = response.status;
    throw err;
  }

  return data.data;
}

export function fetchAdminAnalytics(apiKey, days = 30) {
  return adminFetch(`/api/v1/analytics/summary?days=${encodeURIComponent(days)}`, apiKey);
}

export function fetchAdminContacts(apiKey) {
  return adminFetch('/api/v1/contacts', apiKey);
}

export function updateAdminContactStatus(apiKey, id, status) {
  return adminFetch(`/api/v1/contacts/${encodeURIComponent(id)}/status`, apiKey, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export function fetchAdminBookings(apiKey) {
  return adminFetch('/api/v1/bookings', apiKey);
}

export function updateAdminBookingStatus(apiKey, id, status) {
  return adminFetch(`/api/v1/bookings/${encodeURIComponent(id)}/status`, apiKey, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export function fetchAdminOrders(apiKey) {
  return adminFetch('/api/v1/payments/orders', apiKey);
}

export function updateAdminOrderStatus(apiKey, id, status) {
  return adminFetch(`/api/v1/payments/orders/${encodeURIComponent(id)}/status`, apiKey, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}
