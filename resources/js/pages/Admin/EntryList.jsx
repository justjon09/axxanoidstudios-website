import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link, useParams } from 'react-router-dom';
import { Plus, Edit3, Trash2, FileText, ArrowLeft } from 'lucide-react';

const EntryList = () => {
  const { schemaSlug } = useParams();
  const [entries, setEntries] = useState([]);
  const [schema, setSchema] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!schemaSlug) return;
    setLoading(true);
    setError('');

    Promise.all([
      axios.get('/api/admin/schemas'),
      axios.get(`/api/admin/entries/${schemaSlug}`),
    ])
      .then(([schemasRes, entriesRes]) => {
        const foundSchema = (schemasRes.data || []).find((s) => s.slug === schemaSlug);
        setSchema(foundSchema || null);
        setEntries(Array.isArray(entriesRes.data) ? entriesRes.data : []);
      })
      .catch(() => {
        setError(`Failed to load entries for collection "${schemaSlug}".`);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [schemaSlug]);

  const handleDelete = async (entry) => {
    if (!window.confirm(`Move entry "${entry.title}" to trash?`)) return;
    try {
      await axios.delete(`/api/admin/entries/${entry.id}`);
      setEntries((prev) => prev.filter((e) => e.id !== entry.id));
    } catch (err) {
      setError('Failed to delete entry.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-slate-400 mb-1">
            <Link to="/admin/dynamic-content" className="hover:text-sky-400 flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" /> Collections
            </Link>
            <span>/</span>
            <span className="text-sky-400">Pull Name: {schemaSlug}</span>
          </div>
          <h1 className="text-2xl font-bold text-white font-mono flex items-center gap-2">
            <FileText className="w-5 h-5 text-sky-400" />
            <span>{schema ? schema.name : schemaSlug} // ENTRIES</span>
          </h1>
        </div>

        <Link
          to={`/admin/entries/${schemaSlug}/new`}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-sky-500 hover:bg-sky-400 text-slate-950 font-mono text-xs font-semibold transition"
        >
          <Plus className="w-4 h-4" />
          <span>New Entry</span>
        </Link>
      </div>

      {error && (
        <div className="p-4 rounded bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-mono">
          {error}
        </div>
      )}

      <div className="rounded border border-slate-800 bg-slate-900/50 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center font-mono text-xs text-slate-500">
            Loading entries...
          </div>
        ) : entries.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <p className="text-sm font-mono text-slate-400">
              No entries recorded in `{schemaSlug}` yet.
            </p>
            <Link
              to={`/admin/entries/${schemaSlug}/new`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-sky-500 text-slate-950 font-mono text-xs font-semibold"
            >
              <Plus className="w-4 h-4" />
              <span>Create First Entry</span>
            </Link>
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/60 font-mono text-xs text-slate-400 uppercase">
                <th className="py-3 px-4">Title</th>
                <th className="py-3 px-4">Slug (`entrySlug`)</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Updated</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-sm">
              {entries.map((entry) => (
                <tr key={entry.id} className="hover:bg-slate-800/30 transition">
                  <td className="py-3 px-4 font-medium text-white">{entry.title}</td>
                  <td className="py-3 px-4 font-mono text-xs text-sky-400">{entry.slug}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-mono ${
                        entry.is_published
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                          : 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                      }`}
                    >
                      {entry.is_published ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-400">
                    {entry.updated_at ? new Date(entry.updated_at).toLocaleString() : '—'}
                  </td>
                  <td className="py-3 px-4 text-right space-x-2">
                    <Link
                      to={`/admin/entries/${schemaSlug}/${entry.id}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-sky-500 hover:text-slate-950 text-slate-200 font-mono text-xs transition"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(entry)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-red-500/20 text-slate-400 hover:text-red-400 font-mono text-xs transition cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default EntryList;