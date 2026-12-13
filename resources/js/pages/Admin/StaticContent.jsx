import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
  LayoutTemplate,
  Save,
  CheckCircle2,
  Plus,
  Trash2,
} from 'lucide-react';

const TABS = [
  { id: 'home_config', label: 'Home Page' },
  { id: 'footer_config', label: 'Footer & Contact Info' },
  { id: 'about_page', label: 'About Page' },
  { id: 'privacy_page', label: 'Privacy Policy' },
  { id: 'terms_page', label: 'Terms of Service' },
];

const DEFAULTS = {
  home_config: {
    hero_badge: 'ROOT_INFRASTRUCTURE: PHP 8.3 + REACT 19 + MARIADB',
    hero_title: 'Senior Full-Stack Engineering & Scaled Integrations.',
    hero_subtitle:
      'Parent engineering umbrella and custom application showcase. We engineer high-reliability web tools, custom runtime APIs, and zero-bloat database infrastructure.',
    primary_cta: 'Initiate Proposal',
    secondary_cta: 'Explore Architecture',
    pillars: [
      {
        title: 'Full-Stack Core',
        desc: 'Laravel 11 routing engine paired directly with React 19 over pure MariaDB SQL. Zero flat-file overhead.',
      },
      {
        title: 'Direct DB Architecture',
        desc: 'Pure schema modeling and relationship indexing. Zero framework migrations.',
      },
      {
        title: 'Custom Tooling',
        desc: 'Containerized sandboxes, custom scrapers, and headless transactional engines.',
      },
    ],
    cta_title: 'Ready to scope an engineering build?',
    cta_subtitle:
      'Submit your technical parameters for advisory, sprint tasks, or full custom architecture.',
    cta_button: 'Get a Quote',
    show_buyer_paths: false,
    buyer_paths_heading: 'Choose Your Architecture Path',
    path_a_label: 'Path A // Privacy-Mandated SMBs',
    path_a_slug: '',
    path_b_label: 'Path B // Regulated E-Commerce & Ancillary Brands',
    path_b_slug: '',
  },
  footer_config: {
    tagline: 'AXXANOID STUDIOS LLC // ZERO-BLOAT ENGINEERING',
    email: 'orders@axxanoidstudios.com',
    phone: '(253) 326-9878',
    location: 'Spanaway, WA',
    availability_note: 'Mon–Fri // Remote (PST)',
    github_url: 'https://github.com/justjon09',
    linkedin_url: 'https://www.linkedin.com/in/jeremy-a-larson/',
  },
  about_page: {
    title: 'About Axxanoid Studios',
    subtitle: 'Senior full-stack engineering, AI automation, and zero-bloat web architecture.',
    seo_description:
      'Axxanoid Studios LLC — led by Jeremy A. Larson. 15+ years building enterprise SPAs, Laravel/React platforms, local AI agents, and omnichannel e-commerce.',
    founder_name: 'Jeremy A. Larson',
    founder_role: 'Principal Full-Stack Engineer & AI Architect',
    overview_html:
      '<p>Axxanoid Studios LLC is an independent software engineering and AI systems practice based in Spanaway, WA.</p>\n<p>Every system is built around self-sufficiency: clean database modeling, automated CI/CD pipelines, and maintainable interfaces.</p>',
    principles: [
      {
        title: 'Zero-Bloat Architecture',
        description:
          'Direct SQL modeling, lean APIs, and purposeful React interfaces without third-party CMS lock-in.',
      },
      {
        title: 'Built for Ownership',
        description:
          'Clear documentation, deterministic deployments, and tooling your team can operate independently.',
      },
      {
        title: 'End-to-End Execution',
        description:
          'From database schema and local LLM/RAG pipelines to Electron desktop apps and cloud infrastructure.',
      },
    ],
    experience: [
      {
        role: 'Senior Full-Stack Developer & AI Architect',
        company: 'Axxanoid Studios LLC',
        period: 'Jan 2025 – Present',
        summary:
          'Multi-brand e-commerce ecosystems, local MLX/Ollama RAG agents, Python automation daemons, and custom Laravel/React platforms.',
      },
      {
        role: 'Software Developer',
        company: 'Oracle OCI',
        period: 'Feb 2020 – Mar 2025',
        summary:
          'Modernized high-density cloud infrastructure interfaces into responsive TypeScript SPAs with rigorous TDD and performance optimization.',
      },
      {
        role: 'Sr. Software Engineer / Team Lead',
        company: 'Lurn, Inc.',
        period: 'Sep 2017 – Oct 2019',
        summary:
          'Led 0-to-1 legacy-to-SPA consolidation (Vue/Laravel), reducing server overhead by 30% and scaling Salesforce/REST integrations.',
      },
    ],
    cta_title: 'Need senior engineering on your next build?',
    cta_subtitle: 'Scope an advisory retainer, fixed-scope task, or full custom architecture.',
    cta_button: 'Start a Proposal',
    cta_url: '/contact',
  },
  privacy_page: {
    title: 'Privacy Policy',
    subtitle: 'How Axxanoid Studios LLC collects, uses, and protects your information.',
    seo_description: 'Privacy Policy for Axxanoid Studios LLC (axxanoidstudios.com).',
    effective_date: '2026-01-01',
    last_updated: '2026-12-08',
    contact_email: 'orders@axxanoidstudios.com',
    sections: [
      {
        heading: '1. Information We Collect',
        body: '<p>We collect only the contact and technical specification details you voluntarily submit via our Spec Wizard, task intake forms, or gated white paper downloads.</p>',
      },
      {
        heading: '2. How We Use Your Data',
        body: '<p>Submitted data is used solely to evaluate your project requirements, dispatch assigned engineering tasks, and communicate directly with you.</p>',
      },
    ],
  },
  terms_page: {
    title: 'Terms of Service',
    subtitle: 'Terms governing use of Axxanoid Studios websites, task requests, and digital products.',
    seo_description: 'Terms of Service for Axxanoid Studios LLC.',
    effective_date: '2026-01-01',
    last_updated: '2026-12-08',
    contact_email: 'orders@axxanoidstudios.com',
    sections: [
      {
        heading: '1. Acceptance of Terms',
        body: '<p>By accessing axxanoidstudios.com or submitting an engineering or task request, you agree to provide accurate contact and scope information and comply with these terms.</p>',
      },
      {
        heading: '2. Estimates & Statements of Work',
        body: '<p>Quotes generated by the Spec Wizard and listed task turnaround times are preliminary estimates until confirmed in writing. Custom software engagements are governed by their executed Statement of Work (SOW).</p>',
      },
      {
        heading: '3. Intellectual Property',
        body: '<p>All site content, white papers, and proprietary utilities remain the intellectual property of Axxanoid Studios LLC unless explicitly transferred under a client agreement.</p>',
      },
      {
        heading: '4. Limitation of Liability',
        body: '<p>To the maximum extent permitted by law, Axxanoid Studios LLC is not liable for indirect, incidental, or consequential damages arising from use of this website.</p>',
      },
      {
        heading: '5. Governing Law',
        body: '<p>These terms are governed by the laws of the State of Washington, United States, without regard to conflict-of-law principles.</p>',
      },
    ],
  },
};

export default function StaticContent() {
  const [activeTab, setActiveTab] = useState('home_config');
  const [data, setData] = useState(DEFAULTS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedKey, setSavedKey] = useState('');
  const [solutions, setSolutions] = useState([]);

  useEffect(() => {
    axios
      .get('/api/theme/solutions?published=1')
      .then((res) => {
        const raw = res.data?.data ?? res.data;
        setSolutions(Array.isArray(raw) ? raw : []);
      })
      .catch(() => setSolutions([]));
    Promise.all(TABS.map((t) => axios.get(`/api/admin/options/${t.id}`)))
      .then((responses) => {
        const next = { ...DEFAULTS };
        responses.forEach((res, idx) => {
          const key = TABS[idx].id;
          const raw = res.data?.option_value;
          if (raw) {
            try {
              const parsed = JSON.parse(raw);
              if (parsed && typeof parsed === 'object') {
                next[key] = { ...DEFAULTS[key], ...parsed };
              }
            } catch {}
          }
        });
        setData(next);
      })
      .finally(() => setLoading(false));
  }, []);

  const updateField = (key, field, value) => {
    setData((prev) => ({
      ...prev,
      [key]: { ...prev[key], [field]: value },
    }));
  };

  const updateArrayItem = (key, arrayField, idx, itemField, value) => {
    setData((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        [arrayField]: prev[key][arrayField].map((item, i) =>
          i === idx ? { ...item, [itemField]: value } : item
        ),
      },
    }));
  };

  const addArrayItem = (key, arrayField, template) => {
    setData((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        [arrayField]: [...(prev[key][arrayField] || []), template],
      },
    }));
  };

  const removeArrayItem = (key, arrayField, idx) => {
    setData((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        [arrayField]: prev[key][arrayField].filter((_, i) => i !== idx),
      },
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSavedKey('');
    try {
      await axios.put(`/api/admin/options/${activeTab}`, {
        option_value: JSON.stringify(data[activeTab]),
      });
      setSavedKey(activeTab);
      setTimeout(() => setSavedKey(''), 3000);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="py-12 font-mono text-xs text-slate-500">Loading static content...</div>;
  }

  const current = data[activeTab];

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="border-b border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white font-mono flex items-center gap-2">
            <LayoutTemplate className="w-5 h-5 text-sky-400" />
            <span>STATIC_CONTENT // PAGES &amp; GLOBAL CONFIG</span>
          </h1>
          <p className="text-xs text-slate-400 font-mono mt-1">
            Manage Home copy, Footer &amp; Contact info, About, Privacy Policy, and Terms (`cms_options`).
          </p>
        </div>
        {savedKey === activeTab && (
          <span className="inline-flex items-center gap-1.5 text-xs font-mono text-emerald-400">
            <CheckCircle2 className="w-4 h-4" /> Saved to `cms_options.{activeTab}`
          </span>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-3.5 py-2 rounded text-xs font-mono transition cursor-pointer ${
              activeTab === tab.id
                ? 'bg-sky-500 text-slate-950 font-bold'
                : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <form
        onSubmit={handleSave}
        className="p-6 rounded-lg border border-slate-800 bg-slate-900/50 space-y-5"
      >
        {activeTab === 'home_config' && (
          <>
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1">Hero Badge</label>
              <input
                type="text"
                value={current.hero_badge}
                onChange={(e) => updateField('home_config', 'hero_badge', e.target.value)}
                className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-xs font-mono text-sky-400"
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1">Hero Headline</label>
              <input
                type="text"
                value={current.hero_title}
                onChange={(e) => updateField('home_config', 'hero_title', e.target.value)}
                className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1">Hero Subtitle</label>
              <textarea
                rows={3}
                value={current.hero_subtitle}
                onChange={(e) => updateField('home_config', 'hero_subtitle', e.target.value)}
                className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-slate-200"
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Primary CTA</label>
                <input
                  type="text"
                  value={current.primary_cta}
                  onChange={(e) => updateField('home_config', 'primary_cta', e.target.value)}
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Secondary CTA</label>
                <input
                  type="text"
                  value={current.secondary_cta}
                  onChange={(e) => updateField('home_config', 'secondary_cta', e.target.value)}
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white"
                />
              </div>
            </div>
            <div className="grid md:grid-cols-3 gap-4">
              {current.pillars.map((p, idx) => (
                <div key={idx} className="p-3 rounded bg-slate-950 border border-slate-800 space-y-2">
                  <div className="text-[11px] font-mono text-sky-400">Pillar #{idx + 1}</div>
                  <input
                    type="text"
                    value={p.title}
                    onChange={(e) => updateArrayItem('home_config', 'pillars', idx, 'title', e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded bg-slate-900 border border-slate-800 text-xs text-white"
                  />
                  <textarea
                    rows={3}
                    value={p.desc}
                    onChange={(e) => updateArrayItem('home_config', 'pillars', idx, 'desc', e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded bg-slate-900 border border-slate-800 text-xs text-slate-300"
                  />
                </div>
              ))}
            </div>
            <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-mono text-sky-400 uppercase">
                    Two Buyer Paths (Below Hero)
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Select two published `solutions` entries to feature directly under the hero.
                  </p>
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-mono text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(current.show_buyer_paths)}
                    onChange={(e) => updateField('home_config', 'show_buyer_paths', e.target.checked)}
                    className="rounded border-slate-700 bg-slate-900 text-sky-500"
                  />
                  <span>Show Buyer Paths Section</span>
                </label>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">
                  Section Heading
                </label>
                <input
                  type="text"
                  value={current.buyer_paths_heading || ''}
                  onChange={(e) => updateField('home_config', 'buyer_paths_heading', e.target.value)}
                  className="w-full px-3 py-2 rounded bg-slate-900 border border-slate-800 text-sm text-white"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="p-3 rounded bg-slate-900/60 border border-slate-800 space-y-2">
                  <label className="block text-[11px] font-mono text-sky-400">Path A Label</label>
                  <input
                    type="text"
                    value={current.path_a_label || ''}
                    onChange={(e) => updateField('home_config', 'path_a_label', e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded bg-slate-950 border border-slate-800 text-xs text-white"
                  />
                  <label className="block text-[11px] font-mono text-slate-400 pt-1">
                    Path A Solution
                  </label>
                  <select
                    value={current.path_a_slug || ''}
                    onChange={(e) => updateField('home_config', 'path_a_slug', e.target.value)}
                    className="w-full px-2.5 py-2 rounded bg-slate-950 border border-slate-800 text-xs text-white"
                  >
                    <option value="">-- Select Solution --</option>
                    {solutions.map((sol) => (
                      <option key={sol.id} value={sol.slug}>
                        {sol.meta?.title || sol.slug} ({sol.slug})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="p-3 rounded bg-slate-900/60 border border-slate-800 space-y-2">
                  <label className="block text-[11px] font-mono text-emerald-400">Path B Label</label>
                  <input
                    type="text"
                    value={current.path_b_label || ''}
                    onChange={(e) => updateField('home_config', 'path_b_label', e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded bg-slate-950 border border-slate-800 text-xs text-white"
                  />
                  <label className="block text-[11px] font-mono text-slate-400 pt-1">
                    Path B Solution
                  </label>
                  <select
                    value={current.path_b_slug || ''}
                    onChange={(e) => updateField('home_config', 'path_b_slug', e.target.value)}
                    className="w-full px-2.5 py-2 rounded bg-slate-950 border border-slate-800 text-xs text-white"
                  >
                    <option value="">-- Select Solution --</option>
                    {solutions.map((sol) => (
                      <option key={sol.id} value={sol.slug}>
                        {sol.meta?.title || sol.slug} ({sol.slug})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Bottom CTA Title</label>
                <input
                  type="text"
                  value={current.cta_title}
                  onChange={(e) => updateField('home_config', 'cta_title', e.target.value)}
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Bottom CTA Subtitle</label>
                <input
                  type="text"
                  value={current.cta_subtitle}
                  onChange={(e) => updateField('home_config', 'cta_subtitle', e.target.value)}
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Bottom CTA Button</label>
                <input
                  type="text"
                  value={current.cta_button}
                  onChange={(e) => updateField('home_config', 'cta_button', e.target.value)}
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white"
                />
              </div>
            </div>
          </>
        )}

        {activeTab === 'footer_config' && (
          <>
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1">Footer Tagline</label>
              <input
                type="text"
                value={current.tagline}
                onChange={(e) => updateField('footer_config', 'tagline', e.target.value)}
                className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-xs font-mono text-white"
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Contact Email</label>
                <input
                  type="email"
                  value={current.email}
                  onChange={(e) => updateField('footer_config', 'email', e.target.value)}
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Phone</label>
                <input
                  type="text"
                  value={current.phone}
                  onChange={(e) => updateField('footer_config', 'phone', e.target.value)}
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Location</label>
                <input
                  type="text"
                  value={current.location}
                  onChange={(e) => updateField('footer_config', 'location', e.target.value)}
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Availability Note</label>
                <input
                  type="text"
                  value={current.availability_note || ''}
                  onChange={(e) => updateField('footer_config', 'availability_note', e.target.value)}
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">GitHub URL</label>
                <input
                  type="url"
                  value={current.github_url || ''}
                  onChange={(e) => updateField('footer_config', 'github_url', e.target.value)}
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">LinkedIn URL</label>
                <input
                  type="url"
                  value={current.linkedin_url || ''}
                  onChange={(e) => updateField('footer_config', 'linkedin_url', e.target.value)}
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white"
                />
              </div>
            </div>
          </>
        )}

        {activeTab === 'about_page' && (
          <>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Page Title</label>
                <input
                  type="text"
                  value={current.title}
                  onChange={(e) => updateField('about_page', 'title', e.target.value)}
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">SEO Description</label>
                <input
                  type="text"
                  value={current.seo_description}
                  onChange={(e) => updateField('about_page', 'seo_description', e.target.value)}
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Founder Name</label>
                <input
                  type="text"
                  value={current.founder_name}
                  onChange={(e) => updateField('about_page', 'founder_name', e.target.value)}
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Founder Role</label>
                <input
                  type="text"
                  value={current.founder_role}
                  onChange={(e) => updateField('about_page', 'founder_role', e.target.value)}
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1">Subtitle</label>
              <input
                type="text"
                value={current.subtitle}
                onChange={(e) => updateField('about_page', 'subtitle', e.target.value)}
                className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1">Overview HTML</label>
              <textarea
                rows={4}
                value={current.overview_html}
                onChange={(e) => updateField('about_page', 'overview_html', e.target.value)}
                className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-xs font-mono text-slate-200"
              />
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono uppercase text-sky-400">Engineering Principles</span>
                <button
                  type="button"
                  onClick={() => addArrayItem('about_page', 'principles', { title: '', description: '' })}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 text-xs font-mono text-slate-200 hover:bg-slate-700 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Principle
                </button>
              </div>
              {(current.principles || []).map((p, idx) => (
                <div key={idx} className="p-3 rounded bg-slate-950 border border-slate-800 space-y-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Title"
                      value={p.title}
                      onChange={(e) => updateArrayItem('about_page', 'principles', idx, 'title', e.target.value)}
                      className="flex-1 px-2.5 py-1.5 rounded bg-slate-900 border border-slate-800 text-xs text-white"
                    />
                    <button
                      type="button"
                      onClick={() => removeArrayItem('about_page', 'principles', idx)}
                      className="p-1.5 text-red-400 hover:bg-red-500/10 rounded cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Description"
                    value={p.description}
                    onChange={(e) =>
                      updateArrayItem('about_page', 'principles', idx, 'description', e.target.value)
                    }
                    className="w-full px-2.5 py-1.5 rounded bg-slate-900 border border-slate-800 text-xs text-slate-300"
                  />
                </div>
              ))}
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono uppercase text-sky-400">Experience Highlights</span>
                <button
                  type="button"
                  onClick={() =>
                    addArrayItem('about_page', 'experience', {
                      role: '',
                      company: '',
                      period: '',
                      summary: '',
                    })
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 text-xs font-mono text-slate-200 hover:bg-slate-700 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Role
                </button>
              </div>
              {(current.experience || []).map((exp, idx) => (
                <div key={idx} className="p-3 rounded bg-slate-950 border border-slate-800 space-y-2">
                  <div className="grid sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      placeholder="Role"
                      value={exp.role}
                      onChange={(e) => updateArrayItem('about_page', 'experience', idx, 'role', e.target.value)}
                      className="px-2.5 py-1.5 rounded bg-slate-900 border border-slate-800 text-xs text-white"
                    />
                    <input
                      type="text"
                      placeholder="Company"
                      value={exp.company}
                      onChange={(e) => updateArrayItem('about_page', 'experience', idx, 'company', e.target.value)}
                      className="px-2.5 py-1.5 rounded bg-slate-900 border border-slate-800 text-xs text-white"
                    />
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Period"
                        value={exp.period}
                        onChange={(e) => updateArrayItem('about_page', 'experience', idx, 'period', e.target.value)}
                        className="flex-1 px-2.5 py-1.5 rounded bg-slate-900 border border-slate-800 text-xs text-white"
                      />
                      <button
                        type="button"
                        onClick={() => removeArrayItem('about_page', 'experience', idx)}
                        className="p-1.5 text-red-400 hover:bg-red-500/10 rounded cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Summary"
                    value={exp.summary}
                    onChange={(e) => updateArrayItem('about_page', 'experience', idx, 'summary', e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded bg-slate-900 border border-slate-800 text-xs text-slate-300"
                  />
                </div>
              ))}
            </div>
          </>
        )}

        {(activeTab === 'privacy_page' || activeTab === 'terms_page') && (
          <>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Page Title</label>
                <input
                  type="text"
                  value={current.title}
                  onChange={(e) => updateField(activeTab, 'title', e.target.value)}
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">SEO Description</label>
                <input
                  type="text"
                  value={current.seo_description}
                  onChange={(e) => updateField(activeTab, 'seo_description', e.target.value)}
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Effective Date</label>
                <input
                  type="text"
                  value={current.effective_date}
                  onChange={(e) => updateField(activeTab, 'effective_date', e.target.value)}
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm font-mono text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Last Updated</label>
                <input
                  type="text"
                  value={current.last_updated}
                  onChange={(e) => updateField(activeTab, 'last_updated', e.target.value)}
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm font-mono text-white"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Subtitle</label>
                <input
                  type="text"
                  value={current.subtitle}
                  onChange={(e) => updateField(activeTab, 'subtitle', e.target.value)}
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Contact Email</label>
                <input
                  type="email"
                  value={current.contact_email}
                  onChange={(e) => updateField(activeTab, 'contact_email', e.target.value)}
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white"
                />
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono uppercase text-sky-400">Policy Sections</span>
                <button
                  type="button"
                  onClick={() => addArrayItem(activeTab, 'sections', { heading: '', body: '' })}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 text-xs font-mono text-slate-200 hover:bg-slate-700 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Section
                </button>
              </div>
              {(current.sections || []).map((sec, idx) => (
                <div key={idx} className="p-3 rounded bg-slate-950 border border-slate-800 space-y-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Section Heading"
                      value={sec.heading}
                      onChange={(e) => updateArrayItem(activeTab, 'sections', idx, 'heading', e.target.value)}
                      className="flex-1 px-2.5 py-1.5 rounded bg-slate-900 border border-slate-800 text-xs text-white"
                    />
                    <button
                      type="button"
                      onClick={() => removeArrayItem(activeTab, 'sections', idx)}
                      className="p-1.5 text-red-400 hover:bg-red-500/10 rounded cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <textarea
                    rows={4}
                    placeholder="Section Body (HTML or plain text)"
                    value={sec.body}
                    onChange={(e) => updateArrayItem(activeTab, 'sections', idx, 'body', e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded bg-slate-900 border border-slate-800 text-xs font-mono text-slate-300"
                  />
                </div>
              ))}
            </div>
          </>
        )}

        <div className="flex justify-end pt-2 border-t border-slate-800">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-slate-950 font-mono text-xs font-bold cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : `Save ${TABS.find((t) => t.id === activeTab)?.label}`}</span>
          </button>
        </div>
      </form>
    </div>
  );
}