import React from 'react';
import { sanitizeHtml } from '../../utils/sanitizeHtml'

export default function ContentProse({ body, className = '' }) {
  if (!body) return null;

  const looksLikeHtml = /<[a-z][\s\S]*>/i.test(body);

  if (looksLikeHtml) {
    return (
      <div
        className={`content-prose p-6 rounded-lg border border-slate-800 bg-slate-900/40 text-slate-200 leading-relaxed ${className}`}
        dangerouslySetInnerHTML={{ __html: sanitizeHtml(body) }}
      />
    );
  }

  return (
    <div
      className={`p-6 rounded-lg border border-slate-800 bg-slate-900/40 text-slate-200 leading-relaxed whitespace-pre-wrap ${className}`}
    >
      {body}
    </div>
  );
}