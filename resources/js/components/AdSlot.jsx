import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { ExternalLink } from 'lucide-react';
import { sanitizeHtml, isSafeUrl } from '../utils/sanitizeHtml';
import { trackEvent } from '../utils/analytics'

export default function AdSlot({ group = 'A', className = '' }) {
  const [ad, setAd] = useState(null);

  useEffect(() => {
    axios
      .get(`/api/ads/${encodeURIComponent(group)}`)
      .then((res) => {
        const list = Array.isArray(res.data) ? res.data : [];
        if (list.length > 0) {
          setAd(list[0]);
        } else {
          setAd(null);
        }
      })
      .catch(() => {
        setAd(null);
      });
  }, [group]);

  if (!ad) return null;

  const data = ad.data || {};
  const hasSnippet = Boolean(data.main_body && data.main_body.trim() !== '');
  const hasBanner = Boolean(data.banner_image);

  return (
    <aside
      className={`rounded-lg border border-slate-800 bg-slate-900/50 p-4 space-y-3 ${className}`}
    >
      <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 uppercase">
        <span>PARTNER_SPOTLIGHT // GROUP_{group.toUpperCase()}</span>
        {data.target_url && (
          <a
            href={isSafeUrl(data.target_url) ? data.target_url : '#'}
            target="_blank"
            rel="noopener noreferrer sponsored"
            className="inline-flex items-center gap-1 text-sky-400 hover:text-sky-300"
            onClick={() => trackEvent('affiliate_click', { group, title: ad.title })}
          >
            <span>Visit</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        )}
      </div>

      {hasBanner && (
        <a
          href={isSafeUrl(data.target_url) ? data.target_url : '#'}
          target="_blank"
          rel="noopener noreferrer sponsored"
          className="block overflow-hidden rounded border border-slate-800 hover:border-sky-500/40 transition"
          onClick={() => trackEvent('affiliate_click', { group, title: ad.title })}
        >
          <img
            src={data.banner_image}
            alt={ad.title}
            className="w-full max-h-48 object-cover"
          />
        </a>
      )}

      {hasSnippet && (
        <div
          className="text-sm text-slate-300 prose prose-invert max-w-none"
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(data.main_body) }}
        />
      )}
    </aside>
  );
}