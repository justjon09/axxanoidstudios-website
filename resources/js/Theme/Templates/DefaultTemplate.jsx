import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Download } from 'lucide-react';
import SeoHead from '../../components/SeoHead';
import AdSlot from '../../components/AdSlot';
import ContentProse from '../Components/ContentProse';

export default function DefaultTemplate() {
  const { schemaSlug, entrySlug } = useParams();
  const [schema, setSchema] = useState(null);
  const [entry, setEntry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    setLoading(true);
    setNotFound(false);

    axios
      .get(`/api/theme-blueprint/${schemaSlug}/${entrySlug}`)
      .then((res) => {
        setSchema(res.data.schema);
        setEntry(res.data.entry);
      })
      .catch(() => {
        setNotFound(true);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [schemaSlug, entrySlug]);

  if (loading) {
    return (
      <div className="py-12 font-mono text-xs text-slate-500">
        Loading entry...
      </div>
    );
  }

  if (notFound || !schema || !entry) {
    return (
      <div className="py-16 text-center space-y-4">
        <div className="font-mono text-slate-500">404 // ENTRY_NOT_FOUND</div>
        <Link to={`/${schemaSlug}`} className="inline-block text-xs font-mono text-sky-400 hover:underline">
          Return to {schemaSlug}
        </Link>
      </div>
    );
  }

  const orderedFields = Array.isArray(schema.fields) ? schema.fields : [];
  const raw = entry.raw || {};
  const mediaMap = entry.resolved_media || {};

  return (
    <article className="space-y-8 max-w-4xl">
      <SeoHead
        title={entry.meta?.seo_title || entry.meta?.title}
        category={schema.name}
        description={entry.meta?.description}
        image={entry.meta?.image}
        canonical={entry.meta?.canonical_url}
      />

      <header className="space-y-3 border-b border-slate-800 pb-6">
        <Link
          to={`/${schema.slug}`}
          className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-400 hover:text-sky-400"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to {schema.name}</span>
        </Link>

        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
          {entry.meta?.title}
        </h1>
      </header>

      {/* Universal Base Narrative (main_body) */}
      {raw.main_body && (
        <section className="space-y-2">
          <ContentProse body={raw.main_body} />
        </section>
      )}

      {/* All Schema Fields Rendered in Exact sort_order */}
      <div className="space-y-6">
        {orderedFields.map((field) => {
          const val = raw[field.handle];
          if (val === null || val === undefined || val === '') return null;

          if (field.field_type === 'media') {
            const mediaInfo = mediaMap[field.handle];
            if (!mediaInfo?.file_path) return null;
            const isImage = mediaInfo.mime_type?.startsWith('image/');

            return (
              <section key={field.id} className="space-y-2">
                <h2 className="text-xs font-mono uppercase tracking-wider text-sky-400">
                  {field.label}
                </h2>
                {isImage ? (
                  <div className="rounded-lg border border-slate-800 bg-slate-900/50 overflow-hidden">
                    <img
                      src={mediaInfo.file_path}
                      alt={field.label}
                      className="w-full max-h-[460px] object-contain"
                    />
                  </div>
                ) : (
                  <a
                    href={mediaInfo.file_path}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-slate-900 border border-slate-800 hover:border-sky-500 text-xs font-mono text-sky-400 transition"
                  >
                    <Download className="w-4 h-4" />
                    <span>{mediaInfo.file_name || 'Download Asset'}</span>
                  </a>
                )}
              </section>
            );
          }

          if (field.field_type === 'wysiwyg' || field.field_type === 'textarea') {
            return (
              <section key={field.id} className="space-y-2">
                <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-sky-400">
                  {field.label}
                </h2>
                <ContentProse body={String(val)} />
              </section>
            );
          }

          if (field.field_type === 'json') {
            return (
              <section key={field.id} className="p-4 rounded border border-slate-800 bg-slate-900/40 space-y-2">
                <h2 className="text-xs font-mono uppercase tracking-wider text-sky-400">
                  {field.label}
                </h2>
                {Array.isArray(val) ? (
                  <div className="flex flex-wrap gap-2">
                    {val.map((item, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 rounded bg-slate-950 border border-slate-800 text-xs font-mono text-emerald-400"
                      >
                        {String(item)}
                      </span>
                    ))}
                  </div>
                ) : (
                  <pre className="text-xs font-mono text-slate-300 overflow-x-auto">
                    {JSON.stringify(val, null, 2)}
                  </pre>
                )}
              </section>
            );
          }

          if (field.field_type === 'toggle' || field.field_type === 'boolean') {
            return (
              <div key={field.id} className="p-4 rounded border border-slate-800 bg-slate-900/40 flex items-center justify-between">
                <span className="text-xs font-mono uppercase text-slate-400">{field.label}</span>
                <span
                  className={`px-2.5 py-0.5 rounded text-xs font-mono ${
                    val
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {val ? 'Active / True' : 'Inactive / False'}
                </span>
              </div>
            );
          }

          return (
            <div key={field.id} className="p-4 rounded border border-slate-800 bg-slate-900/40 space-y-1">
              <div className="text-xs font-mono uppercase text-sky-400">{field.label}</div>
              <div className="text-sm text-slate-200">{String(val)}</div>
            </div>
          );
        })}
      </div>

      <AdSlot group="A" />
    </article>
  );
}