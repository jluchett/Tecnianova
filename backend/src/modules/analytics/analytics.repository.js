import { getPool } from '../../shared/database/pool.js';
import { getRevenueMetrics } from '../payments/payment.repository.js';

const memoryEvents = [];

export async function recordEvent(event) {
  const db = getPool();
  if (!db) {
    memoryEvents.push({ ...event, createdAt: new Date().toISOString() });
    if (memoryEvents.length > 5000) memoryEvents.shift();
    return;
  }

  await db.query(
    `INSERT INTO analytics_events (
       event_type, path, label, referrer, utm_source, utm_medium, utm_campaign
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [
      event.eventType,
      event.path,
      event.label,
      event.referrer,
      event.utmSource,
      event.utmMedium,
      event.utmCampaign,
    ]
  );
}

export async function getSummary(days = 30) {
  const safeDays = Math.min(Math.max(Number.parseInt(days, 10) || 30, 1), 365);
  const db = getPool();
  const revenue = await getRevenueMetrics(safeDays);

  if (!db) {
    const cutoff = Date.now() - safeDays * 24 * 60 * 60 * 1000;
    const recent = memoryEvents.filter((e) => new Date(e.createdAt).getTime() >= cutoff);
    const pageViews = recent.filter((e) => e.eventType === 'page_view').length;
    const ctaClicks = recent.filter((e) => e.eventType === 'cta_click').length;
    const contacts = recent.filter((e) => e.eventType === 'contact_submitted').length;
    const bookings = recent.filter((e) => e.eventType === 'booking_created').length;
    return {
      days: safeDays,
      totals: {
        pageViews,
        ctaClicks,
        contacts,
        bookings,
        paidOrders: revenue.paidOrders,
        revenueCop: revenue.revenueCop,
        conversionRate:
          pageViews > 0 ? Number((((contacts + bookings) / pageViews) * 100).toFixed(2)) : 0,
      },
      topPages: [],
      topSources: [],
      topCtas: [],
      daily: [],
    };
  }

  const [eventTotalsRes, contactsRes, bookingsRes, pagesRes, sourcesRes, ctasRes, dailyRes] =
    await Promise.all([
      db.query(
        `SELECT
           COUNT(*) FILTER (WHERE event_type = 'page_view')::int AS page_views,
           COUNT(*) FILTER (WHERE event_type = 'cta_click')::int AS cta_clicks
         FROM analytics_events
         WHERE created_at >= NOW() - ($1::int * INTERVAL '1 day')`,
        [safeDays]
      ),
      db.query(
        `SELECT COUNT(*)::int AS total
         FROM contacts
         WHERE created_at >= NOW() - ($1::int * INTERVAL '1 day')`,
        [safeDays]
      ),
      db.query(
        `SELECT COUNT(*)::int AS total
         FROM bookings
         WHERE created_at >= NOW() - ($1::int * INTERVAL '1 day')`,
        [safeDays]
      ),
      db.query(
        `SELECT path, COUNT(*)::int AS views
         FROM analytics_events
         WHERE event_type = 'page_view'
           AND created_at >= NOW() - ($1::int * INTERVAL '1 day')
         GROUP BY path
         ORDER BY views DESC
         LIMIT 10`,
        [safeDays]
      ),
      db.query(
        `SELECT
           COALESCE(
             NULLIF(utm_source, ''),
             NULLIF(referrer, ''),
             'Directo'
           ) AS source,
           COUNT(*)::int AS visits
         FROM analytics_events
         WHERE event_type = 'page_view'
           AND created_at >= NOW() - ($1::int * INTERVAL '1 day')
         GROUP BY source
         ORDER BY visits DESC
         LIMIT 10`,
        [safeDays]
      ),
      db.query(
        `SELECT label, COUNT(*)::int AS clicks
         FROM analytics_events
         WHERE event_type = 'cta_click'
           AND label <> ''
           AND created_at >= NOW() - ($1::int * INTERVAL '1 day')
         GROUP BY label
         ORDER BY clicks DESC
         LIMIT 10`,
        [safeDays]
      ),
      db.query(
        `SELECT
           TO_CHAR(created_at AT TIME ZONE 'America/Bogota', 'YYYY-MM-DD') AS day,
           COUNT(*) FILTER (WHERE event_type = 'page_view')::int AS views,
           COUNT(*) FILTER (WHERE event_type = 'cta_click')::int AS clicks
         FROM analytics_events
         WHERE created_at >= NOW() - INTERVAL '14 days'
         GROUP BY day
         ORDER BY day DESC`,
        []
      ),
    ]);

  const pageViews = eventTotalsRes.rows[0]?.page_views || 0;
  const ctaClicks = eventTotalsRes.rows[0]?.cta_clicks || 0;
  const contacts = contactsRes.rows[0]?.total || 0;
  const bookings = bookingsRes.rows[0]?.total || 0;
  const conversionRate =
    pageViews > 0 ? Number((((contacts + bookings) / pageViews) * 100).toFixed(2)) : 0;

  return {
    days: safeDays,
    totals: {
      pageViews,
      ctaClicks,
      contacts,
      bookings,
      paidOrders: revenue.paidOrders,
      revenueCop: revenue.revenueCop,
      conversionRate,
    },
    topPages: pagesRes.rows,
    topSources: sourcesRes.rows,
    topCtas: ctasRes.rows,
    daily: dailyRes.rows,
  };
}
