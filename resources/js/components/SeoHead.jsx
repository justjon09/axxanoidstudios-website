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

export default function SeoHead({ title, category, description, image, canonical }) {
  useEffect(() => {
    const resolvedTitle = title
      ? `${title}${category ? ` | ${category}` : ''} — Axxanoid Studios`
      : 'Axxanoid Studios — Senior Full-Stack Engineering';

    document.title = resolvedTitle;

    const resolvedDesc =
      description ||
      'Axxanoid Studios LLC — Custom web tooling, high-throughput API integrations, and MariaDB/Laravel/React architecture.';

    upsertMeta('name', 'description', resolvedDesc);
    upsertMeta('property', 'og:title', resolvedTitle);
    upsertMeta('property', 'og:description', resolvedDesc);
    if (image) {
      upsertMeta('property', 'og:image', image);
    }

    if (canonical) {
      let link = document.querySelector('link[rel="canonical"]');
      if (!link) {
        link = document.createElement('link');
        link.setAttribute('rel', 'canonical');
        document.head.appendChild(link);
      }
      link.setAttribute('href', canonical);
    }
  }, [title, category, description, image, canonical]);

  return null;
}