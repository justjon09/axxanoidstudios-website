import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  DollarSignIcon,
} from 'lucide-react';
import SeoHead from '../../components/SeoHead';
import AdSlot from '../../components/AdSlot';
import ContentProse from '../Components/ContentProse';
import { trackEvent } from '../../utils/analytics';
import OperationalFlow from '../Components/OperationalFlow';

export default function TaskTemplate() {
  const { slug } = useParams();
  const [entry, setEntry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [contact, setContact] = useState({ name: '', email: '' });
  const [taskAnswers, setTaskAnswers] = useState({});
  const [fallbackDetails, setFallbackDetails] = useState('');
  const [taskSubmitting, setTaskSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [formLocked, setFormLocked] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError(false);
    setFormLocked(false);
    setTaskAnswers({});
    setFallbackDetails('');

    axios
      .get(`/api/theme/tasks/${slug}`)
      .then((res) => setEntry(res.data))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [slug]);

  const handlePushToQueue = async (e) => {
    e.preventDefault();
    setTaskSubmitting(true);
    setSubmitError('');

    const taskNeeds = Array.isArray(entry?.raw?.task_needs) ? entry.raw.task_needs : [];
    const payload = {
      name: contact.name,
      email: contact.email,
      task_slug: slug,
      task_title: entry?.meta?.title,
      service_category: 'agent_task',
      ...(taskNeeds.length > 0
        ? { task_inputs: taskAnswers }
        : { input: fallbackDetails }),
    };

    try {
      await axios.post('/api/leads', payload);
      setFormLocked(true);
      trackEvent('task_requested', { slug });
    } catch (err) {
      setSubmitError('Unable to submit task request. Please verify your inputs.');
    } finally {
      setTaskSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="py-12 font-mono text-xs text-slate-500">
        Loading task specification...
      </div>
    );
  }

  if (error || !entry) {
    return (
      <div className="py-16 text-center space-y-4">
        <div className="font-mono text-slate-500">404 // TASK_NOT_FOUND</div>
        <Link to="/services" className="inline-block text-xs font-mono text-sky-400 hover:underline">
          Return to Services
        </Link>
      </div>
    );
  }

  const { meta, content, raw } = entry;
  const chargeAmount = raw.charge_amount || 'TBD';
  const deliverables = Array.isArray(raw.deliverables) ? raw.deliverables : [];
  const displayName = raw.agent_name || 'Noid';
  const taskNeeds = Array.isArray(raw.task_needs) ? raw.task_needs : [];
  const taskExtra = Array.isArray(raw.extra_info) ? raw.extra_info : [];

  return (
    <article className="space-y-10 max-w-4xl">
      <SeoHead
        title={meta.seo_title || meta.title}
        category="Tasks"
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
          <span>Back to Services</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
          {raw.category && (
            <span className="px-2.5 py-0.5 rounded bg-sky-500/10 text-sky-400 border border-sky-500/30 uppercase">
              {raw.category.replace(/_/g, ' ')}
            </span>
          )}
          {displayName && (
            <span className="px-2.5 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-800 uppercase">
              {displayName}
            </span>
          )}
          {raw.estimated_turn_around && (
            <span className="inline-flex items-center gap-1 text-slate-400 ml-1">
              <Clock className="w-3.5 h-3.5" /> {raw.estimated_turn_around} hour eta
            </span>
          )}
          {chargeAmount && (
            <span className="inline-flex items-center gap-1 text-slate-400 ml-1">
              <DollarSignIcon className="w-3.5 h-3.5" /> {chargeAmount}
            </span>
          )}
        </div>

        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
          {meta.title}
        </h1>

        {meta.subtitle && (
          <p className="text-xl text-slate-300 leading-relaxed">{meta.subtitle}</p>
        )}
      </header>

      {meta.image && (
        <div className="rounded-lg border border-slate-800 bg-slate-900/50 overflow-hidden">
          <img
            src={meta.image}
            alt={meta.title}
            className="w-full max-h-[460px] object-cover"
          />
        </div>
      )}

      {deliverables.length > 0 && (
        <section className="p-6 rounded-lg border border-sky-500/30 bg-sky-500/5 space-y-3">
          <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-sky-400">
            Key Deliverables
          </h2>
          <ul className="space-y-2">
            {deliverables.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {content.body && (
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-white font-mono">Task Details</h2>
          <ContentProse body={content.body} />
        </section>
      )}

      <OperationalFlow eyebrow="Order Fulfillment" needs={taskNeeds} extras={taskExtra} />

      {/* Dynamic Per-Task-Need Capture Form */}
      <section className="p-6 rounded-lg border border-slate-800 bg-slate-900/60 space-y-4">
        <form onSubmit={handlePushToQueue} className="space-y-5">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <span className="text-amber-400 font-mono text-sm font-bold">
              {raw.cta_label || 'Task Intake Specification'}
            </span>
            <span className="text-xs font-mono text-slate-500">
              AGENT: {displayName.toUpperCase()}
            </span>
          </div>

          {submitError && (
            <div className="p-3 rounded bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-mono">
              {submitError}
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-mono text-slate-300 mb-1">Your Name *</label>
              <input
                type="text"
                required
                disabled={formLocked}
                placeholder="Jane Doe"
                value={contact.name}
                onChange={(e) => setContact({ ...contact, name: e.target.value })}
                className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-slate-300 mb-1">Work Email *</label>
              <input
                type="email"
                required
                disabled={formLocked}
                placeholder="you@company.com"
                value={contact.email}
                onChange={(e) => setContact({ ...contact, email: e.target.value })}
                className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white"
              />
            </div>
          </div>

          {taskNeeds.length > 0 ? (
            <div className="space-y-3 pt-2 border-t border-slate-800/80">
              <div className="text-xs font-mono uppercase text-sky-400">
                Required Task Inputs ({taskNeeds.length})
              </div>
              {taskNeeds.map((needLabel, idx) => (
                <div key={idx}>
                  <label className="block text-xs font-mono text-slate-300 mb-1">
                    {needLabel} *
                  </label>
                  <input
                    type="text"
                    required
                    disabled={formLocked}
                    placeholder={`Enter ${needLabel}...`}
                    value={taskAnswers[needLabel] || ''}
                    onChange={(e) =>
                      setTaskAnswers((prev) => ({ ...prev, [needLabel]: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white"
                  />
                </div>
              ))}
            </div>
          ) : (
            <div>
              <label className="block text-xs font-mono text-slate-300 mb-1">
                Task Requirements *
              </label>
              <textarea
                rows={4}
                required
                disabled={formLocked}
                placeholder="Provide the details needed to complete this task..."
                value={fallbackDetails}
                onChange={(e) => setFallbackDetails(e.target.value)}
                className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white"
              />
            </div>
          )}

          {formLocked && (
            <div className="p-3 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono">
              Task request queued. {displayName} will review your inputs and reach out via email shortly.
            </div>
          )}

          <button
            type="submit"
            disabled={taskSubmitting || formLocked}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-slate-950 font-mono text-xs font-semibold cursor-pointer"
          >
            <span>
              {formLocked
                ? 'Request Queued'
                : taskSubmitting
                ? 'Submitting...'
                : raw.cta_label || 'Submit Task Request'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </section>

      <AdSlot group="A" />
    </article>
  );
}