const API_URL = import.meta.env.VITE_API_URL || '';

function getUtmParams() {
  if (typeof window === 'undefined') return {};
  const params = new URLSearchParams(window.location.search);
  return {
    utmSource: params.get('utm_source') || '',
    utmMedium: params.get('utm_medium') || '',
    utmCampaign: params.get('utm_campaign') || '',
  };
}

export function trackEvent(eventType, { path, label = '' } = {}) {
  if (typeof window === 'undefined') return;
  const resolvedPath = path || window.location.pathname || '/';
  if (resolvedPath.startsWith('/admin')) return;

  const payload = {
    eventType,
    path: resolvedPath,
    label,
    referrer: document.referrer || '',
    ...getUtmParams(),
  };

  fetch(`${API_URL}/api/v1/analytics/event`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    keepalive: true,
  }).catch(() => {
    // Nunca interrumpir la experiencia si analytics falla.
  });
}

export function trackPageView(path) {
  trackEvent('page_view', { path });
}

export function trackCta(label, path) {
  trackEvent('cta_click', { label, path });
}
