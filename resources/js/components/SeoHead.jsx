import { useEffect } from 'react';

const upsertMeta = (attr, key, content) => {
  if (!content) return;
  let tag = document.querySelector(`meta[${attr}="${key}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attr, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
};

export default function SeoHead({
  title,
  category,
  description,
  image,
  canonical,
  ogType = 'website',
  robots = null,
  jsonLd = null,
}) {
  useEffect(() => {
    const resolvedTitle = title
      ? `${title}${category ? ` | ${category}` : ''} — Axxanoid Studios`
      : 'Axxanoid Studios — Senior Full-Stack Engineering';

    document.title = resolvedTitle;

    const resolvedDesc =
      description ||
      'Axxanoid Studios LLC — Custom web tooling, high-throughput API integrations, and MariaDB/Laravel/React architecture.';

    const origin = window.location.origin;
    const rawImg = image || '/og-default.png';
    const resolvedImage = rawImg.startsWith('http')
      ? rawImg
      : `${origin}/${rawImg.replace(/^\/+/, '')}`;

    upsertMeta('name', 'description', resolvedDesc);
    upsertMeta('property', 'og:site_name', 'Axxanoid Studios');
    upsertMeta('property', 'og:type', ogType);
    upsertMeta('property', 'og:title', resolvedTitle);
    upsertMeta('property', 'og:description', resolvedDesc);
    upsertMeta('property', 'og:image', resolvedImage);

    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', resolvedTitle);
    upsertMeta('name', 'twitter:description', resolvedDesc);
    upsertMeta('name', 'twitter:image', resolvedImage);

    if (robots) {
      upsertMeta('name', 'robots', robots);
    } else {
      document.querySelector('meta[name="robots"]')?.remove();
    }

    if (canonical === null) {
      document.querySelector('link[rel="canonical"]')?.remove();
      document.querySelector('meta[property="og:url"]')?.remove();
    } else {
      const resolvedUrl = canonical || window.location.href;
      upsertMeta('property', 'og:url', resolvedUrl);
      let link = document.querySelector('link[rel="canonical"]');
      if (!link) {
        link = document.createElement('link');
        link.setAttribute('rel', 'canonical');
        document.head.appendChild(link);
      }
      link.setAttribute('href', resolvedUrl);
    }

    if (jsonLd) {
      let script = document.getElementById('seo-json-ld');
      if (!script) {
        script = document.createElement('script');
        script.id = 'seo-json-ld';
        script.type = 'application/ld+json';
        document.head.appendChild(script);
      }
      script.textContent = JSON.stringify(jsonLd);
    }
  }, [title, category, description, image, canonical, ogType, jsonLd]);

  return null;
}