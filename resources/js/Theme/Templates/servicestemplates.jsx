import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowRight, Clock, Zap, Layers } from 'lucide-react';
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

const iconForCategory = (cat) => {
  if (cat === 'hours') return Clock;
  if (cat === 'task') return Zap;
  return Layers;
};

export default function ServicesTemplates() {
  const [services, setServices] = useState([]);
  const [servicesLoading, setServicesLoading] = useState(true);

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

  if (servicesLoading) {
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
          const categoryDisplay = category.replace(/^./, char => char.toUpperCase());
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
                  <span>Request {categoryDisplay} Scope</span>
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

      <div className="p-6 rounded-lg border border-slate-800 bg-slate-900/40 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-white">Looking for Fixed-Scope Tasks?</h2>
          <p className="text-sm text-slate-400">
            Browse discrete SEO, audit, research, and code execution tasks with set turnaround times.
          </p>
        </div>
        <Link
          to="/tasks"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-sky-500 hover:bg-sky-400 text-slate-950 font-mono text-xs font-bold shrink-0"
        >
          <span>View All Tasks</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}