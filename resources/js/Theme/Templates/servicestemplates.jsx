import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowRight, Clock, Zap, Layers, FileText } from 'lucide-react';
import SeoHead from '../../components/SeoHead';

const FALLBACK_TIERS = [
  {
    id: 'fallback-hours',
    slug: 'hourly-advisory',
    meta: {
      title: 'Hourly Advisory & Retainers',
      description:
        'Senior architectural reviews, legacy database optimization, emergency debugging, and ongoing technical oversight.',
    },
    raw: { service_category: 'hours' },
  },
  {
    id: 'fallback-task',
    slug: 'task-based-sprints',
    meta: {
      title: 'Task-Based Sprints',
      description:
        'Discrete API integrations, webhook relays, custom WordPress/Laravel utilities, and legacy data migrations.',
    },
    raw: { service_category: 'task' },
  },
  {
    id: 'fallback-project',
    slug: 'full-custom-builds',
    meta: {
      title: 'Full Custom Project Builds',
      description:
        'End-to-end web portals, containerized systems, headless transactional engines, and bespoke internal tooling.',
    },
    raw: { service_category: 'project' },
  },
];

const TASK_CAT_LABELS = {
  all: 'All Tasks',
  technical_review: 'Technical Review',
  seo: 'SEO',
  research: 'Research',
  content: 'Content',
  audit: 'Audit',
  code: 'Code'
};

const iconForCategory = (cat) => {
  if (cat === 'hours') return Clock;
  if (cat === 'task') return Zap;
  return Layers;
};

export default function ServicesTemplates() {
  const [services, setServices] = useState([]);
  const [task, setTask] = useState([]);
  const [activeTaskFilter, setTaskActiveFilter] = useState('all');
  const [servicesLoading, setServicesLoading] = useState(true);
  const [taskLoading, setTaskLoading] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios
      .get('/api/theme/services?published=1')
      .then((res) => {
        const rawData = res.data?.data ?? res.data;
        const items = Array.isArray(rawData) ? rawData : [];
        setServices(items);
      })
      .catch(() => {
        setServices([]);
      })
      .finally(() => {
        setServicesLoading(false);
      });
  }, []);

  useEffect(() => {
    axios
      .get('/api/theme/tasks?published=1')
      .then((res) => {
        const rawData = res.data?.data ?? res.data;
        const items = Array.isArray(rawData) ? rawData : [];
        setTask(items);
      })
      .catch(() => {
        setTask([]);
      })
      .finally(() => {
        setTaskLoading(false);
      });
  }, []);

  useEffect(() => {
    if (!servicesLoading && !taskLoading) {
      setLoading(false)
    }
  },[servicesLoading, taskLoading]);

  const filteredTask =
    activeTaskFilter === 'all'
      ? task
      : task.filter((t) => t.raw?.category === activeTaskFilter);

  if (loading) {
    return (
      <div className="py-12 font-mono text-xs text-slate-500">
        Loading engineering services...
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <SeoHead
        title="Engineering Services"
        description="High-ticket engineering engagements: Retainers, discrete task sprints, and custom architecture builds."
      />

      <div className="border-b border-slate-800 pb-6 space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-white">Engineering Services</h1>
        <p className="text-slate-400">
          High-ticket engineering engagements: Retainers, discrete task sprints, and custom
          architecture builds.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 service-banner">
        {FALLBACK_TIERS.map((service) => {
          const category = service.raw?.service_category || 'project';
          const Icon = iconForCategory(category);
          return (
            <div
              key={service.id}
              className="p-6 rounded-lg border border-slate-800 bg-slate-900/50 service-card hover:border-sky-500/40 transition flex flex-col justify-between space-y-6"
            >
              <div className="space-y-3 service-card-pull">
                <div className="flex items-center justify-left gap-3">
                  <Icon className="w-6 h-6 text-sky-400" />
                  <h3 className="text-xl font-bold text-white">{service.meta.title}</h3>                  
                </div>                
                <p className="text-sm text-slate-400 leading-relaxed">
                  {service.meta.description}
                </p>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <Link
                  to={`/contact?category=${category}`}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm transition"
                >
                  <span>Request {category} Scope</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
      {services.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {services.map((service) => {
            const category = service.raw?.service_category || 'project';
            const rate = service.raw?.client_hourly_rate;
            const Icon = iconForCategory(category);

            return (
              <div
                key={service.id}
                className="p-6 rounded-lg border border-slate-800 bg-slate-900/50 hover:border-sky-500/40 transition flex flex-col justify-between space-y-6"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Icon className="w-6 h-6 text-sky-400" />
                    {rate && (
                      <span className="text-xs font-mono px-2.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                        ${rate}/hr
                      </span>
                    )}
                  </div>
                  <h3 className="text-xl font-bold text-white">{service.meta.title}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">
                    {service.meta.description}
                  </p>
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <Link
                    to={`/services/${service.slug}`}
                    className="px-4 py-2.5 rounded border border-slate-700 bg-slate-900 hover:border-sky-500 text-slate-200 font-mono text-xs transition"
                  >
                    Details
                  </Link>
                  <Link
                    to={`/contact?category=${category}`}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm transition"
                  >
                    <span>Request Scope</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="border-b border-slate-800 pb-6 space-y-4">
        <div className="flex flex-wrap gap-2 pt-2">
          {Object.entries(TASK_CAT_LABELS).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTaskActiveFilter(key)}
              className={`px-3 py-1.5 rounded text-xs font-mono transition cursor-pointer ${
                activeTaskFilter === key
                  ? 'bg-sky-500 text-slate-950 font-semibold'
                  : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {filteredTask.length === 0 ? (
        <div className="p-8 rounded-lg border border-slate-800 bg-slate-900/40 font-mono text-xs text-slate-500">
          No published task match this filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTask.map((task) => {
            const raw = task.raw || {};
            const categoryLabel = TASK_CAT_LABELS[raw.category] || raw.category;
            const chargeAmount = raw?.charge_amount || 'TBD';
            const displayName= raw?.agent_name || 'Noid';

            return (
              <div
                key={task.id}
                className="rounded-lg border border-slate-800 bg-slate-900/50 hover:border-sky-500/40 transition overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="p-6 space-y-3">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                      <span className="text-sky-400 uppercase">
                        {categoryLabel || 'Task' }
                      </span>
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

                    <h3 className="text-xl font-bold text-white">{task.meta?.title}</h3>
                    {task.meta?.subtitle && (
                      <p className="text-xs font-mono text-slate-300">{task.meta.subtitle}</p>
                    )}

                    {task.meta?.image && (
                      <div className="h-44 bg-slate-950 border-b border-slate-800 overflow-hidden">
                        <img
                          src={task.meta.image}
                          alt={task.meta.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <p className="text-sm text-slate-400 line-clamp-3">
                      {task.meta?.description}
                    </p>
                  </div>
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