import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ArrowRightLeft, Plus, Trash2, ExternalLink } from 'lucide-react';

export default function RedirectManager() {
  const [redirects, setRedirects] = useState([]);
  const [form, setForm] = useState({ from_path: '', to_path: '', status_code: 301 });
  const [error, setError] = useState('');

  useEffect(() => {
    axios.get('/api/admin/redirects').then((res) => {
      setRedirects(Array.isArray(res.data) ? res.data : []);
    });
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await axios.post('/api/admin/redirects', form);
      setRedirects((prev) => [res.data, ...prev]);
      setForm({ from_path: '', to_path: '', status_code: 301 });
    } catch (err) {
      setError('Failed to create redirect. Ensure from_path is unique.');
    }
  };

  const handleDelete = async (id) => {
    await axios.delete(`/api/admin/redirects/${id}`);
    setRedirects((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-white font-mono flex items-center gap-2">
            <ArrowRightLeft className="w-5 h-5 text-sky-400" />
            <span>SEO_REDIRECTS // 301 ROUTE TABLE</span>
          </h1>
          <p className="text-xs text-slate-400 font-mono mt-1">
            Auto-populated on entry slug changes or managed manually in `cms_redirects`.
          </p>
        </div>
        <a
          href="/sitemap.xml"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-slate-700 bg-slate-900 text-xs font-mono text-sky-400 hover:border-sky-500"
        >
          <span>View sitemap.xml</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {error && (
        <div className="p-3 rounded bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-mono">
          {error}
        </div>
      )}

      <form
        onSubmit={handleCreate}
        className="p-5 rounded border border-slate-800 bg-slate-900/50 grid sm:grid-cols-4 gap-3 items-end"
      >
        <div>
          <label className="block text-xs font-mono text-slate-300 mb-1">From Path *</label>
          <input
            type="text"
            required
            placeholder="/work/old-slug"
            value={form.from_path}
            onChange={(e) => setForm({ ...form, from_path: e.target.value })}
            className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm font-mono text-white focus:border-sky-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-mono text-slate-300 mb-1">To Path *</label>
          <input
            type="text"
            required
            placeholder="/work/new-slug"
            value={form.to_path}
            onChange={(e) => setForm({ ...form, to_path: e.target.value })}
            className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm font-mono text-sky-300 focus:border-sky-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-mono text-slate-300 mb-1">HTTP Status</label>
          <select
            value={form.status_code}
            onChange={(e) => setForm({ ...form, status_code: Number(e.target.value) })}
            className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm font-mono text-white focus:border-sky-500 focus:outline-none"
          >
            <option value={301}>301 Permanent</option>
            <option value={302}>302 Temporary</option>
          </select>
        </div>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded bg-sky-500 hover:bg-sky-400 text-slate-950 font-mono text-xs font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Redirect</span>
        </button>
      </form>

      <div className="rounded border border-slate-800 bg-slate-900/50 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-950/60 font-mono text-xs text-slate-400 uppercase">
              <th className="py-3 px-4">From</th>
              <th className="py-3 px-4">To</th>
              <th className="py-3 px-4">Code</th>
              <th className="py-3 px-4">Hits</th>
              <th className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80 text-sm font-mono">
            {redirects.map((r) => (
              <tr key={r.id}>
                <td className="py-3 px-4 text-slate-300">{r.from_path}</td>
                <td className="py-3 px-4 text-sky-400">{r.to_path}</td>
                <td className="py-3 px-4 text-emerald-400">{r.status_code}</td>
                <td className="py-3 px-4 text-slate-400">{r.hits}</td>
                <td className="py-3 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => handleDelete(r.id)}
                    className="p-1.5 rounded bg-slate-800 hover:bg-red-500/20 text-slate-400 hover:text-red-400 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}