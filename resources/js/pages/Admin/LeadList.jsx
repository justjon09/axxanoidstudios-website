import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, Eye, X } from 'lucide-react';

const LeadList = () => {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedLead, setSelectedLead] = useState(null);

  useEffect(() => {
    axios
      .get('/api/admin/leads')
      .then((response) => {
        setLeads(Array.isArray(response.data) ? response.data : []);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-800 pb-4">
        <h1 className="text-2xl font-bold text-white font-mono flex items-center gap-2">
          <Users className="w-5 h-5 text-sky-400" />
          <span>INBOUND_LEADS // CRM INTAKE</span>
        </h1>
        <p className="text-xs text-slate-400 font-mono mt-1">
          Client proposals submitted via `/contact` (`POST /api/leads`).
        </p>
      </div>

      <div className="rounded border border-slate-800 bg-slate-900/50 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center font-mono text-xs text-slate-500">
            Loading inbound leads...
          </div>
        ) : leads.length === 0 ? (
          <div className="p-10 text-center font-mono text-xs text-slate-500">
            No inbound leads recorded yet.
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/60 font-mono text-xs text-slate-400 uppercase">
                <th className="py-3 px-4">Prospect</th>
                <th className="py-3 px-4">Company</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Submitted</th>
                <th className="py-3 px-4 text-right">Scope</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-sm">
              {leads.map((lead) => (
                <tr key={lead.id} className="hover:bg-slate-800/30 transition">
                  <td className="py-3 px-4">
                    <div className="font-medium text-white">{lead.name}</div>
                    <div className="text-xs font-mono text-sky-400">{lead.email}</div>
                  </td>
                  <td className="py-3 px-4 text-slate-300">{lead.company || '—'}</td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-300">
                    {lead.service_category}
                  </td>
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-mono bg-sky-500/10 text-sky-400 border border-sky-500/30">
                      {lead.status || 'new'}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-400">
                    {lead.created_at ? new Date(lead.created_at).toLocaleDateString() : '—'}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedLead(lead)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-sky-500 hover:text-slate-950 text-slate-200 font-mono text-xs transition cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Inspect</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {selectedLead && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-lg max-w-2xl w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h2 className="text-lg font-bold text-white">{selectedLead.name}</h2>
                <p className="text-xs font-mono text-sky-400">
                  {selectedLead.email} {selectedLead.company ? `// ${selectedLead.company}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLead(null)}
                className="p-1.5 rounded text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2">
              <div className="text-xs font-mono text-slate-400 uppercase">
                Requirements ({selectedLead.service_category})
              </div>
              <div className="p-4 rounded bg-slate-950 border border-slate-800 text-sm text-slate-200 whitespace-pre-wrap">
                {selectedLead.requirements}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LeadList;