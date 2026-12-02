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
  fetchAdminOrders,
  updateAdminBookingStatus,
  updateAdminContactStatus,
  updateAdminOrderStatus,
} from '../../services/api/admin.js';
import { formatCop } from '../../services/api/payment.js';
import './Admin.css';

const STORAGE_KEY = 'tecnianova_admin_key';

const LEAD_STATUSES = ['NEW', 'CONTACTED', 'QUALIFIED', 'PROPOSAL', 'WON', 'LOST'];
const BOOKING_STATUSES = ['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'NO_SHOW'];
const ORDER_STATUSES = ['PENDING', 'APPROVED', 'DECLINED', 'ERROR', 'REFUNDED', 'EXPIRED'];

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

function getOrderBadgeTone(status) {
  if (status === 'APPROVED') return 'success';
  if (status === 'PENDING') return 'secondary';
  return 'neutral';
}

export default function Admin() {
  const [apiKey, setApiKey] = useState(() => sessionStorage.getItem(STORAGE_KEY) || '');
  const [keyInput, setKeyInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);

  const [tab, setTab] = useState('overview'); // overview | leads | bookings | orders
  const [days, setDays] = useState(30);
  const [leadFilter, setLeadFilter] = useState('ALL');
  const [bookingFilter, setBookingFilter] = useState('ALL');
  const [orderFilter, setOrderFilter] = useState('ALL');

  const [analytics, setAnalytics] = useState(null);
  const [contacts, setContacts] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [ordersData, setOrdersData] = useState({
    gateway: null,
    summary: { totalOrders: 0, approvedCount: 0, pendingCount: 0, totalRevenueCop: 0 },
    orders: [],
  });
  const [statusFeedback, setStatusFeedback] = useState('');

  const loadAll = useCallback(async (keyToUse, rangeDays) => {
    if (!keyToUse) return;
    setLoading(true);
    setAuthError('');

    try {
      const [summaryData, contactsData, bookingsData, ordersResponse] = await Promise.all([
        fetchAdminAnalytics(keyToUse, rangeDays),
        fetchAdminContacts(keyToUse),
        fetchAdminBookings(keyToUse),
        fetchAdminOrders(keyToUse),
      ]);
      setAnalytics(summaryData);
      setContacts(contactsData || []);
      setBookings(bookingsData || []);
      setOrdersData(
        ordersResponse || {
          gateway: null,
          summary: { totalOrders: 0, approvedCount: 0, pendingCount: 0, totalRevenueCop: 0 },
          orders: [],
        }
      );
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
    setOrdersData({
      gateway: null,
      summary: { totalOrders: 0, approvedCount: 0, pendingCount: 0, totalRevenueCop: 0 },
      orders: [],
    });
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

  const handleOrderStatus = async (id, nextStatus) => {
    setStatusFeedback('');
    try {
      const updated = await updateAdminOrderStatus(apiKey, id, nextStatus);
      setOrdersData((prev) => {
        const nextOrders = prev.orders.map((o) => (o.id === id ? updated : o));
        const approved = nextOrders.filter((o) => o.status === 'APPROVED');
        const pending = nextOrders.filter((o) => o.status === 'PENDING');
        return {
          ...prev,
          orders: nextOrders,
          summary: {
            ...prev.summary,
            totalOrders: nextOrders.length,
            approvedCount: approved.length,
            pendingCount: pending.length,
            totalRevenueCop: approved.reduce((sum, o) => sum + Number(o.amountCop || 0), 0),
          },
        };
      });
      // Refrescar reservas para reflejar el cambio sincronizado
      fetchAdminBookings(apiKey)
        .then((freshBookings) => setBookings(freshBookings || []))
        .catch(() => {});
      setStatusFeedback(`Orden #${id} (${updated.reference}) actualizada a ${nextStatus}.`);
    } catch (err) {
      setStatusFeedback(err?.message || 'No se pudo actualizar el estado de la orden.');
    }
  };

  const orders = ordersData.orders || [];
  const filteredContacts =
    leadFilter === 'ALL' ? contacts : contacts.filter((c) => c.status === leadFilter);
  const filteredBookings =
    bookingFilter === 'ALL' ? bookings : bookings.filter((b) => b.status === bookingFilter);
  const filteredOrders =
    orderFilter === 'ALL' ? orders : orders.filter((o) => o.status === orderFilter);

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
        title="CRM, Agenda, Pagos y Analytics"
        description="Gestión de leads, reservas, órdenes de pago y métricas comerciales de Tecnianova."
      />

      <Section tone="light">
        {!apiKey ? (
          <form className="admin-login" onSubmit={handleLogin}>
            <div className="admin-login__icon">
              <Icon name="lock" size={26} />
            </div>
            <h2>Acceso administrativo</h2>
            <p>Ingresa tu `ADMIN_API_KEY` para consultar leads, reservas, órdenes y analytics.</p>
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
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'orders'}
                  className={`admin-tab${tab === 'orders' ? ' admin-tab--active' : ''}`}
                  onClick={() => setTab('orders')}
                >
                  Órdenes y Pagos ({orders.length})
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
                    <span>Pagos aprobados ({analytics.days}d)</span>
                    <strong>{analytics.totals.paidOrders ?? 0}</strong>
                  </div>
                  <div className="admin-kpi admin-kpi--highlight">
                    <span>Ingresos ({analytics.days}d)</span>
                    <strong>
                      {analytics.totals.revenueCop > 0
                        ? formatCop(analytics.totals.revenueCop)
                        : '$0 COP'}
                    </strong>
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
                            {booking.paymentRequired ? (
                              <Badge tone={getOrderBadgeTone(booking.paymentStatus)}>
                                {formatCop(booking.priceCop)} · {booking.paymentStatus}
                              </Badge>
                            ) : (
                              <Badge tone="neutral">Gratuita</Badge>
                            )}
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
                          <span>
                            Sesiones: {booking.sessionsCount || 1} × {booking.durationMinutes} min
                          </span>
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

            {tab === 'orders' && (
              <div className="admin-section">
                <div className="admin-orders-header">
                  <div className="admin-kpis admin-kpis--compact">
                    <div className="admin-kpi">
                      <span>Total órdenes</span>
                      <strong>{ordersData.summary?.totalOrders ?? orders.length}</strong>
                    </div>
                    <div className="admin-kpi">
                      <span>Aprobadas</span>
                      <strong>{ordersData.summary?.approvedCount ?? 0}</strong>
                    </div>
                    <div className="admin-kpi">
                      <span>Pendientes</span>
                      <strong>{ordersData.summary?.pendingCount ?? 0}</strong>
                    </div>
                    <div className="admin-kpi admin-kpi--highlight">
                      <span>Ingresos aprobados</span>
                      <strong>
                        {ordersData.summary?.totalRevenueCop > 0
                          ? formatCop(ordersData.summary.totalRevenueCop)
                          : '$0 COP'}
                      </strong>
                    </div>
                  </div>

                  {ordersData.gateway && (
                    <div className="admin-gateway-status">
                      <Icon name="shield" size={16} />
                      <span>
                        Pasarela activa: <strong>{ordersData.gateway.provider.toUpperCase()}</strong>{' '}
                        ({ordersData.gateway.mode}) · Moneda: {ordersData.gateway.currency}
                      </span>
                    </div>
                  )}
                </div>

                <div className="admin-filters">
                  {['ALL', ...ORDER_STATUSES].map((st) => {
                    const count =
                      st === 'ALL'
                        ? orders.length
                        : orders.filter((o) => o.status === st).length;
                    return (
                      <button
                        key={st}
                        type="button"
                        className={`admin-chip${orderFilter === st ? ' admin-chip--active' : ''}`}
                        onClick={() => setOrderFilter(st)}
                      >
                        {st === 'ALL' ? 'Todas' : st} ({count})
                      </button>
                    );
                  })}
                </div>

                {filteredOrders.length === 0 ? (
                  <p className="admin-empty">No hay órdenes de pago en este estado.</p>
                ) : (
                  <div className="admin-list">
                    {filteredOrders.map((order) => (
                      <article key={order.id} className="admin-item">
                        <div className="admin-item__head">
                          <div>
                            <h4>
                              #{order.id} · <code>{order.reference}</code> —{' '}
                              {formatCop(order.amountCop)}
                            </h4>
                            <p className="admin-sub">
                              {order.serviceName} · {order.customerName} (
                              <a href={`mailto:${order.customerEmail}`} className="admin-link">
                                {order.customerEmail}
                              </a>
                              )
                            </p>
                          </div>

                          <div className="admin-item__controls">
                            <Badge tone={getOrderBadgeTone(order.status)}>{order.status}</Badge>
                            <select
                              aria-label={`Estado de orden ${order.reference}`}
                              className="admin-select"
                              value={order.status}
                              onChange={(e) => handleOrderStatus(order.id, e.target.value)}
                            >
                              {ORDER_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div className="admin-meta">
                          <span>Proveedor: {order.provider}</span>
                          <span>
                            Modalidad: {order.sessionsCount}{' '}
                            {order.sessionsCount > 1 ? 'sesiones' : 'sesión'}
                          </span>
                          {order.booking && (
                            <span>
                              Reserva #{order.booking.id}: {order.booking.date}{' '}
                              {order.booking.timeSlot} ({order.booking.status})
                            </span>
                          )}
                          <span>Creada: {formatDateTime(order.createdAt)}</span>
                          {order.paidAt && <span>Pagada: {formatDateTime(order.paidAt)}</span>}
                        </div>

                        {order.latestPayment && (
                          <div className="admin-payment-detail">
                            <span>
                              <strong>Última transacción:</strong>{' '}
                              <code>{order.latestPayment.providerTxId || '—'}</code>
                            </span>
                            <span>
                              <strong>Método:</strong> {order.latestPayment.paymentMethodLabel}
                            </span>
                            <span>
                              <strong>Firma webhook:</strong>{' '}
                              {order.latestPayment.signatureVerified
                                ? '✓ SHA-256 verificada'
                                : 'No verificada'}
                            </span>
                            {order.latestPayment.statusMessage && (
                              <span>
                                <strong>Mensaje:</strong> {order.latestPayment.statusMessage}
                              </span>
                            )}
                          </div>
                        )}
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
