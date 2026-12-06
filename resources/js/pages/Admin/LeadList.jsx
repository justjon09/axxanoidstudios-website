import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Users, ArrowRight } from 'lucide-react';

const STATUS_OPTIONS = ['all', 'new', 'reviewed', 'dispatched', 'closed'];

const STATUS_STYLES = {
  new: 'bg-sky-500/10 text-sky-400 border-sky-500/30',
  reviewed: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
  dispatched: 'bg-purple-500/10 text-purple-400 border-purple-500/30',
  closed: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
};

const LeadList = () => {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    axios
      .get('/api/admin/leads')
      .then((res) => setLeads(Array.isArray(res.data) ? res.data : []))
      .finally(() => setLoading(false));
  }, []);

  const filteredLeads =
    statusFilter === 'all'
      ? leads
      : leads.filter((l) => (l.status || 'new') === statusFilter);

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white font-mono flex items-center gap-2">
            <Users className="w-5 h-5 text-sky-400" />
            <span>INBOUND_LEADS // CRM INTAKE</span>
          </h1>
          <p className="text-xs text-slate-400 font-mono mt-1">
            Client proposals & agent task requests (`POST /api/leads`).
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {STATUS_OPTIONS.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-2.5 py-1 rounded text-xs font-mono uppercase transition cursor-pointer ${
                statusFilter === st
                  ? 'bg-sky-500 text-slate-950 font-semibold'
                  : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded border border-slate-800 bg-slate-900/50 overflow-x-auto">
        {loading ? (
          <div className="p-8 text-center font-mono text-xs text-slate-500">
            Loading inbound leads...
          </div>
        ) : filteredLeads.length === 0 ? (
          <div className="p-10 text-center font-mono text-xs text-slate-500">
            No inbound leads match this status.
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/60 font-mono text-xs text-slate-400 uppercase">
                <th className="py-3 px-4">Prospect</th>
                <th className="py-3 px-4">Company</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Estimate</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Submitted</th>
                <th className="py-3 px-4 text-right">Manage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-sm">
              {filteredLeads.map((lead) => {
                const st = lead.status || 'new';
                return (
                  <tr key={lead.id} className="hover:bg-slate-800/30 transition">
                    <td className="py-3 px-4">
                      <div className="font-medium text-white">{lead.name}</div>
                      <div className="text-xs font-mono text-sky-400">{lead.email}</div>
                    </td>
                    <td className="py-3 px-4 text-slate-300">{lead.company || '—'}</td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-300">
                      {lead.service_category}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-emerald-400">
                      {lead.quote_estimate ? `$${Number(lead.quote_estimate).toLocaleString()}` : '—'}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-mono border ${
                          STATUS_STYLES[st] || STATUS_STYLES.new
                        }`}
                      >
                        {st}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-400">
                      {lead.created_at ? new Date(lead.created_at).toLocaleDateString() : '—'}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Link
                        to={`/admin/leads/${lead.id}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-slate-800 hover:bg-sky-500 hover:text-slate-950 text-slate-200 font-mono text-xs transition"
                      >
                        <span>Open</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default LeadList;