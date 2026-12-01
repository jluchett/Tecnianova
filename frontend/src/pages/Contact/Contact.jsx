import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import PageHeader from '../../components/layout/PageHeader/PageHeader.jsx';
import Section from '../../components/ui/Section/Section.jsx';
import Button from '../../components/ui/Button/Button.jsx';
import Field from '../../components/ui/Field/Field.jsx';
import Input from '../../components/ui/Input/Input.jsx';
import Textarea from '../../components/ui/Textarea/Textarea.jsx';
import Select from '../../components/ui/Select/Select.jsx';
import Icon from '../../components/ui/Icon/Icon.jsx';
import { submitContact } from '../../services/api/contact.js';
import { trackCta, trackEvent } from '../../services/api/analytics.js';
import Seo from '../../components/Seo/Seo.jsx';
import { siteConfig } from '../../config/site.js';
import './Contact.css';

const NEED_OPTIONS = [
  'Consultoría Tecnológica',
  'Diagnóstico de Oportunidades e IA',
  'Inteligencia Artificial Aplicada',
  'Automatización de Procesos',
  'Desarrollo de Soluciones',
  'Mentoría Tecnológica',
  'Technology Partner',
  'Otro',
];

const BUDGET_OPTIONS = [
  'Por definir',
  'Menos de USD 1,000',
  'USD 1,000 – 3,000',
  'USD 3,000 – 10,000',
  'Más de USD 10,000',
];

const SERVICE_SLUG_TO_NEED = {
  consultoria: 'Consultoría Tecnológica',
  diagnostico: 'Diagnóstico de Oportunidades e IA',
  ia: 'Inteligencia Artificial Aplicada',
  automatizacion: 'Automatización de Procesos',
  desarrollo: 'Desarrollo de Soluciones',
  mentoria: 'Mentoría Tecnológica',
  partner: 'Technology Partner',
};

const INITIAL_FORM = {
  name: '',
  email: '',
  company: '',
  role: '',
  country: '',
  need: '',
  budget: '',
  source: '',
  message: '',
};

function validate(values) {
  const errors = {};

  if (!values.name.trim()) {
    errors.name = 'Ingresa tu nombre.';
  }

  if (!values.email.trim()) {
    errors.email = 'Ingresa tu correo.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
    errors.email = 'Ingresa un correo válido.';
  }

  if (!values.need) {
    errors.need = 'Selecciona el tipo de necesidad.';
  }

  if (!values.message.trim()) {
    errors.message = 'Cuéntanos brevemente en qué podemos ayudarte.';
  }

  return errors;
}

export default function Contact() {
  const [searchParams] = useSearchParams();
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const serviceParam = searchParams.get('service') || '';
    const sourceParam = searchParams.get('source') || '';
    const mappedNeed =
      SERVICE_SLUG_TO_NEED[serviceParam] ||
      (NEED_OPTIONS.includes(serviceParam) ? serviceParam : '');

    if (mappedNeed || sourceParam) {
      setForm((prev) => ({
        ...prev,
        need: mappedNeed || prev.need,
        source: sourceParam || prev.source,
      }));
    }
  }, [searchParams]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = validate(form);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setStatus('loading');
    setErrorMessage('');
    try {
      await submitContact(form);
      trackEvent('contact_submitted', { path: '/contact', label: form.need });
      setStatus('success');
      setForm(INITIAL_FORM);
    } catch (err) {
      setStatus('error');
      setErrorMessage(err?.message || '');
    }
  };

  return (
    <>
      <Seo
        title="Contacto"
        description="Contacta a Tecnianova para agendar una consulta o solicitar información sobre nuestros servicios tecnológicos y de Inteligencia Artificial."
        path="/contact"
      />
      <PageHeader
        eyebrow="Contacto"
        title="Hablemos de tu proyecto"
        description="Cuéntanos qué necesitas y te responderemos para definir los próximos pasos."
      />

      <Section tone="light">
        <div className="contact__grid">
          <form className="contact__form" onSubmit={handleSubmit} noValidate>
            <div className="contact__row">
              <Field label="Nombre" htmlFor="name" required error={errors.name}>
                <Input
                  id="name"
                  name="name"
                  placeholder="Tu nombre"
                  autoComplete="name"
                  value={form.name}
                  onChange={handleChange}
                  invalid={Boolean(errors.name)}
                />
              </Field>
              <Field label="Email" htmlFor="email" required error={errors.email}>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="tucorreo@empresa.com"
                  autoComplete="email"
                  value={form.email}
                  onChange={handleChange}
                  invalid={Boolean(errors.email)}
                />
              </Field>
            </div>

            <div className="contact__row">
              <Field label="Empresa" htmlFor="company">
                <Input
                  id="company"
                  name="company"
                  placeholder="Nombre de tu empresa"
                  value={form.company}
                  onChange={handleChange}
                />
              </Field>
              <Field label="Rol o cargo" htmlFor="role">
                <Input
                  id="role"
                  name="role"
                  placeholder="Ej. Fundador, Gerente, CTO"
                  value={form.role}
                  onChange={handleChange}
                />
              </Field>
            </div>

            <div className="contact__row">
              <Field label="País" htmlFor="country">
                <Input
                  id="country"
                  name="country"
                  placeholder="País"
                  value={form.country}
                  onChange={handleChange}
                />
              </Field>
              <Field label="Presupuesto estimado (opcional)" htmlFor="budget">
                <Select id="budget" name="budget" value={form.budget} onChange={handleChange}>
                  <option value="">Selecciona un rango</option>
                  {BUDGET_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>

            <Field label="Tipo de necesidad" htmlFor="need" required error={errors.need}>
              <Select
                id="need"
                name="need"
                value={form.need}
                onChange={handleChange}
                invalid={Boolean(errors.need)}
              >
                <option value="" disabled>
                  Selecciona una opción
                </option>
                {NEED_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </Select>
            </Field>

            <Field
              label="Mensaje"
              htmlFor="message"
              required
              error={errors.message}
              hint="Cuéntanos brevemente tu situación o lo que buscas resolver."
            >
              <Textarea
                id="message"
                name="message"
                placeholder="Describe tu proyecto o necesidad…"
                value={form.message}
                onChange={handleChange}
                invalid={Boolean(errors.message)}
              />
            </Field>

            <Button type="submit" variant="primary" size="lg" disabled={status === 'loading'}>
              {status === 'loading' ? 'Enviando…' : 'Enviar mensaje'}
            </Button>

            {status === 'success' && (
              <p className="contact__status contact__status--success" role="status">
                <Icon name="check-circle" size={18} />
                Mensaje enviado. Revisa tu correo — te responderemos muy pronto.
              </p>
            )}
            {status === 'error' && (
              <p className="contact__status contact__status--error" role="alert">
                {errorMessage ||
                  `No se pudo enviar el mensaje. Inténtalo de nuevo o escríbenos directamente a ${siteConfig.email}.`}
              </p>
            )}
          </form>

          <aside className="contact__aside">
            <div className="contact__booking-card">
              <div className="contact__booking-icon">
                <Icon name="calendar" size={22} />
              </div>
              <h2 className="contact__aside-title">¿Prefieres agendar directo?</h2>
              <p className="contact__aside-text">
                Reserva una Discovery Call gratuita de 30 minutos, una Consultoría o una sesión de
                Mentoría eligiendo fecha y horario en nuestra agenda.
              </p>
              <Button
                to="/booking"
                variant="primary"
                size="md"
                onClick={() => trackCta('contact_aside_booking', '/contact')}
              >
                <Icon name="calendar" size={18} />
                Ir a la agenda
              </Button>
            </div>

            <h3 className="contact__aside-subtitle">Otras formas de contactarnos</h3>
            <a
              className="contact__mail"
              href={`mailto:${siteConfig.email}`}
              onClick={() => trackCta('contact_email_link', '/contact')}
            >
              <Icon name="mail" size={20} />
              {siteConfig.email}
            </a>
            <a
              className="contact__mail"
              href={siteConfig.whatsappLink}
              target="_blank"
              rel="noreferrer"
              onClick={() => trackCta('contact_whatsapp_link', '/contact')}
            >
              <Icon name="message-circle" size={20} />
              {siteConfig.whatsapp}
            </a>
            <div className="contact__note">
              <Icon name="clock" size={20} />
              <p>Respondemos en un plazo máximo de 24–48 horas hábiles.</p>
            </div>
          </aside>
        </div>
      </Section>
    </>
  );
}
