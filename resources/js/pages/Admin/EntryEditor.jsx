import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Save, ArrowLeft, History, RotateCcw, AlertCircle } from 'lucide-react';
import DynamicFormBuilder from '../../components/Admin/DynamicFormBuilder';

const toSlugCase = (str) =>
  str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const EntryEditor = () => {
  const { schemaSlug, id } = useParams();
  const navigate = useNavigate();

  const [schema, setSchema] = useState(null);
  const [entry, setEntry] = useState({
    title: '',
    slug: '',
    is_published: true,
    data: { main_body: '' },
  });
  const [revisions, setRevisions] = useState([]);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(Boolean(id));
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');

    const loadData = async () => {
      try {
        if (id) {
          const entryRes = await axios.get(`/api/admin/entry/${id}`);
          const loaded = entryRes.data;
          setSchema(loaded.schema || null);
          setEntry({
            title: loaded.title || '',
            slug: loaded.slug || '',
            is_published: Boolean(loaded.is_published),
            data:
              loaded.data && typeof loaded.data === 'object'
                ? loaded.data
                : { main_body: '' },
          });
          setRevisions(Array.isArray(loaded.revisions) ? loaded.revisions : []);
          setSlugManuallyEdited(true);
        } else {
          const schemasRes = await axios.get('/api/admin/schemas');
          const foundSchema = (schemasRes.data || []).find((s) => s.slug === schemaSlug);
          setSchema(foundSchema || null);
        }
      } catch (err) {
        setError('Failed to load schema or entry payload.');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [schemaSlug, id]);

  const handleTitleChange = (e) => {
    const title = e.target.value;
    setEntry((prev) => ({
      ...prev,
      title,
      slug: slugManuallyEdited ? prev.slug : toSlugCase(title),
    }));
  };

  const handleDynamicFieldChange = (handle, value) => {
    setEntry((prev) => ({
      ...prev,
      data: {
        ...prev.data,
        [handle]: value,
      },
    }));
  };

  const handleRestoreRevision = (rev) => {
    if (!window.confirm(`Restore data snapshot from Version #${rev.version}?`)) return;
    setEntry((prev) => ({
      ...prev,
      data: rev.data && typeof rev.data === 'object' ? rev.data : {},
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (id) {
        await axios.put(`/api/admin/entries/${id}`, entry);
      } else {
        await axios.post(`/api/admin/entries/${schemaSlug}`, entry);
      }
      navigate(`/admin/entries/${schemaSlug}`);
    } catch (err) {
      const validationErrors = err.response?.data;
      const detail =
        typeof validationErrors === 'object'
          ? Object.values(validationErrors).flat().join(' ')
          : 'Failed to save entry. Verify required fields and unique slug.';
      setError(detail);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 font-mono text-xs text-slate-500">
        Loading entry editor...
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <Link
            to={`/admin/entries/${schemaSlug}`}
            className="inline-flex items-center gap-1 text-xs font-mono text-slate-400 hover:text-sky-400 mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to {schema?.name || schemaSlug}
          </Link>
          <h1 className="text-2xl font-bold text-white font-mono">
            {id ? `EDIT_ENTRY // #${id}` : `NEW_ENTRY // ${schema?.name || schemaSlug}`}
          </h1>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-4 rounded bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-mono">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Core Entry Metadata: Title, Slug, Publish State */}
        <div className="p-5 rounded border border-slate-800 bg-slate-900/50 space-y-4">
          <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-sky-400">
            Core Entry Identity
          </h2>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-mono text-slate-300">Entry Title *</label>
                <span className="text-xs font-mono text-sky-400">entry.title</span>
              </div>
              <input
                type="text"
                required
                placeholder="e.g., Lagging Logic Architecture"
                value={entry.title}
                onChange={handleTitleChange}
                className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white focus:border-sky-500 focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-mono text-slate-300">URL Slug *</label>
                <span className="text-xs font-mono text-sky-400">entry.slug</span>
              </div>
              <input
                type="text"
                required
                placeholder="e.g., lagging-logic-architecture"
                value={entry.slug}
                onChange={(e) => {
                  setSlugManuallyEdited(true);
                  setEntry((prev) => ({ ...prev, slug: toSlugCase(e.target.value) }));
                }}
                className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm font-mono text-sky-300 focus:border-sky-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-1">
            <label className="inline-flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={entry.is_published}
                onChange={(e) => setEntry((prev) => ({ ...prev, is_published: e.target.checked }))}
                className="w-4 h-4 rounded border-slate-700 bg-slate-950 text-sky-500"
              />
              <span className="text-xs font-mono text-slate-200">
                Publish immediately (`is_published = 1`)
              </span>
            </label>
          </div>
        </div>

        {/* Dynamic Blueprint Fields + Universal main_body */}
        {schema && (
          <DynamicFormBuilder
            schema={schema}
            formData={entry.data}
            onChange={handleDynamicFieldChange}
          />
        )}

        <div className="flex items-center justify-end gap-3 pt-2">
          <Link
            to={`/admin/entries/${schemaSlug}`}
            className="px-4 py-2.5 rounded border border-slate-700 bg-slate-900 text-slate-300 hover:text-white text-xs font-mono transition"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded bg-sky-500 hover:bg-sky-400 text-slate-950 font-mono text-xs font-semibold transition cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Persisting to MariaDB...' : 'Save Entry'}</span>
          </button>
        </div>
      </form>

      {/* Revision History Panel (when editing an existing entry) */}
      {id && revisions.length > 0 && (
        <div className="p-5 rounded border border-slate-800 bg-slate-900/40 space-y-3">
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
            <History className="w-4 h-4 text-sky-400" />
            <span>Revision Snapshots ({revisions.length})</span>
          </h3>
          <div className="divide-y divide-slate-800/80">
            {revisions.map((rev) => (
              <div key={rev.id} className="py-2.5 flex items-center justify-between text-xs font-mono">
                <div className="text-slate-300">
                  <span className="text-sky-400 font-semibold">v{rev.version}</span> — Saved{' '}
                  {rev.created_at ? new Date(rev.created_at).toLocaleString() : ''}
                </div>
                <button
                  type="button"
                  onClick={() => handleRestoreRevision(rev)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-sky-500 hover:text-slate-950 text-slate-300 transition cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Load Snapshot</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default EntryEditor;