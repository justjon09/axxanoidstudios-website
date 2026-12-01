let initializedId = null;

export function initGa4(measurementId) {
  if (!measurementId || initializedId === measurementId) return;
  if (!/^G-[A-Z0-9]+$/i.test(measurementId.trim())) return;

  const id = measurementId.trim();
  initializedId = id;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
  };
  window.gtag('js', new Date());
  window.gtag('config', id, { send_page_view: false });

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(script);
}

export function trackPageView(path, title) {
  if (!initializedId || typeof window.gtag !== 'function') return;
  if (path.startsWith('/admin')) return;

  window.gtag('event', 'page_view', {
    page_path: path,
    page_title: title || document.title,
  });
}

export function trackEvent(eventName, params = {}) {
  if (!initializedId || typeof window.gtag !== 'function') return;
  if (window.location.pathname.startsWith('/admin')) return;

  window.gtag('event', eventName, params);
}