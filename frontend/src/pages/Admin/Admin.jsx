import { useCallback, useEffect, useState } from 'react';
import PageHeader from '../../components/layout/PageHeader/PageHeader.jsx';
import Section from '../../components/ui/Section/Section.jsx';
import Button from '../../components/ui/Button/Button.jsx';
import Field from '../../components/ui/Field/Field.jsx';
import Input from '../../components/ui/Input/Input.jsx';
import Badge from '../../components/ui/Badge/Badge.jsx';
import Icon from '../../components/ui/Icon/Icon.jsx';
import Seo from '../../components/Seo/Seo.jsx';
import {
  fetchAdminAnalytics,
  fetchAdminBookings,
  fetchAdminContacts,
  updateAdminBookingStatus,
  updateAdminContactStatus,
} from '../../services/api/admin.js';
import './Admin.css';

const STORAGE_KEY = 'tecnianova_admin_key';

const LEAD_STATUSES = ['NEW', 'CONTACTED', 'QUALIFIED', 'PROPOSAL', 'WON', 'LOST'];
const BOOKING_STATUSES = ['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'NO_SHOW'];

function formatDateTime(iso) {
  if (!iso) return '—';
  try {
    return new Intl.DateTimeFormat('es-CO', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function Admin() {
  const [apiKey, setApiKey] = useState(() => sessionStorage.getItem(STORAGE_KEY) || '');
  const [keyInput, setKeyInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);

  const [tab, setTab] = useState('overview'); // overview | leads | bookings
  const [days, setDays] = useState(30);
  const [leadFilter, setLeadFilter] = useState('ALL');
  const [bookingFilter, setBookingFilter] = useState('ALL');

  const [analytics, setAnalytics] = useState(null);
  const [contacts, setContacts] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [statusFeedback, setStatusFeedback] = useState('');

  const loadAll = useCallback(async (keyToUse, rangeDays) => {
    if (!keyToUse) return;
    setLoading(true);
    setAuthError('');

    try {
      const [summaryData, contactsData, bookingsData] = await Promise.all([
        fetchAdminAnalytics(keyToUse, rangeDays),
        fetchAdminContacts(keyToUse),
        fetchAdminBookings(keyToUse),
      ]);
      setAnalytics(summaryData);
      setContacts(contactsData || []);
      setBookings(bookingsData || []);
      sessionStorage.setItem(STORAGE_KEY, keyToUse);
      setApiKey(keyToUse);
    } catch (err) {
      if (err?.status === 401) {
        sessionStorage.removeItem(STORAGE_KEY);
        setApiKey('');
        setAuthError('Clave inválida. Verifica tu ADMIN_API_KEY.');
      } else {
        setAuthError(err?.message || 'No se pudieron cargar los datos.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (apiKey) {
      loadAll(apiKey, days);
    }
  }, [apiKey, days, loadAll]);

  const handleLogin = (event) => {
    event.preventDefault();
    const trimmed = keyInput.trim();
    if (!trimmed) {
      setAuthError('Ingresa tu ADMIN_API_KEY.');
      return;
    }
    loadAll(trimmed, days);
  };

  const handleLogout = () => {
    sessionStorage.removeItem(STORAGE_KEY);
    setApiKey('');
    setKeyInput('');
    setAnalytics(null);
    setContacts([]);
    setBookings([]);
  };

  const handleContactStatus = async (id, nextStatus) => {
    setStatusFeedback('');
    try {
      const updated = await updateAdminContactStatus(apiKey, id, nextStatus);
      setContacts((prev) => prev.map((c) => (c.id === id ? updated : c)));
      setStatusFeedback(`Lead #${id} actualizado a ${nextStatus}.`);
    } catch (err) {
      setStatusFeedback(err?.message || 'No se pudo actualizar el estado del lead.');
    }
  };

  const handleBookingStatus = async (id, nextStatus) => {
    setStatusFeedback('');
    try {
      const updated = await updateAdminBookingStatus(apiKey, id, nextStatus);
      setBookings((prev) => prev.map((b) => (b.id === id ? updated : b)));
      setStatusFeedback(`Reserva #${id} actualizada a ${nextStatus}.`);
    } catch (err) {
      setStatusFeedback(err?.message || 'No se pudo actualizar el estado de la reserva.');
    }
  };

  const filteredContacts =
    leadFilter === 'ALL' ? contacts : contacts.filter((c) => c.status === leadFilter);
  const filteredBookings =
    bookingFilter === 'ALL' ? bookings : bookings.filter((b) => b.status === bookingFilter);

  return (
    <>
      <Seo
        title="Administración"
        description="Panel administrativo privado de Tecnianova."
        path="/admin"
        noIndex
      />
      <PageHeader
        eyebrow="Panel interno"
        title="CRM, Agenda y Analytics"
        description="Gestión de leads, reservas y métricas de conversión de Tecnianova."
      />

      <Section tone="light">
        {!apiKey ? (
          <form className="admin-login" onSubmit={handleLogin}>
            <div className="admin-login__icon">
              <Icon name="lock" size={26} />
            </div>
            <h2>Acceso administrativo</h2>
            <p>Ingresa tu `ADMIN_API_KEY` para consultar leads, reservas y analytics.</p>
            <Field label="ADMIN_API_KEY" htmlFor="admin-key-input" required>
              <Input
                id="admin-key-input"
                type="password"
                autoComplete="current-password"
                placeholder="Pega tu clave administrativa…"
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
              />
            </Field>
            <Button type="submit" variant="primary" size="lg" disabled={loading}>
              {loading ? 'Verificando…' : 'Entrar al panel'}
            </Button>
            {authError && (
              <p className="admin-alert admin-alert--error" role="alert">
                {authError}
              </p>
            )}
          </form>
        ) : (
          <div className="admin-dashboard">
            <div className="admin-toolbar">
              <div className="admin-tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'overview'}
                  className={`admin-tab${tab === 'overview' ? ' admin-tab--active' : ''}`}
                  onClick={() => setTab('overview')}
                >
                  Resumen & Analytics
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'leads'}
                  className={`admin-tab${tab === 'leads' ? ' admin-tab--active' : ''}`}
                  onClick={() => setTab('leads')}
                >
                  Leads ({contacts.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'bookings'}
                  className={`admin-tab${tab === 'bookings' ? ' admin-tab--active' : ''}`}
                  onClick={() => setTab('bookings')}
                >
                  Reservas ({bookings.length})
                </button>
              </div>

              <div className="admin-actions">
                <select
                  aria-label="Rango de días"
                  className="admin-select"
                  value={days}
                  onChange={(e) => setDays(Number(e.target.value))}
                >
                  <option value={7}>Últimos 7 días</option>
                  <option value={30}>Últimos 30 días</option>
                  <option value={90}>Últimos 90 días</option>
                </select>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={loading}
                  onClick={() => loadAll(apiKey, days)}
                >
                  <Icon name="refresh-cw" size={16} />
                  Actualizar
                </Button>
                <Button variant="ghost" size="sm" onClick={handleLogout}>
                  <Icon name="log-out" size={16} />
                  Salir
                </Button>
              </div>
            </div>

            {statusFeedback && (
              <p className="admin-alert admin-alert--info" role="status">
                {statusFeedback}
              </p>
            )}

            {tab === 'overview' && analytics && (
              <div className="admin-overview">
                <div className="admin-kpis">
                  <div className="admin-kpi">
                    <span>Visitas ({analytics.days}d)</span>
                    <strong>{analytics.totals.pageViews}</strong>
                  </div>
                  <div className="admin-kpi">
                    <span>Clics en CTA</span>
                    <strong>{analytics.totals.ctaClicks}</strong>
                  </div>
                  <div className="admin-kpi">
                    <span>Leads ({analytics.days}d)</span>
                    <strong>{analytics.totals.contacts}</strong>
                  </div>
                  <div className="admin-kpi">
                    <span>Reservas ({analytics.days}d)</span>
                    <strong>{analytics.totals.bookings}</strong>
                  </div>
                  <div className="admin-kpi">
                    <span>Conversión</span>
                    <strong>{analytics.totals.conversionRate}%</strong>
                  </div>
                </div>

                <div className="admin-panels">
                  <div className="admin-card">
                    <h3>Páginas más vistas</h3>
                    {analytics.topPages.length === 0 ? (
                      <p className="admin-empty">Sin visitas registradas aún.</p>
                    ) : (
                      <ul className="admin-rank">
                        {analytics.topPages.map((row) => (
                          <li key={row.path}>
                            <code>{row.path}</code>
                            <strong>{row.views}</strong>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="admin-card">
                    <h3>Fuentes de tráfico</h3>
                    {analytics.topSources.length === 0 ? (
                      <p className="admin-empty">Sin fuentes registradas aún.</p>
                    ) : (
                      <ul className="admin-rank">
                        {analytics.topSources.map((row) => (
                          <li key={row.source}>
                            <span>{row.source}</span>
                            <strong>{row.visits}</strong>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="admin-card">
                    <h3>CTAs más utilizados</h3>
                    {analytics.topCtas.length === 0 ? (
                      <p className="admin-empty">Sin clics registrados aún.</p>
                    ) : (
                      <ul className="admin-rank">
                        {analytics.topCtas.map((row) => (
                          <li key={row.label}>
                            <code>{row.label}</code>
                            <strong>{row.clicks}</strong>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </div>
            )}

            {tab === 'leads' && (
              <div className="admin-section">
                <div className="admin-filters">
                  {['ALL', ...LEAD_STATUSES].map((st) => {
                    const count =
                      st === 'ALL'
                        ? contacts.length
                        : contacts.filter((c) => c.status === st).length;
                    return (
                      <button
                        key={st}
                        type="button"
                        className={`admin-chip${leadFilter === st ? ' admin-chip--active' : ''}`}
                        onClick={() => setLeadFilter(st)}
                      >
                        {st === 'ALL' ? 'Todos' : st} ({count})
                      </button>
                    );
                  })}
                </div>

                {filteredContacts.length === 0 ? (
                  <p className="admin-empty">No hay leads en este estado.</p>
                ) : (
                  <div className="admin-list">
                    {filteredContacts.map((lead) => (
                      <article key={lead.id} className="admin-item">
                        <div className="admin-item__head">
                          <div>
                            <h4>
                              #{lead.id} · {lead.name}
                            </h4>
                            <a href={`mailto:${lead.email}`} className="admin-link">
                              {lead.email}
                            </a>
                          </div>
                          <div className="admin-item__controls">
                            <Badge tone="neutral">{lead.need || 'General'}</Badge>
                            <select
                              aria-label={`Estado de ${lead.name}`}
                              className="admin-select"
                              value={lead.status}
                              onChange={(e) => handleContactStatus(lead.id, e.target.value)}
                            >
                              {LEAD_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div className="admin-meta">
                          {lead.company && <span>Empresa: {lead.company}</span>}
                          {lead.role && <span>Rol: {lead.role}</span>}
                          {lead.country && <span>País: {lead.country}</span>}
                          {lead.budget && <span>Presupuesto: {lead.budget}</span>}
                          {lead.source && <span>Origen: {lead.source}</span>}
                          <span>Fecha: {formatDateTime(lead.createdAt)}</span>
                        </div>

                        <p className="admin-message">{lead.message}</p>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'bookings' && (
              <div className="admin-section">
                <div className="admin-filters">
                  {['ALL', ...BOOKING_STATUSES].map((st) => {
                    const count =
                      st === 'ALL'
                        ? bookings.length
                        : bookings.filter((b) => b.status === st).length;
                    return (
                      <button
                        key={st}
                        type="button"
                        className={`admin-chip${bookingFilter === st ? ' admin-chip--active' : ''}`}
                        onClick={() => setBookingFilter(st)}
                      >
                        {st === 'ALL' ? 'Todas' : st} ({count})
                      </button>
                    );
                  })}
                </div>

                {filteredBookings.length === 0 ? (
                  <p className="admin-empty">No hay reservas en este estado.</p>
                ) : (
                  <div className="admin-list">
                    {filteredBookings.map((booking) => (
                      <article key={booking.id} className="admin-item">
                        <div className="admin-item__head">
                          <div>
                            <h4>
                              #{booking.id} · {booking.serviceName} — {booking.date} a las{' '}
                              {booking.timeSlot}
                            </h4>
                            <p className="admin-sub">
                              {booking.name} ·{' '}
                              <a href={`mailto:${booking.email}`} className="admin-link">
                                {booking.email}
                              </a>
                            </p>
                          </div>
                          <div className="admin-item__controls">
                            <a
                              href={booking.calendarUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="admin-link"
                            >
                              <Icon name="external-link" size={14} /> Calendar
                            </a>
                            <select
                              aria-label={`Estado de reserva ${booking.id}`}
                              className="admin-select"
                              value={booking.status}
                              onChange={(e) => handleBookingStatus(booking.id, e.target.value)}
                            >
                              {BOOKING_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div className="admin-meta">
                          <span>Duración: {booking.durationMinutes} min</span>
                          <span>Zona: {booking.timezone}</span>
                          {booking.company && <span>Empresa: {booking.company}</span>}
                          <span>Creada: {formatDateTime(booking.createdAt)}</span>
                        </div>

                        {booking.notes && <p className="admin-message">{booking.notes}</p>}
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </Section>
    </>
  );
}
