import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import axios from 'axios';
import { ArrowRight, FileText } from 'lucide-react';
import SeoHead from '../../components/SeoHead';

export default function DefaultTemplates() {
  const { schemaSlug } = useParams();
  const [schema, setSchema] = useState(null);
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    setLoading(true);
    setNotFound(false);

    axios
      .get(`/api/theme-blueprint/${schemaSlug}`)
      .then((res) => {
        setSchema(res.data.schema);
        setEntries(Array.isArray(res.data.entries) ? res.data.entries : []);
      })
      .catch(() => {
        setNotFound(true);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [schemaSlug]);

  if (loading) {
    return (
      <div className="py-12 font-mono text-xs text-slate-500">
        Loading {schemaSlug}...
      </div>
    );
  }

  if (notFound || !schema) {
    return (
      <div className="text-center py-20 font-mono text-slate-500">
        404 // ROUTE_NOT_FOUND
      </div>
    );
  }

  const orderedFields = Array.isArray(schema.fields) ? schema.fields : [];

  return (
    <div className="space-y-10">
      <SeoHead
        title={schema.name}
        description={schema.description || `${schema.name} — Axxanoid Studios`}
      />

      <div className="border-b border-slate-800 pb-6 space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-white">{schema.name}</h1>
        {schema.description && <p className="text-slate-400">{schema.description}</p>}
      </div>

      {entries.length === 0 ? (
        <div className="p-8 rounded-lg border border-slate-800 bg-slate-900/40 font-mono text-xs text-slate-500">
          No published entries found in `{schema.slug}` yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {entries.map((entry) => {
            const raw = entry.raw || {};
            const previewFields = orderedFields
              .filter((f) => {
                const v = raw[f.handle];
                return (
                  f.field_type !== 'media' &&
                  f.field_type !== 'wysiwyg' &&
                  v !== null &&
                  v !== undefined &&
                  v !== ''
                );
              })
              .slice(0, 3);

            return (
              <div
                key={entry.id}
                className="p-6 rounded-lg border border-slate-800 bg-slate-900/50 hover:border-sky-500/40 transition flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs font-mono text-sky-400">
                    <FileText className="w-4 h-4" />
                    <span>{entry.slug}</span>
                  </div>
                  <h3 className="text-xl font-bold text-white">{entry.meta?.title}</h3>
                  {entry.meta?.description && (
                    <p className="text-sm text-slate-400 line-clamp-3">
                      {entry.meta.description}
                    </p>
                  )}

                  {previewFields.length > 0 && (
                    <div className="space-y-1 pt-2 border-t border-slate-800/60">
                      {previewFields.map((field) => {
                        const val = raw[field.handle];
                        const display = Array.isArray(val)
                          ? val.join(', ')
                          : typeof val === 'boolean'
                          ? val ? 'Yes' : 'No'
                          : String(val);

                        return (
                          <div key={field.id} className="text-xs font-mono text-slate-400 truncate">
                            <span className="text-slate-500">{field.label}:</span>{' '}
                            <span className="text-slate-200">{display}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <Link
                  to={`/${schema.slug}/${entry.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-mono text-sky-400 hover:text-sky-300 pt-3 border-t border-slate-800/80"
                >
                  <span>View Entry</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}