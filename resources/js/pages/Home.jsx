import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowRight, Database, Server, Terminal } from 'lucide-react';
import AdSlot from '../components/AdSlot';
import { trackEvent } from '../utils/analytics'

export default function Home() {
  const [caseStudies, setCaseStudies] = useState([]);

  useEffect(() => {
    axios
      .get('/api/content/white-papers?published=1')
      .then((response) => {
        const items = Array.isArray(response.data) ? response.data.slice(0, 3) : [];
        setCaseStudies(items);
      })
      .catch(() => {
        setCaseStudies([]);
      });
  }, []);

  return (
    <div className="space-y-20">
      <section className="space-y-6 max-w-3xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-sky-500/30 bg-sky-500/10 text-sky-400 font-mono text-xs">
          <span>ROOT_INFRASTRUCTURE: PHP 8.3 + REACT 19 + MARIADB</span>
        </div>
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight">
          Senior Full-Stack Engineering & Scaled Integrations.
        </h1>
        <p className="text-lg text-slate-400 leading-relaxed">
          Parent engineering umbrella and custom application showcase. We engineer high-reliability
          web tools, custom runtime APIs, and zero-bloat database infrastructure.
        </p>
        <div className="flex flex-wrap gap-4 pt-4">
          <Link
            to="/contact"
            className="px-6 py-3 rounded bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold transition flex items-center gap-2"
            onClick={() => trackEvent('cta_click', { location: 'home_hero' })}
          >
            <span>Initiate Proposal</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/work"
            className="px-6 py-3 rounded border border-slate-800 bg-slate-900 hover:border-slate-700 text-slate-200 font-medium transition"
          >
            Explore Architecture
          </Link>
        </div>
      </section>

      <section className="grid md:grid-cols-3 gap-6 pt-8 border-t border-slate-800">
        <div className="p-6 rounded-lg border border-slate-800 bg-slate-900/50 space-y-3">
          <Server className="w-6 h-6 text-sky-400" />
          <h3 className="font-semibold text-white">Full-Stack Core</h3>
          <p className="text-sm text-slate-400">
            Laravel 11 routing engine paired directly with React 19 over pure MariaDB SQL. Zero
            flat-file overhead.
          </p>
        </div>
        <div className="p-6 rounded-lg border border-slate-800 bg-slate-900/50 space-y-3">
          <Database className="w-6 h-6 text-sky-400" />
          <h3 className="font-semibold text-white">Direct DB Architecture</h3>
          <p className="text-sm text-slate-400">
            Pure schema modeling and relationship indexing. Zero framework migrations.
          </p>
        </div>
        <div className="p-6 rounded-lg border border-slate-800 bg-slate-900/50 space-y-3">
          <Terminal className="w-6 h-6 text-sky-400" />
          <h3 className="font-semibold text-white">Custom Tooling</h3>
          <p className="text-sm text-slate-400">
            Containerized sandboxes, custom scrapers, and headless transactional engines.
          </p>
        </div>
      </section>

      <section className="space-y-6 pt-8 border-t border-slate-800">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-white font-mono">
            Featured White Papers & Case Studies
          </h2>
          <Link
            to="/work"
            className="text-xs font-mono text-sky-400 hover:text-sky-300 flex items-center gap-1"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {caseStudies.length === 0 ? (
          <div className="p-6 rounded-lg border border-slate-800 bg-slate-900/30 font-mono text-xs text-slate-500">
            No published `white-papers` entries yet. Create and publish entries in `/admin` to
            populate this showcase.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {caseStudies.map((caseStudy) => {
              const summary =
                caseStudy.data?.summary ||
                caseStudy.data?.main_body?.slice(0, 140) ||
                'Technical architecture breakdown.';

              return (
                <div
                  key={caseStudy.id}
                  className="p-6 rounded-lg border border-slate-800 bg-slate-900/50 hover:border-sky-500/40 transition flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <h3 className="text-lg font-bold text-white">{caseStudy.title}</h3>
                    <p className="text-sm text-slate-400 line-clamp-3">{summary}</p>
                  </div>
                  <Link
                    to={`/work/${caseStudy.slug}`}
                    className="inline-flex items-center gap-1.5 text-xs font-mono text-sky-400 hover:text-sky-300"
                  >
                    <span>Read Breakdown</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="p-8 rounded-lg border border-sky-500/30 bg-sky-500/5 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-white">Ready to scope an engineering build?</h2>
          <p className="text-sm text-slate-400">
            Submit your technical parameters for advisory, sprint tasks, or full custom architecture.
          </p>
        </div>
        <Link
          to="/contact"
          className="px-6 py-3 rounded bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm transition shrink-0"
        >
          Get a Quote
        </Link>
      </section>
      <section className="p-8 rounded-lg border border-sky-500/30 bg-sky-500/5 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="space-y-1">
          <AdSlot group="Primary" />
        </div>
      </section>
    </div>
  );
}