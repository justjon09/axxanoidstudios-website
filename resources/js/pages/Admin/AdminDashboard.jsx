import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { Shield, Layers, FileText, Users, Image as ImageIcon, Save, StickyNote, CheckCircle2 } from 'lucide-react';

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

  useEffect(() => {
    Promise.all([
      axios.get('/api/admin/dashboard/stats'),
      axios.get('/api/admin/options/operational_notepad'),
    ])
      .then(([statsRes, noteRes]) => {
        if (statsRes.data) setStats(statsRes.data);
        if (noteRes.data) {
          setNotepad(noteRes.data.option_value || '');
          setLastSavedAt(noteRes.data.updated_at || null);
        }
      })
      .catch((err) => {
        console.error('Failed to load dashboard data:', err);
      });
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
    } catch (err) {
      console.error('Failed to save notepad:', err);
    } finally {
      setSaving(false);
    }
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

      {/* Integration Info Panel / Operational Notepad */}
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
          rows={8}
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
    </div>
  );
}