import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import {
  ArrowLeft,
  Save,
  CheckCircle2,
  FileCode2,
  Mail,
  Send,
  MessageSquarePlus,
  Eye,
  MousePointerClick,
} from 'lucide-react';

const STATUS_OPTIONS = ['new', 'reviewed', 'dispatched', 'closed'];

const parseTranscript = (raw) => {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    return typeof parsed === 'object' && parsed !== null ? parsed : null;
  } catch {
    return null;
  }
};

export default function LeadDetail() {
  const { id } = useParams();
  const [lead, setLead] = useState(null);
  const [notes, setNotes] = useState([]);
  const [emails, setEmails] = useState([]);
  const [form, setForm] = useState({
    name: '',
    email: '',
    company: '',
    service_category: 'project',
    quote_estimate: '',
    status: 'new',
    requirements: '',
  });
  const [noteInput, setNoteInput] = useState('');
  const [emailForm, setEmailForm] = useState({ subject: '', body: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [addingNote, setAddingNote] = useState(false);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  useEffect(() => {
    setLoading(true);
    axios
      .get(`/api/admin/leads/${id}`)
      .then((res) => {
        const data = res.data;
        setLead(data);
        setNotes(Array.isArray(data.notes) ? data.notes : []);
        setEmails(Array.isArray(data.emails) ? data.emails : []);
        setForm({
          name: data.name || '',
          email: data.email || '',
          company: data.company || '',
          service_category: data.service_category || 'project',
          quote_estimate: data.quote_estimate ?? '',
          status: data.status || 'new',
          requirements: data.requirements || '',
        });
        setEmailForm((prev) => ({
          ...prev,
          subject: prev.subject || `Re: Your ${data.service_category || 'project'} inquiry — Axxanoid Studios`,
        }));
      })
      .catch(() => setFeedback({ type: 'error', text: 'Failed to load lead record.' }))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback({ type: '', text: '' });
    try {
      const payload = {
        ...form,
        quote_estimate: form.quote_estimate === '' ? null : Number(form.quote_estimate),
      };
      const res = await axios.put(`/api/admin/leads/${id}`, payload);
      setLead((prev) => ({ ...prev, ...res.data }));
      setFeedback({ type: 'success', text: 'Lead record updated.' });
    } catch {
      setFeedback({ type: 'error', text: 'Failed to update lead.' });
    } finally {
      setSaving(false);
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    setAddingNote(true);
    setFeedback({ type: '', text: '' });
    try {
      const res = await axios.post(`/api/admin/leads/${id}/notes`, { note: noteInput });
      setNotes((prev) => [res.data, ...prev]);
      setNoteInput('');
      setFeedback({ type: 'success', text: 'Timestamped note added.' });
    } catch {
      setFeedback({ type: 'error', text: 'Failed to save note.' });
    } finally {
      setAddingNote(false);
    }
  };

  const handleSendEmail = async (e) => {
    e.preventDefault();
    if (!emailForm.subject.trim() || !emailForm.body.trim()) return;
    setSendingEmail(true);
    setFeedback({ type: '', text: '' });
    try {
      const res = await axios.post(`/api/admin/leads/${id}/emails`, emailForm);
      setEmails((prev) => [res.data, ...prev]);
      setEmailForm((prev) => ({ ...prev, body: '' }));
      setFeedback({ type: 'success', text: `Tracked email sent to ${lead.email}.` });
    } catch {
      setFeedback({ type: 'error', text: 'Email delivery failed. Check mail logs/config.' });
    } finally {
      setSendingEmail(false);
    }
  };

  if (loading) {
    return <div className="py-12 font-mono text-xs text-slate-500">Loading lead record...</div>;
  }

  if (!lead) {
    return (
      <div className="space-y-4">
        <Link to="/admin/leads" className="inline-flex items-center gap-1.5 text-xs font-mono text-sky-400">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Leads
        </Link>
        <div className="p-6 rounded border border-red-500/30 bg-red-500/10 text-red-400 text-xs font-mono">
          {feedback.text || 'Lead not found.'}
        </div>
      </div>
    );
  }

  const meta = parseTranscript(lead.transcript);

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="space-y-1">
          <Link
            to="/admin/leads"
            className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-400 hover:text-sky-400"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Inbound Leads</span>
          </Link>
          <h1 className="text-2xl font-bold text-white font-mono">
            LEAD_#{lead.id} // {lead.name}
          </h1>
          <p className="text-xs font-mono text-slate-400">
            Submitted {lead.created_at ? new Date(lead.created_at).toLocaleString() : '—'}
          </p>
        </div>
      </div>

      {feedback.text && (
        <div
          className={`flex items-center gap-2 p-3 rounded border text-xs font-mono ${
            feedback.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
              : 'bg-red-500/10 border-red-500/30 text-red-400'
          }`}
        >
          {feedback.type === 'success' && <CheckCircle2 className="w-4 h-4" />}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Edit Form + Email Composer/Thread */}
        <div className="lg:col-span-2 space-y-6">
          <form
            onSubmit={handleSave}
            className="p-6 rounded-lg border border-slate-800 bg-slate-900/50 space-y-4"
          >
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Prospect Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Email *</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Company</label>
                <input
                  type="text"
                  value={form.company}
                  onChange={(e) => setForm({ ...form, company: e.target.value })}
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Category</label>
                <input
                  type="text"
                  value={form.service_category}
                  onChange={(e) => setForm({ ...form, service_category: e.target.value })}
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Quote Estimate ($)</label>
                <input
                  type="number"
                  step="0.01"
                  value={form.quote_estimate}
                  onChange={(e) => setForm({ ...form, quote_estimate: e.target.value })}
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-emerald-400 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1">Pipeline Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full sm:w-64 px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white font-mono"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1">
                Requirements / Scope Notes
              </label>
              <textarea
                rows={6}
                value={form.requirements}
                onChange={(e) => setForm({ ...form, requirements: e.target.value })}
                className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-slate-200"
              />
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-slate-950 font-mono text-xs font-bold cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Saving...' : 'Save Lead Changes'}</span>
              </button>
            </div>
          </form>

          {/* Email Composer & Thread */}
          <div className="p-6 rounded-lg border border-slate-800 bg-slate-900/50 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase text-sky-400">
                <Mail className="w-4 h-4" />
                <span>Direct Email & Tracking ({emails.length})</span>
              </div>
              <span className="text-[11px] font-mono text-slate-400">To: {lead.email}</span>
            </div>

            <form onSubmit={handleSendEmail} className="space-y-3">
              <input
                type="text"
                required
                placeholder="Subject *"
                value={emailForm.subject}
                onChange={(e) => setEmailForm({ ...emailForm, subject: e.target.value })}
                className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white"
              />
              <textarea
                rows={4}
                required
                placeholder="Write your email... Any https:// links are automatically click-tracked."
                value={emailForm.body}
                onChange={(e) => setEmailForm({ ...emailForm, body: e.target.value })}
                className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-slate-200"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={sendingEmail}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-mono text-xs font-bold cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{sendingEmail ? 'Sending...' : 'Send Tracked Email'}</span>
                </button>
              </div>
            </form>

            {emails.length > 0 && (
              <div className="space-y-3 pt-2 border-t border-slate-800">
                {emails.map((em) => (
                  <div
                    key={em.id}
                    className="p-4 rounded bg-slate-950 border border-slate-800 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="font-semibold text-sm text-white">{em.subject}</div>
                      <div className="flex items-center gap-2 text-[11px] font-mono">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border ${
                            em.opened_at
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                              : 'bg-slate-900 text-slate-500 border-slate-800'
                          }`}
                        >
                          <Eye className="w-3 h-3" />
                          {em.opened_at
                            ? `Opened ${new Date(em.opened_at).toLocaleString()}`
                            : 'Unopened'}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-slate-900 text-sky-400 border-slate-800">
                          <MousePointerClick className="w-3 h-3" />
                          {em.clicks_count || 0} clicks
                        </span>
                      </div>
                    </div>
                    <div className="text-xs text-slate-300 whitespace-pre-wrap">{em.body}</div>
                    <div className="text-[11px] font-mono text-slate-500">
                      {em.direction?.toUpperCase()} //{' '}
                      {em.sent_at
                        ? new Date(em.sent_at).toLocaleString()
                        : new Date(em.created_at).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Captured Spec Payload + Timestamped Notes */}
        <div className="space-y-6">
          <div className="p-5 rounded-lg border border-slate-800 bg-slate-900/50 space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase text-sky-400">
              <FileCode2 className="w-4 h-4" />
              <span>Captured Intake Payload</span>
            </div>

            {meta?.spec_answers ? (
              <div className="space-y-3 text-xs font-mono">
                {Object.entries(meta.spec_answers).map(([k, v]) => (
                  <div key={k} className="border-b border-slate-800/80 pb-2 last:border-0">
                    <div className="text-slate-400 uppercase">{k.replace(/_/g, ' ')}</div>
                    <div className="text-sky-300 mt-0.5">
                      {Array.isArray(v) ? (v.length ? v.join(', ') : 'None') : String(v || '—')}
                    </div>
                  </div>
                ))}
              </div>
            ) : meta?.task_slug || meta?.task_inputs ? (
              <div className="space-y-3 text-xs font-mono">
                {meta.task_title && <div className="text-white font-semibold">{meta.task_title}</div>}
                {meta.task_slug && <div className="text-slate-400">SLUG: {meta.task_slug}</div>}
                {meta.task_inputs &&
                  Object.entries(meta.task_inputs).map(([k, v]) => (
                    <div key={k} className="border-b border-slate-800/80 pb-2 last:border-0">
                      <div className="text-slate-400">{k}</div>
                      <div className="text-emerald-300 mt-0.5 whitespace-pre-wrap">{String(v || '—')}</div>
                    </div>
                  ))}
              </div>
            ) : (
              <div className="text-xs font-mono text-slate-500">
                No structured spec or task payload attached.
              </div>
            )}
          </div>

          <div className="p-5 rounded-lg border border-slate-800 bg-slate-900/50 space-y-4">
            <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase text-amber-400">
              <MessageSquarePlus className="w-4 h-4" />
              <span>Internal Notes ({notes.length})</span>
            </div>

            <form onSubmit={handleAddNote} className="space-y-2">
              <textarea
                rows={3}
                required
                placeholder="Add timestamped internal note..."
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-xs text-white"
              />
              <button
                type="submit"
                disabled={addingNote}
                className="w-full py-2 rounded bg-slate-800 hover:bg-sky-500 hover:text-slate-950 text-slate-200 font-mono text-xs font-semibold transition cursor-pointer"
              >
                {addingNote ? 'Adding...' : 'Add Note'}
              </button>
            </form>

            <div className="space-y-2.5 max-h-96 overflow-y-auto">
              {notes.length === 0 ? (
                <div className="text-xs font-mono text-slate-500">No notes recorded yet.</div>
              ) : (
                notes.map((n) => (
                  <div
                    key={n.id}
                    className="p-3 rounded bg-slate-950 border border-slate-800 space-y-1"
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                      <span className="text-sky-400">{n.author_name || 'Admin'}</span>
                      <span>{n.created_at ? new Date(n.created_at).toLocaleString() : ''}</span>
                    </div>
                    <div className="text-xs text-slate-200 whitespace-pre-wrap">{n.note}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}