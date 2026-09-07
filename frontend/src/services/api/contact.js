const API_URL = import.meta.env.VITE_API_URL || '';

export async function submitContact(payload) {
  const response = await fetch(`${API_URL}/api/v1/contacts`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data?.error?.message || 'No se pudo enviar el mensaje.');
  }

  return data;
}
