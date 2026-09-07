const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateContactInput(input) {
  const payload = input || {};
  const errors = [];

  const name = String(payload.name || '').trim();
  const email = String(payload.email || '').trim();
  const message = String(payload.message || '').trim();

  if (!name) errors.push('name: el nombre es obligatorio.');

  if (!email) {
    errors.push('email: el correo es obligatorio.');
  } else if (!EMAIL_REGEX.test(email)) {
    errors.push('email: formato inválido.');
  }

  if (!message) errors.push('message: el mensaje es obligatorio.');

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    value: {
      name,
      email,
      company: String(payload.company || '').trim(),
      country: String(payload.country || '').trim(),
      need: String(payload.need || '').trim(),
      message,
    },
  };
}
