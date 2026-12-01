import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Download,
  Lock,
  UserCheck,
  Calendar,
} from 'lucide-react';
import SeoHead from '../../components/SeoHead';
import AdSlot from '../../components/AdSlot';
import ContentProse from '../Components/ContentProse';
import { trackEvent } from '../../utils/analytics'

export default function WhitePaperTemplate() {
  const { slug } = useParams();
  const [entry, setEntry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  // Gated PDF unlock state
  const [unlocked, setUnlocked] = useState(false);
  const [gateForm, setGateForm] = useState({ name: '', email: '', company: '' });
  const [gateSubmitting, setGateSubmitting] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError(false);
    axios
      .get(`/api/theme/white-papers/${slug}`)
      .then((res) => setEntry(res.data))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [slug]);

  const handleGateUnlock = async (e) => {
    e.preventDefault();
    setGateSubmitting(true);
    try {
      await axios.post('/api/leads', {
        name: gateForm.name,
        email: gateForm.email,
        company: gateForm.company,
        service_category: 'project',
        requirements: `White Paper Download Request: ${entry?.meta?.title} (${slug})`,
      });
      setUnlocked(true);
      trackEvent('white_paper_unlock', { slug });
    } finally {
      setGateSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="py-12 font-mono text-xs text-slate-500">
        Loading white paper specification...
      </div>
    );
  }

  if (error || !entry) {
    return (
      <div className="py-16 text-center space-y-4">
        <div className="font-mono text-slate-500">404 // WHITE_PAPER_NOT_FOUND</div>
        <Link to="/work" className="inline-block text-xs font-mono text-sky-400 hover:underline">
          Return to White Papers
        </Link>
      </div>
    );
  }

  const { meta, content, raw } = entry;
  const takeaways = Array.isArray(raw.key_takeaways) ? raw.key_takeaways : [];
  const techStack = Array.isArray(raw.tech_stack) ? raw.tech_stack : [];
  const personas = Array.isArray(raw.target_personas) ? raw.target_personas : [];
  const industries = Array.isArray(raw.industries) ? raw.industries : [];
  const isGated = Boolean(raw.is_gated) && !unlocked;

  return (
    <article className="space-y-10 max-w-4xl">
      <SeoHead
        title={meta.seo_title || meta.title}
        category="White Papers"
        description={meta.description}
        image={meta.image}
        canonical={meta.canonical_url}
      />

      {/* Header & Metadata */}
      <header className="space-y-4 border-b border-slate-800 pb-6">
        <Link
          to="/work"
          className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-400 hover:text-sky-400"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to White Papers</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
          {raw.archetype && (
            <span className="px-2.5 py-0.5 rounded bg-sky-500/10 text-sky-400 border border-sky-500/30 uppercase">
              {raw.archetype.replace(/_/g, ' ')}
            </span>
          )}
          {raw.funnel_stage && (
            <span className="px-2.5 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-800 uppercase">
              {raw.funnel_stage}
            </span>
          )}
          {raw.reading_time_minutes && (
            <span className="inline-flex items-center gap-1 text-slate-400 ml-1">
              <Clock className="w-3.5 h-3.5" /> {raw.reading_time_minutes} min read
            </span>
          )}
        </div>

        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
          {meta.title}
        </h1>

        {meta.subtitle && (
          <p className="text-xl text-slate-300 leading-relaxed">{meta.subtitle}</p>
        )}

        {(raw.contributors || raw.last_reviewed_at) && (
          <div className="flex flex-wrap gap-6 pt-2 text-xs font-mono text-slate-400">
            {raw.contributors && (
              <span className="inline-flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5 text-sky-400" />
                SMEs: {raw.contributors}
              </span>
            )}
            {raw.last_reviewed_at && (
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-sky-400" />
                Reviewed: {raw.last_reviewed_at}
              </span>
            )}
          </div>
        )}
      </header>

      {/* Cover Image */}
      {meta.image && (
        <div className="rounded-lg border border-slate-800 bg-slate-900/50 overflow-hidden">
          <img
            src={meta.image}
            alt={meta.title}
            className="w-full max-h-[460px] object-cover"
          />
        </div>
      )}

      {/* Key Takeaways */}
      {takeaways.length > 0 && (
        <section className="p-6 rounded-lg border border-sky-500/30 bg-sky-500/5 space-y-3">
          <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-sky-400">
            Key Takeaways
          </h2>
          <ul className="space-y-2">
            {takeaways.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Executive Summary */}
      {content.executive_summary && (
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-white font-mono">Executive Summary</h2>
          <ContentProse body={content.executive_summary} />
        </section>
      )}

      {/* Primary Problem Statement */}
      {content.problem_statement && (
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-white font-mono">Primary Problem Statement</h2>
          <ContentProse body={content.problem_statement} />
        </section>
      )}

      {/* Main White Paper Body */}
      {content.body && (
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-white font-mono">Technical Analysis</h2>
          <ContentProse body={content.body} />
        </section>
      )}

      {/* Tech Stack, Target Personas & Industries */}
      {(techStack.length > 0 || personas.length > 0 || industries.length > 0) && (
        <section className="grid sm:grid-cols-3 gap-4 pt-4 border-t border-slate-800">
          {techStack.length > 0 && (
            <div className="p-4 rounded border border-slate-800 bg-slate-900/40 space-y-2">
              <div className="text-xs font-mono text-sky-400 uppercase">Tech Stack</div>
              <div className="flex flex-wrap gap-1.5">
                {techStack.map((t, i) => (
                  <span
                    key={i}
                    className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-xs font-mono text-emerald-400"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          )}
          {personas.length > 0 && (
            <div className="p-4 rounded border border-slate-800 bg-slate-900/40 space-y-2">
              <div className="text-xs font-mono text-sky-400 uppercase">Target Personas</div>
              <div className="text-sm text-slate-300">{personas.join(', ')}</div>
            </div>
          )}
          {industries.length > 0 && (
            <div className="p-4 rounded border border-slate-800 bg-slate-900/40 space-y-2">
              <div className="text-xs font-mono text-sky-400 uppercase">Industries</div>
              <div className="text-sm text-slate-300">{industries.join(', ')}</div>
            </div>
          )}
        </section>
      )}

      {/* PDF Download / Lead Gate */}
      {meta.pdf_url && (
        <section className="p-6 rounded-lg border border-slate-800 bg-slate-900/60 space-y-4">
          {isGated ? (
            <form onSubmit={handleGateUnlock} className="space-y-4">
              <div className="flex items-center gap-2 text-amber-400 font-mono text-sm font-bold">
                <Lock className="w-4 h-4" />
                <span>Unlock Full PDF Edition</span>
              </div>
              <div className="grid sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Your Name *"
                  value={gateForm.name}
                  onChange={(e) => setGateForm({ ...gateForm, name: e.target.value })}
                  className="px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white"
                />
                <input
                  type="email"
                  required
                  placeholder="Work Email *"
                  value={gateForm.email}
                  onChange={(e) => setGateForm({ ...gateForm, email: e.target.value })}
                  className="px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white"
                />
                <input
                  type="text"
                  placeholder="Company"
                  value={gateForm.company}
                  onChange={(e) => setGateForm({ ...gateForm, company: e.target.value })}
                  className="px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white"
                />
              </div>
              <button
                type="submit"
                disabled={gateSubmitting}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-sky-500 hover:bg-sky-400 text-slate-950 font-mono text-xs font-semibold cursor-pointer"
              >
                <span>{gateSubmitting ? 'Unlocking...' : 'Unlock & Download PDF'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-white">Download Full White Paper (PDF)</h3>
                <p className="text-xs font-mono text-slate-400">
                  Offline engineering reference edition.
                </p>
              </div>
              <a
                href={meta.pdf_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-mono text-xs font-semibold transition"
                onClick={() => trackEvent('white_paper_download', { slug })}
              >
                <Download className="w-4 h-4" />
                <span>Download PDF</span>
              </a>
            </div>
          )}
        </section>
      )}

      <AdSlot group="A" />

      {/* Primary CTA */}
      <section className="p-6 rounded-lg border border-sky-500/30 bg-sky-500/5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-lg font-bold text-white">Need this architecture implemented?</h3>
          <p className="text-xs font-mono text-slate-400">
            Schedule an architectural review or sprint build with Axxanoid Studios.
          </p>
        </div>
        <Link
          to={raw.cta_url || '/contact?category=project'}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm transition shrink-0"
        >
          <span>{raw.cta_label || 'Initiate Proposal'}</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </section>
    </article>
  );
}