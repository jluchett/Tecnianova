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
      name: name.slice(0, 150),
      email: email.slice(0, 255),
      company: String(payload.company || '').trim().slice(0, 150),
      role: String(payload.role || '').trim().slice(0, 120),
      country: String(payload.country || '').trim().slice(0, 100),
      need: String(payload.need || '').trim().slice(0, 150),
      budget: String(payload.budget || '').trim().slice(0, 80),
      source: String(payload.source || '').trim().slice(0, 120),
      message: message.slice(0, 4000),
    },
  };
}
