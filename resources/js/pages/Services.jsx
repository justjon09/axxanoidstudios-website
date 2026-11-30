import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Zap, Layers } from 'lucide-react';

export default function Services() {
  const tiers = [
    {
      title: 'Hourly Advisory & Retainers',
      category: 'hours',
      icon: Clock,
      description:
        'Senior architectural reviews, legacy database optimization, emergency debugging, and ongoing technical oversight.',
    },
    {
      title: 'Task-Based Sprints',
      category: 'task',
      icon: Zap,
      description:
        'Discrete API integrations, webhook relays, custom WordPress/Laravel utilities, and legacy data migrations.',
    },
    {
      title: 'Full Custom Project Builds',
      category: 'project',
      icon: Layers,
      description:
        'End-to-end web portals, containerized systems, headless transactional engines, and bespoke internal tooling.',
    },
  ];

  return (
    <div className="space-y-10">
      <div className="border-b border-slate-800 pb-6 space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-white">Engineering Services</h1>
        <p className="text-slate-400">
          High-ticket engineering engagements: Retainers, discrete task sprints, and custom
          architecture builds.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {tiers.map((tier) => {
          const Icon = tier.icon;
          return (
            <div
              key={tier.category}
              className="p-6 rounded-lg border border-slate-800 bg-slate-900/50 flex flex-col justify-between space-y-6"
            >
              <div className="space-y-3">
                <Icon className="w-6 h-6 text-sky-400" />
                <h3 className="text-xl font-bold text-white">{tier.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{tier.description}</p>
              </div>
              <Link
                to={`/contact?category=${tier.category}`}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm transition"
              >
                <span>Request Scope</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}