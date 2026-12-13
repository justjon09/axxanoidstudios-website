import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Layers, Zap } from 'lucide-react';
import SeoHead from '../components/SeoHead';
import { trackEvent } from '../utils/analytics';

const CATEGORIES = [
  {
    id: 'hours',
    label: 'Hourly Advisory / Retainer',
    icon: Clock,
    baseEstimate: 750,
    desc: 'Architecture reviews, performance/memory debugging, TDD setup, or senior oversight.',
  },
  {
    id: 'task',
    label: 'Task-Based Sprint',
    icon: Zap,
    baseEstimate: 1500,
    desc: 'API connectors, fulfillment webhooks, CI/CD pipelines, or targeted system fixes.',
  },
  {
    id: 'project',
    label: 'Full Custom Build',
    icon: Layers,
    baseEstimate: 5000,
    desc: 'End-to-end SaaS/web portals, Electron/Chrome apps, AI agents, or legacy migrations.',
  },
];

const PROJECT_TYPES = [
  {
    id: 'Enterprise SaaS & Cloud Platforms',
    desc: 'High-density React/TypeScript/Angular SPAs, multi-tenant portals, AWS/OCI & Kubernetes.',
  },
  {
    id: 'Custom Web Portals, CMS & APIs',
    desc: 'Laravel/PHP, Python, or Node.js backends, headless CMS, REST/GraphQL, & Salesforce/CRM sync.',
  },
  {
    id: 'Local AI Agents, RAG & Automation',
    desc: 'Sovereign local LLMs (Ollama / Apple MLX), custom RAG pipelines, cron daemons, & AI media.',
  },
  {
    id: 'Omnichannel E-Commerce & Fulfillment',
    desc: 'Shopify, WooCommerce, TikTok Shop, Printful/Roastify warehouse mapping, & Stripe/Authorize.net.',
  },
  {
    id: 'Desktop Apps (Electron) & Chrome Extensions',
    desc: 'Windows/macOS Electron apps (installers, code signing, auto-updates) & Manifest V3 extensions.',
  },
  {
    id: 'Legacy Modernization, Testing & DevOps',
    desc: '0-to-1 legacy-to-SPA migrations, TDD (Jest/PHPUnit/Cypress), CI/CD, SQL tuning, & 301 SEO.',
  },
  {
    id: 'Web3 Forensics & Real-Time Workers',
    desc: 'Python/Rust WebSocket node triggers, EVM bytecode/contract analysis, & queued workers.',
  },
];

const TIMELINES = [
  { id: 'urgent', label: 'ASAP (1-2 Weeks)', multiplier: 1.25 },
  { id: 'standard', label: 'Standard (3-6 Weeks)', multiplier: 1.0 },
  { id: 'flexible', label: 'Flexible (6+ Weeks)', multiplier: 1.0 },
];

const SYSTEM_STATES = [
  'Greenfield (0-to-1 Build)',
  'Legacy Modernization / SPA Migration',
  'Scaling / Performance / Memory Audit',
  'Third-Party API / Fulfillment Integration',
];

const STACK_GROUPS = [
  {
    group: 'Backend & APIs',
    items: ['Laravel / PHP', 'Python', 'Rust', 'Node.js / Go', 'REST / GraphQL APIs', 'Microservices'],
  },
  {
    group: 'Frontend & Clients',
    items: [
      'React / Next.js',
      'TypeScript',
      'Vue.js',
      'Angular / RxJS',
      'Tailwind CSS',
      'WebSockets',
      'Electron (Win/macOS)',
      'Chrome Extension (MV3)',
    ],
  },
  {
    group: 'Data, Cloud & DevOps',
    items: [
      'MySQL / MariaDB',
      'PostgreSQL',
      'Redis Queues / Cache',
      'DynamoDB / Oracle DB',
      'AWS (EC2/S3/Lambda)',
      'Oracle Cloud (OCI)',
      'Docker / Kubernetes',
      'CI/CD & Linux/Nginx',
    ],
  },
  {
    group: 'AI, E-Commerce & Quality',
    items: [
      'Ollama / Apple MLX',
      'Custom RAG Pipelines',
      'Shopify / WooCommerce / TikTok Shop',
      'WordPress / Drupal',
      'Stripe / Authorize.net',
      'TDD (Jest / PHPUnit / Cypress)',
      'Accessibility (A11Y) & Perf',
    ],
  },
];

export default function Contact() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const initialCategory = searchParams.get('category');
  const initialSolution = searchParams.get('solution') || '';
  const validCategory = ['hours', 'task', 'project'].includes(initialCategory)
    ? initialCategory
    : 'project';

  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    service_category: validCategory,
    solution_slug: initialSolution,
    project_types: [],
    timeline: 'standard',
    system_state: SYSTEM_STATES[0],
    stack: [],
    budget_range: '$2,500 - $10,000',
    requirements: '',
    name: '',
    email: '',
    company: '',
    role: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      ...(['hours', 'task', 'project'].includes(initialCategory)
        ? { service_category: initialCategory }
        : {}),
      ...(initialSolution ? { solution_slug: initialSolution } : {}),
    }));
  }, [initialCategory, initialSolution]);

  const [contactInfo, setContactInfo] = useState({
    email: 'orders@axxanoidstudios.com',
    phone: '(253) 326-9878',
    location: 'Spanaway, WA',
    availability_note: 'Mon–Fri // Remote (PST)',
  });

  useEffect(() => {
    axios
      .get('/api/site-config')
      .then((res) => {
        if (res.data?.footer_config) {
          setContactInfo((prev) => ({ ...prev, ...res.data.footer_config }));
        }
      })
      .catch(() => {});
  }, []);

  const activeCategory = CATEGORIES.find((c) => c.id === formData.service_category) || CATEGORIES[2];
  const activeTimeline = TIMELINES.find((t) => t.id === formData.timeline) || TIMELINES[1];
  const estimatedQuote = Math.round(activeCategory.baseEstimate * activeTimeline.multiplier);

  const toggleItem = (field, item) => {
    setFormData((prev) => ({
      ...prev,
      [field]: prev[field].includes(item)
        ? prev[field].filter((s) => s !== item)
        : [...prev[field], item],
    }));
  };

  const handleNext = () => {
    setErrors({});
    if (step === 1 && formData.project_types.length === 0) {
      setErrors({ project_types: 'Select at least one project type.' });
      return;
    }
    if (step === 2 && !formData.requirements.trim()) {
      setErrors({ requirements: 'Please describe your project goals or technical blockers.' });
      return;
    }
    setStep((s) => Math.min(3, s + 1));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = {};
    if (!formData.name.trim()) validationErrors.name = 'Name is required';
    if (!formData.email.trim()) {
      validationErrors.email = 'Email is required';
    } else if (!/^[\w.-]+@[\w.-]+\.[a-zA-Z]{2,}$/.test(formData.email)) {
      validationErrors.email = 'Invalid email format';
    }

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    try {
      await axios.post('/api/leads', {
        name: formData.name,
        email: formData.email,
        company: formData.company,
        service_category: formData.service_category,
        quote_estimate: estimatedQuote,
        requirements: formData.requirements,
        spec_answers: {
          project_types: formData.project_types,
          solution_slug: formData.solution_slug,
          timeline: activeTimeline.label,
          system_state: formData.system_state,
          budget_range: formData.budget_range,
          stack: formData.stack,
          role: formData.role || 'Not specified',
        },
      });
      trackEvent('lead_submit', { service_category: formData.service_category });
      setSubmitted(true);
      setTimeout(() => navigate('/'), 3500);
    } catch {
      setErrors({ submit: 'Submission failed. Please verify your inputs and try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="max-w-2xl p-8 rounded-lg border border-emerald-500/30 bg-emerald-500/10 space-y-3">
        <div className="flex items-center gap-2 text-emerald-400 font-mono text-sm font-bold">
          <CheckCircle2 className="w-5 h-5" />
          <span>SPECIFICATION_RECEIVED // QUEUED</span>
        </div>
        <p className="text-slate-200 text-sm">
          Proposal received. An engineer will review your specifications within 24 hours.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-3xl">
      <SeoHead
        title="Engineering Intake & Spec Wizard"
        description="Scope your SaaS platform, AI agent, e-commerce fulfillment, Electron/Chrome app, or full-stack build with Axxanoid Studios."
      />

      <div className="border-b border-slate-800 pb-5 space-y-3">
        <div className="flex items-center justify-between text-xs font-mono text-sky-400">
          <span>SPEC_WIZARD // STEP {step} OF 3</span>
          <span>BASE_ESTIMATE: ~${estimatedQuote.toLocaleString()}</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-white">Engineering Intake</h1>
        {formData.solution_slug && (
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-sky-500/10 border border-sky-500/30 text-xs font-mono text-sky-400">
            <span>Pre-scoped Solution: {formData.solution_slug}</span>
          </div>
        )}
        <div className="grid grid-cols-3 gap-2 pt-1">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className={`h-1.5 rounded ${n <= step ? 'bg-sky-500' : 'bg-slate-800'}`}
            />
          ))}
        </div>
      </div>

      <div className="p-4 rounded-lg border border-slate-800 bg-slate-900/40 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-mono text-slate-300">
        {contactInfo.email && (
          <a href={`mailto:${contactInfo.email}`} className="text-sky-400 hover:underline">
            {contactInfo.email}
          </a>
        )}
        {contactInfo.phone && <span>{contactInfo.phone}</span>}
        {contactInfo.location && <span className="text-slate-400">{contactInfo.location}</span>}
        {contactInfo.availability_note && (
          <span className="text-emerald-400">{contactInfo.availability_note}</span>
        )}
      </div>

      {errors.submit && (
        <div className="p-3 rounded bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-mono">
          {errors.submit}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {step === 1 && (
          <div className="space-y-6">
            <div className="space-y-3">
              <label className="block text-xs font-mono uppercase text-slate-300">
                1. Engagement Model
              </label>
              <div className="grid sm:grid-cols-3 gap-3">
                {CATEGORIES.map((cat) => {
                  const Icon = cat.icon;
                  const active = formData.service_category === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setFormData({ ...formData, service_category: cat.id })}
                      className={`p-4 rounded-lg border text-left transition cursor-pointer flex flex-col gap-2 ${
                        active
                          ? 'border-sky-500 bg-sky-500/10'
                          : 'border-slate-800 bg-slate-900/50 hover:border-slate-700'
                      }`}
                    >
                      <Icon className="w-5 h-5 text-sky-400" />
                      <div className="font-semibold text-white text-sm">{cat.label}</div>
                      <div className="text-xs text-slate-400">{cat.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3">
              <label className="block text-xs font-mono uppercase text-slate-300">
                2. Project Type(s) *
              </label>
              <div className="grid sm:grid-cols-2 gap-3">
                {PROJECT_TYPES.map((pt) => {
                  const selected = formData.project_types.includes(pt.id);
                  return (
                    <button
                      key={pt.id}
                      type="button"
                      onClick={() => toggleItem('project_types', pt.id)}
                      className={`p-3.5 rounded-lg border text-left transition cursor-pointer ${
                        selected
                          ? 'border-emerald-500/60 bg-emerald-500/10'
                          : 'border-slate-800 bg-slate-900/50 hover:border-slate-700'
                      }`}
                    >
                      <div className="font-semibold text-sm text-white">{pt.id}</div>
                      <div className="text-xs text-slate-400 mt-1 leading-relaxed">{pt.desc}</div>
                    </button>
                  );
                })}
              </div>
              {errors.project_types && (
                <p className="text-red-400 text-xs font-mono">{errors.project_types}</p>
              )}
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-mono uppercase text-slate-300">
                3. Target Timeline
              </label>
              <div className="grid sm:grid-cols-3 gap-2">
                {TIMELINES.map((tl) => (
                  <button
                    key={tl.id}
                    type="button"
                    onClick={() => setFormData({ ...formData, timeline: tl.id })}
                    className={`px-3 py-2.5 rounded border text-xs font-mono transition cursor-pointer ${
                      formData.timeline === tl.id
                        ? 'border-sky-500 bg-sky-500/10 text-sky-400'
                        : 'border-slate-800 bg-slate-900/50 text-slate-300'
                    }`}
                  >
                    {tl.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-sky-500 hover:bg-sky-400 text-slate-950 font-mono text-xs font-bold cursor-pointer"
              >
                <span>Next: Technical Scope</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-xs font-mono uppercase text-slate-300">
                  Current System State
                </label>
                <select
                  value={formData.system_state}
                  onChange={(e) => setFormData({ ...formData, system_state: e.target.value })}
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white font-mono"
                >
                  {SYSTEM_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-mono uppercase text-slate-300">
                  Budget Range
                </label>
                <select
                  value={formData.budget_range}
                  onChange={(e) => setFormData({ ...formData, budget_range: e.target.value })}
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white font-mono"
                >
                  <option value="Under $1,500">Under $1,500</option>
                  <option value="$1,500 - $5,000">$1,500 - $5,000</option>
                  <option value="$2,500 - $10,000">$2,500 - $10,000</option>
                  <option value="$10,000 - $25,000">$10,000 - $25,000</option>
                  <option value="$25,000+">$25,000+</option>
                </select>
              </div>
            </div>

            <div className="space-y-4">
              <label className="block text-xs font-mono uppercase text-slate-300">
                Target Stack & Integrations (Optional)
              </label>
              {STACK_GROUPS.map((grp) => (
                <div key={grp.group} className="space-y-2">
                  <div className="text-[11px] font-mono text-slate-400">{grp.group}</div>
                  <div className="flex flex-wrap gap-2">
                    {grp.items.map((item) => {
                      const selected = formData.stack.includes(item);
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => toggleItem('stack', item)}
                          className={`px-3 py-1.5 rounded border text-xs font-mono transition cursor-pointer ${
                            selected
                              ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-400'
                              : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-white'
                          }`}
                        >
                          {item}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-mono uppercase text-slate-300">
                Technical Specifications & Goals *
              </label>
              <textarea
                rows={5}
                placeholder="Describe what needs to be built, migrated, integrated, or audited..."
                value={formData.requirements}
                onChange={(e) => setFormData({ ...formData, requirements: e.target.value })}
                className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white"
              />
              {errors.requirements && (
                <p className="text-red-400 text-xs font-mono">{errors.requirements}</p>
              )}
            </div>

            <div className="flex justify-between">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-slate-800 bg-slate-900 text-slate-300 font-mono text-xs cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-sky-500 hover:bg-sky-400 text-slate-950 font-mono text-xs font-bold cursor-pointer"
              >
                <span>Next: Contact Info</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <div className="p-4 rounded border border-slate-800 bg-slate-900/40 text-xs font-mono text-slate-300 space-y-1.5">
              <div>MODEL: <span className="text-sky-400">{activeCategory.label}</span></div>
              <div>PROJECT_TYPES: <span className="text-sky-400">{formData.project_types.join(', ')}</span></div>
              <div>SYSTEM_STATE: <span className="text-slate-200">{formData.system_state}</span></div>
              <div>TIMELINE: <span className="text-sky-400">{activeTimeline.label}</span></div>
              <div>BUDGET: <span className="text-emerald-400">{formData.budget_range}</span></div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1">Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white"
                />
                {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name}</p>}
              </div>
              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1">Work Email *</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white"
                />
                {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1">Company (Optional)</label>
                <input
                  type="text"
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1">Your Role (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. CTO, Founder, Product Lead"
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white"
                />
              </div>
            </div>

            <div className="flex justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-slate-800 bg-slate-900 text-slate-300 font-mono text-xs cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded bg-sky-500 hover:bg-sky-400 text-slate-950 font-mono text-xs font-bold cursor-pointer"
              >
                <span>{submitting ? 'Submitting...' : 'Submit Specification'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}