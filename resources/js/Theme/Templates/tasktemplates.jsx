import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowRight, Clock, FileText, Zap } from 'lucide-react';
import SeoHead from '../../components/SeoHead';

const TASK_CAT_LABELS = {
  all: 'All Tasks',
  technical_review: 'Technical Review',
  seo: 'SEO',
  research: 'Research',
  content: 'Content',
  audit: 'Audit',
  code: 'Code',
};

export default function TaskTemplates() {
  const [tasks, setTasks] = useState([]);
  const [activeFilter, setActiveFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios
      .get('/api/theme/tasks?published=1')
      .then((res) => {
        const rawData = res.data?.data ?? res.data;
        setTasks(Array.isArray(rawData) ? rawData : []);
      })
      .catch(() => setTasks([]))
      .finally(() => setLoading(false));
  }, []);

  const filteredTasks =
    activeFilter === 'all'
      ? tasks
      : tasks.filter((t) => t.raw?.category === activeFilter);

  if (loading) {
    return (
      <div className="py-12 font-mono text-xs text-slate-500">
        Loading automated & agent tasks...
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <SeoHead
        title="Agent & Fixed-Scope Tasks"
        description="Fixed-price engineering, SEO, audit, research, and code execution tasks dispatched directly to specialized agents."
      />

      <div className="border-b border-slate-800 pb-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-mono text-sky-400 uppercase">
            <Zap className="w-3.5 h-3.5" />
            <span>Fixed-Scope Execution</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Tasks</h1>
          <p className="text-slate-400 max-w-2xl">
            Scoped deliverables with transparent turnaround times and direct agent dispatch.
          </p>
        </div>

        <Link
          to="/contact?category=task"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded border border-slate-700 bg-slate-900 hover:border-sky-500 text-slate-200 font-mono text-xs transition shrink-0"
        >
          <span>Request Custom Task</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        {Object.entries(TASK_CAT_LABELS).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setActiveFilter(key)}
            className={`px-3 py-1.5 rounded text-xs font-mono transition cursor-pointer ${
              activeFilter === key
                ? 'bg-sky-500 text-slate-950 font-semibold'
                : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {filteredTasks.length === 0 ? (
        <div className="p-8 rounded-lg border border-slate-800 bg-slate-900/40 font-mono text-xs text-slate-500">
          No published tasks match this filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTasks.map((task) => {
            const raw = task.raw || {};
            const categoryLabel = TASK_CAT_LABELS[raw.category] || raw.category;
            const chargeAmount = raw?.charge_amount || 'TBD';
            const displayName = raw?.agent_name || 'Noid';

            return (
              <div
                key={task.id}
                className="rounded-lg border border-slate-800 bg-slate-900/50 hover:border-sky-500/40 transition overflow-hidden flex flex-col justify-between"
              >
                <div className="p-6 space-y-3">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                    <span className="text-sky-400 uppercase">{categoryLabel || 'Task'}</span>
                    <div className="flex items-center gap-2 text-slate-400">
                      {raw.estimated_turn_around && (
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {raw.estimated_turn_around}h
                        </span>
                      )}
                      {chargeAmount && (
                        <span className="text-xs font-mono px-2.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                          ${chargeAmount}
                        </span>
                      )}
                    </div>
                  </div>

                  <h2 className="text-xl font-bold text-white">{task.meta?.title}</h2>
                  {task.meta?.subtitle && (
                    <p className="text-xs font-mono text-slate-300">{task.meta.subtitle}</p>
                  )}

                  {task.meta?.image && (
                    <div className="h-44 bg-slate-950 border border-slate-800 rounded overflow-hidden">
                      <img
                        src={task.meta.image}
                        alt={task.meta.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  <p className="text-sm text-slate-400 line-clamp-3">{task.meta?.description}</p>
                </div>

                <div className="px-6 py-4 border-t border-slate-800/80 flex items-center justify-between">
                  <Link
                    to={`/services/tasks/${task.slug}`}
                    className="inline-flex items-center gap-1.5 text-xs font-mono text-sky-400 hover:text-sky-300"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Provide Details</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <span className="text-[11px] font-mono text-slate-500 uppercase">
                    {displayName}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}