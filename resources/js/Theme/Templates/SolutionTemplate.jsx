import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, ShieldCheck } from 'lucide-react';
import SeoHead from '../../components/SeoHead';
import AdSlot from '../../components/AdSlot';
import ContentProse from '../Components/ContentProse';
import OperationalFlow from '../Components/OperationalFlow';

export default function SolutionTemplate() {
  const { slug } = useParams();
  const [entry, setEntry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError(false);
    axios
      .get(`/api/theme/solutions/${slug}`)
      .then((res) => setEntry(res.data))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="py-12 font-mono text-xs text-slate-500">
        Loading vertical solution architecture...
      </div>
    );
  }

  if (error || !entry) {
    return (
      <div className="py-16 text-center space-y-4">
        <div className="font-mono text-slate-500">404 // SOLUTION_NOT_FOUND</div>
        <Link to="/services" className="inline-block text-xs font-mono text-sky-400 hover:underline">
          Return to Services &amp; Solutions
        </Link>
      </div>
    );
  }

  const { meta, content, raw } = entry;
  const category = raw?.service_category || 'project';
  const deliverables = Array.isArray(raw?.deliverables)
    ? raw.deliverables
    : raw?.deliverables
    ? String(raw.deliverables)
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
    : [];
  const blocks = Array.isArray(content?.blocks) ? content.blocks : [];

  return (
    <article className="space-y-10 max-w-4xl">
      <SeoHead
        title={meta.seo_title || meta.title}
        category="Solutions"
        description={meta.description}
        image={meta.image}
        canonical={meta.canonical_url}
      />

      <header className="space-y-4 border-b border-slate-800 pb-6">
        <Link
          to="/services"
          className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-400 hover:text-sky-400"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Services &amp; Solutions</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
          {(raw?.path_badge || raw?.target_vertical) && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-sky-500/10 text-sky-400 border border-sky-500/30 uppercase">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{raw.path_badge || raw.target_vertical}</span>
            </span>
          )}
          {raw?.engagement_model && (
            <span className="px-2.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
              {raw.engagement_model}
            </span>
          )}
          {raw?.turnaround_estimate && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-700">
              <Clock className="w-3 h-3 text-sky-400" />
              <span>{raw.turnaround_estimate}</span>
            </span>
          )}
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
          {meta.title}
        </h1>

        {meta.subtitle && <p className="text-lg text-slate-300 leading-relaxed">{meta.subtitle}</p>}
      </header>

      {meta.image && (
        <div className="rounded-lg border border-slate-800 overflow-hidden bg-slate-950">
          <img src={meta.image} alt={meta.title} className="w-full max-h-96 object-cover" />
        </div>
      )}

      {content?.executive_summary && (
        <section className="p-6 rounded-lg border border-sky-500/30 bg-sky-500/5 space-y-2">
          <h2 className="text-xs font-mono uppercase tracking-wider text-sky-400">
            Executive Outcome
          </h2>
          <ContentProse body={content.executive_summary} />
        </section>
      )}

      {content?.problem_statement && (
        <section className="p-6 rounded-lg border border-slate-800 bg-slate-900/50 space-y-2">
          <h2 className="text-xs font-mono uppercase tracking-wider text-amber-400">
            The Operational &amp; Compliance Bottleneck
          </h2>
          <ContentProse body={content.problem_statement} />
        </section>
      )}

      {content?.body && <ContentProse body={content.body} />}

      {blocks.length > 0 && <OperationalFlow blocks={blocks} />}

      {deliverables.length > 0 && (
        <div className="p-6 rounded-lg border border-slate-800 bg-slate-900/50 space-y-3">
          <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-sky-400">
            Included Deliverables
          </h2>
          <ul className="space-y-2">
            {deliverables.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{typeof item === 'string' ? item : item?.label || item?.title || JSON.stringify(item)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <AdSlot group="A" />

      <div className="p-6 rounded-lg border border-sky-500/30 bg-sky-500/5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-lg font-bold text-white">
            Ready to scope {raw?.target_vertical || 'this solution'}?
          </h3>
          <p className="text-xs font-mono text-slate-400">
            Pre-scoped solution: `{slug}`
          </p>
        </div>
        <Link
          to={`/contact?category=${category}&solution=${slug}`}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm transition shrink-0"
        >
          <span>{raw?.home_cta_label || 'Request Architecture Scope'}</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </article>
  );
}