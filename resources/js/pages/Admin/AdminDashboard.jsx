import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import {
  Shield,
  Layers,
  FileText,
  Users,
  Image as ImageIcon,
  Save,
  StickyNote,
  CheckCircle2,
  LayoutTemplate,
} from 'lucide-react';

const DEFAULT_HOME_CONFIG = {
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
};

const DEFAULT_FOOTER_CONFIG = {
  tagline: 'AXXANOID STUDIOS LLC // ZERO-BLOAT ENGINEERING',
};

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    schemas_count: 0,
    entries_total: 0,
    entries_published: 0,
    media_count: 0,
    leads_total: 0,
    leads_new: 0,
  });
  const [notepad, setNotepad] = useState('');
  const [lastSavedAt, setLastSavedAt] = useState(null);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const [homeConfig, setHomeConfig] = useState(DEFAULT_HOME_CONFIG);
  const [footerConfig, setFooterConfig] = useState(DEFAULT_FOOTER_CONFIG);
  const [savingSite, setSavingSite] = useState(false);
  const [siteSaved, setSiteSaved] = useState(false);

  useEffect(() => {
    Promise.all([
      axios.get('/api/admin/dashboard/stats'),
      axios.get('/api/admin/options/operational_notepad'),
      axios.get('/api/admin/options/home_config'),
      axios.get('/api/admin/options/footer_config'),
    ])
      .then(([statsRes, noteRes, homeRes, footerRes]) => {
        if (statsRes.data) setStats(statsRes.data);
        if (noteRes.data) {
          setNotepad(noteRes.data.option_value || '');
          setLastSavedAt(noteRes.data.updated_at || null);
        }
        if (homeRes.data?.option_value) {
          try {
            const parsed = JSON.parse(homeRes.data.option_value);
            if (parsed && typeof parsed === 'object') {
              setHomeConfig((prev) => ({
                ...prev,
                ...parsed,
                pillars:
                  Array.isArray(parsed.pillars) && parsed.pillars.length === 3
                    ? parsed.pillars
                    : prev.pillars,
              }));
            }
          } catch {}
        }
        if (footerRes.data?.option_value) {
          try {
            const parsed = JSON.parse(footerRes.data.option_value);
            if (parsed && typeof parsed === 'object') {
              setFooterConfig((prev) => ({ ...prev, ...parsed }));
            }
          } catch {}
        }
      })
      .catch((err) => console.error('Failed to load dashboard data:', err));
  }, []);

  const handleSaveNotepad = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(false);
    try {
      const response = await axios.put('/api/admin/options/operational_notepad', {
        option_value: notepad,
      });
      setLastSavedAt(response.data.updated_at);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3000);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSiteConfig = async (e) => {
    e.preventDefault();
    setSavingSite(true);
    setSiteSaved(false);
    try {
      await Promise.all([
        axios.put('/api/admin/options/home_config', {
          option_value: JSON.stringify(homeConfig),
        }),
        axios.put('/api/admin/options/footer_config', {
          option_value: JSON.stringify(footerConfig),
        }),
      ]);
      setSiteSaved(true);
      setTimeout(() => setSiteSaved(false), 3000);
    } finally {
      setSavingSite(false);
    }
  };

  const updatePillar = (idx, key, val) => {
    setHomeConfig((prev) => ({
      ...prev,
      pillars: prev.pillars.map((p, i) => (i === idx ? { ...p, [key]: val } : p)),
    }));
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-white font-mono flex items-center gap-2">
            <Shield className="w-5 h-5 text-sky-400" />
            <span>AXXANOID_CORE // ADMIN CONTROL</span>
          </h1>
          <p className="text-xs text-slate-400 font-mono mt-1">
            MariaDB Connection: axxanoid_local
          </p>
        </div>
      </div>

      {/* Live Metrics Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <Link
          to="/admin/schemas"
          className="p-5 rounded border border-slate-800 bg-slate-900/50 hover:border-sky-500/40 transition space-y-2"
        >
          <div className="flex items-center justify-between">
            <Layers className="w-5 h-5 text-sky-400" />
            <span className="text-2xl font-bold font-mono text-white">{stats.schemas_count}</span>
          </div>
          <h3 className="font-semibold text-sm text-white">Dynamic Schemas</h3>
          <p className="text-xs text-slate-400">Active collections in `cms_schemas`.</p>
        </Link>

        <Link
          to="/admin/dynamic-content"
          className="p-5 rounded border border-slate-800 bg-slate-900/50 hover:border-sky-500/40 transition space-y-2"
        >
          <div className="flex items-center justify-between">
            <FileText className="w-5 h-5 text-sky-400" />
            <span className="text-2xl font-bold font-mono text-white">
              {stats.entries_published}
              <span className="text-xs text-slate-500 font-normal"> / {stats.entries_total}</span>
            </span>
          </div>
          <h3 className="font-semibold text-sm text-white">Published Entries</h3>
          <p className="text-xs text-slate-400">Live records vs. total in `cms_entries`.</p>
        </Link>

        <Link
          to="/admin/leads"
          className="p-5 rounded border border-slate-800 bg-slate-900/50 hover:border-sky-500/40 transition space-y-2"
        >
          <div className="flex items-center justify-between">
            <Users className="w-5 h-5 text-sky-400" />
            <span className="text-2xl font-bold font-mono text-white">
              {stats.leads_new}
              <span className="text-xs text-slate-500 font-normal"> / {stats.leads_total}</span>
            </span>
          </div>
          <h3 className="font-semibold text-sm text-white">New Inbound Leads</h3>
          <p className="text-xs text-slate-400">Unreviewed proposals in `leads`.</p>
        </Link>

        <div className="p-5 rounded border border-slate-800 bg-slate-900/50 space-y-2">
          <div className="flex items-center justify-between">
            <ImageIcon className="w-5 h-5 text-sky-400" />
            <span className="text-2xl font-bold font-mono text-white">{stats.media_count}</span>
          </div>
          <h3 className="font-semibold text-sm text-white">DAM Assets</h3>
          <p className="text-xs text-slate-400">Indexed files in `media`.</p>
        </div>
      </div>

      {/* Operational Notepad */}
      <form
        onSubmit={handleSaveNotepad}
        className="p-6 rounded border border-slate-800 bg-slate-900/50 space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div>
            <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-sky-400 flex items-center gap-2">
              <StickyNote className="w-4 h-4" />
              <span>Integration Info Panel // Operational Notepad</span>
            </h2>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              Persistent scratchpad stored in `cms_options` (`operational_notepad`).
            </p>
          </div>
          <div className="flex items-center gap-3">
            {savedNotice && (
              <span className="inline-flex items-center gap-1 text-xs font-mono text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" /> Saved
              </span>
            )}
            {lastSavedAt && (
              <span className="text-xs font-mono text-slate-500">
                Updated: {new Date(lastSavedAt).toLocaleString()}
              </span>
            )}
          </div>
        </div>

        <textarea
          rows={6}
          value={notepad}
          onChange={(e) => setNotepad(e.target.value)}
          placeholder="Leave deployment reminders, schema Pull Name notes, or integration to-dos here..."
          className="w-full px-4 py-3 rounded bg-slate-950 border border-slate-800 text-sm font-mono text-slate-200 focus:border-sky-500 focus:outline-none leading-relaxed"
        />

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2 rounded bg-sky-500 hover:bg-sky-400 text-slate-950 font-mono text-xs font-semibold transition cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Notepad'}</span>
          </button>
        </div>
      </form>

      {/* Home & Footer Copy Editor */}
      <form
        onSubmit={handleSaveSiteConfig}
        className="p-6 rounded border border-slate-800 bg-slate-900/50 space-y-5"
      >
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-sky-400 flex items-center gap-2">
              <LayoutTemplate className="w-4 h-4" />
              <span>Home & Footer Copy (`home_config` / `footer_config`)</span>
            </h2>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              Live-edits hero, 3 capability pillars, bottom CTA, and footer tagline.
            </p>
          </div>
          {siteSaved && (
            <span className="inline-flex items-center gap-1 text-xs font-mono text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" /> Published
            </span>
          )}
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-mono text-slate-400 mb-1">Hero Badge</label>
            <input
              type="text"
              value={homeConfig.hero_badge}
              onChange={(e) => setHomeConfig({ ...homeConfig, hero_badge: e.target.value })}
              className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-xs font-mono text-sky-400"
            />
          </div>
          <div>
            <label className="block text-xs font-mono text-slate-400 mb-1">Footer Tagline</label>
            <input
              type="text"
              value={footerConfig.tagline}
              onChange={(e) => setFooterConfig({ ...footerConfig, tagline: e.target.value })}
              className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-xs font-mono text-white"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-mono text-slate-400 mb-1">Hero Headline</label>
          <input
            type="text"
            value={homeConfig.hero_title}
            onChange={(e) => setHomeConfig({ ...homeConfig, hero_title: e.target.value })}
            className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white"
          />
        </div>

        <div>
          <label className="block text-xs font-mono text-slate-400 mb-1">Hero Subtitle</label>
          <textarea
            rows={2}
            value={homeConfig.hero_subtitle}
            onChange={(e) => setHomeConfig({ ...homeConfig, hero_subtitle: e.target.value })}
            className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-slate-200"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-mono text-slate-400 mb-1">Primary CTA Label</label>
            <input
              type="text"
              value={homeConfig.primary_cta}
              onChange={(e) => setHomeConfig({ ...homeConfig, primary_cta: e.target.value })}
              className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-mono text-slate-400 mb-1">Secondary CTA Label</label>
            <input
              type="text"
              value={homeConfig.secondary_cta}
              onChange={(e) => setHomeConfig({ ...homeConfig, secondary_cta: e.target.value })}
              className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white"
            />
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-4 pt-2">
          {homeConfig.pillars.map((pillar, idx) => (
            <div key={idx} className="p-3 rounded bg-slate-950 border border-slate-800 space-y-2">
              <div className="text-[11px] font-mono text-sky-400">Pillar #{idx + 1}</div>
              <input
                type="text"
                value={pillar.title}
                onChange={(e) => updatePillar(idx, 'title', e.target.value)}
                className="w-full px-2.5 py-1.5 rounded bg-slate-900 border border-slate-800 text-xs text-white"
              />
              <textarea
                rows={3}
                value={pillar.desc}
                onChange={(e) => updatePillar(idx, 'desc', e.target.value)}
                className="w-full px-2.5 py-1.5 rounded bg-slate-900 border border-slate-800 text-xs text-slate-300"
              />
            </div>
          ))}
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-mono text-slate-400 mb-1">Bottom CTA Title</label>
            <input
              type="text"
              value={homeConfig.cta_title}
              onChange={(e) => setHomeConfig({ ...homeConfig, cta_title: e.target.value })}
              className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-mono text-slate-400 mb-1">Bottom CTA Subtitle</label>
            <input
              type="text"
              value={homeConfig.cta_subtitle}
              onChange={(e) => setHomeConfig({ ...homeConfig, cta_subtitle: e.target.value })}
              className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-mono text-slate-400 mb-1">Bottom CTA Button</label>
            <input
              type="text"
              value={homeConfig.cta_button}
              onChange={(e) => setHomeConfig({ ...homeConfig, cta_button: e.target.value })}
              className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={savingSite}
            className="inline-flex items-center gap-2 px-5 py-2 rounded bg-sky-500 hover:bg-sky-400 text-slate-950 font-mono text-xs font-semibold transition cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{savingSite ? 'Saving...' : 'Save Site & Footer Copy'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}