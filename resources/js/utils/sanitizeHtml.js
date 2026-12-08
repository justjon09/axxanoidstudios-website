export function sanitizeHtml(html) {
  if (!html || typeof html !== 'string') return '';

  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');

  doc.querySelectorAll('script, iframe, object, embed, form').forEach((el) => el.remove());

  doc.querySelectorAll('*').forEach((el) => {
    Array.from(el.attributes).forEach((attr) => {
      const name = attr.name.toLowerCase();
      const value = attr.value.trim().toLowerCase();
      if (name.startsWith('on') || value.startsWith('javascript:') || value.startsWith('data:text/html')) {
        el.removeAttribute(attr.name);
      }
    });
  });

  doc.querySelectorAll('pre, pre code').forEach((el) => {
    if (el.childNodes.length === 1 && el.firstChild.nodeType === Node.TEXT_NODE) {
      let text = el.textContent || '';
      if (text.includes('\\n')) {
        text = text.replace(/\\n/g, '\n');
      }
      text = text.replace(/\\([#_*`])/g, '$1');
      el.textContent = text;
    }
  });

  return doc.body.innerHTML;
}

export function isSafeUrl(url) {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  return trimmed.startsWith('https://') || trimmed.startsWith('http://') || trimmed.startsWith('/');
}