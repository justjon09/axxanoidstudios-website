import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import SeoHead from '../../components/SeoHead';
import AdSlot from '../../components/AdSlot';
import ContentProse from '../Components/ContentProse';

export default function ServiceTemplate() {
  const { slug } = useParams();
  const [entry, setEntry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError(false);
    axios
      .get(`/api/theme/services/${slug}`)
      .then((res) => setEntry(res.data))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="py-12 font-mono text-xs text-slate-500">
        Loading service specification...
      </div>
    );
  }

  if (error || !entry) {
    return (
      <div className="py-16 text-center space-y-4">
        <div className="font-mono text-slate-500">404 // SERVICE_NOT_FOUND</div>
        <Link to="/services" className="inline-block text-xs font-mono text-sky-400 hover:underline">
          Return to Services
        </Link>
      </div>
    );
  }

  const { meta, content, raw } = entry;
  const category = raw?.service_category || 'project';
  const rate = raw?.client_hourly_rate;
  const deliverables = raw?.deliverables
    ? String(raw.deliverables).split('\n').map((line) => line.trim()).filter(Boolean)
    : [];

  return (
    <article className="space-y-10 max-w-4xl">
      <SeoHead
        title={meta.seo_title || meta.title}
        category="Services"
        description={meta.description}
        image={meta.image}
        canonical={meta.canonical_url}
      />

      <div className="space-y-4 border-b border-slate-800 pb-6">
        <Link
          to="/services"
          className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-400 hover:text-sky-400"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Services</span>
        </Link>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            {meta.title}
          </h1>
          {rate && (
            <span className="text-sm font-mono px-3 py-1 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
              Rate: ${rate}/hr
            </span>
          )}
        </div>

        {meta.description && (
          <p className="text-lg text-slate-300 leading-relaxed">{meta.description}</p>
        )}
      </div>

      <ContentProse body={content.body} />

      {deliverables.length > 0 && (
        <div className="p-6 rounded-lg border border-slate-800 bg-slate-900/50 space-y-3">
          <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-sky-400">
            Included Deliverables
          </h2>
          <ul className="space-y-2">
            {deliverables.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <AdSlot group="A" />

      <div className="p-6 rounded-lg border border-sky-500/30 bg-sky-500/5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-lg font-bold text-white">Ready to initiate this engagement?</h3>
          <p className="text-xs font-mono text-slate-400">
            Category pre-selected: `{category}`
          </p>
        </div>
        <Link
          to={`/contact?category=${category}`}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm transition"
        >
          <span>Request Scope</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </article>
  );
}