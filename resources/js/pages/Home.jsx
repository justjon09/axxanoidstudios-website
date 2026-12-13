import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowRight, Database, Server, Terminal } from 'lucide-react';
import AdSlot from '../components/AdSlot';
import { trackEvent } from '../utils/analytics';

const DEFAULT_HOME = {
  hero_badge: 'ROOT_INFRASTRUCTURE: PHP 8.3 + REACT 19 + MARIADB',
  hero_title: 'Senior Full-Stack Engineering & Scaled Integrations.',
  hero_subtitle:
    'Parent engineering umbrella and custom application showcase. We engineer high-reliability web tools, custom runtime APIs, and zero-bloat database infrastructure.',
  primary_cta: 'Initiate Proposal',
  secondary_cta: 'Explore Architecture',
  pillars: [
    {
      title: 'Full-Stack Core',
      desc: 'Laravel 11 routing engine paired directly with React 19 over pure MariaDB SQL. Zero flat-file overhead.',
    },
    {
      title: 'Direct DB Architecture',
      desc: 'Pure schema modeling and relationship indexing. Zero framework migrations.',
    },
    {
      title: 'Custom Tooling',
      desc: 'Containerized sandboxes, custom scrapers, and headless transactional engines.',
    },
  ],
  cta_title: 'Ready to scope an engineering build?',
  cta_subtitle:
    'Submit your technical parameters for advisory, sprint tasks, or full custom architecture.',
  cta_button: 'Get a Quote',
  show_buyer_paths: false,
  buyer_paths_heading: 'Choose Your Architecture Path',
  path_a_label: 'Path A // Privacy-Mandated SMBs',
  path_a_slug: '',
  path_b_label: 'Path B // Regulated E-Commerce & Ancillary Brands',
  path_b_slug: '',
};

const PILLAR_ICONS = [Server, Database, Terminal];

export default function Home() {
  const [caseStudies, setCaseStudies] = useState([]);
  const [solutions, setSolutions] = useState([]);
  const [homeConfig, setHomeConfig] = useState(DEFAULT_HOME);

  useEffect(() => {
    axios
      .get('/api/theme/white-papers?published=1')
      .then((res) => {
        const rawData = res.data?.data ?? res.data;
        setCaseStudies(Array.isArray(rawData) ? rawData.slice(0, 3) : []);
      })
      .catch(() => setCaseStudies([]));

      axios
      .get('/api/theme/solutions?published=1')
      .then((res) => {
        const rawSol = res.data?.data ?? res.data;
        setSolutions(Array.isArray(rawSol) ? rawSol : []);
      })
      .catch(() => setSolutions([]));

    axios
      .get('/api/site-config')
      .then((res) => {
        if (res.data?.home_config) {
          setHomeConfig((prev) => ({
            ...prev,
            ...res.data.home_config,
            pillars:
              Array.isArray(res.data.home_config.pillars) &&
              res.data.home_config.pillars.length === 3
                ? res.data.home_config.pillars
                : prev.pillars,
          }));
        }
      })
      .catch(() => {});
  }, []);

  const buyerPaths = homeConfig.show_buyer_paths
    ? [
        {
          label: homeConfig.path_a_label,
          solution: solutions.find((s) => s.slug === homeConfig.path_a_slug),
        },
        {
          label: homeConfig.path_b_label,
          solution: solutions.find((s) => s.slug === homeConfig.path_b_slug),
        },
      ].filter((p) => p.solution)
    : [];

  return (
    <div className="space-y-20">
      <section className="space-y-6 max-w-3xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-sky-500/30 bg-sky-500/10 text-sky-400 font-mono text-xs">
          <span>{homeConfig.hero_badge}</span>
        </div>
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight">
          {homeConfig.hero_title}
        </h1>
        <p className="text-lg text-slate-400 leading-relaxed">{homeConfig.hero_subtitle}</p>
        <div className="flex flex-wrap gap-4 pt-4">
          <Link
            to="/contact"
            className="px-6 py-3 rounded bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold transition flex items-center gap-2"
            onClick={() => trackEvent('cta_click', { location: 'home_hero' })}
          >
            <span>{homeConfig.primary_cta}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/work"
            className="px-6 py-3 rounded border border-slate-800 bg-slate-900 hover:border-slate-700 text-slate-200 font-medium transition"
          >
            {homeConfig.secondary_cta}
          </Link>
        </div>
      </section>

      {buyerPaths.length > 0 && (
        <section className="space-y-5 pt-8 border-t border-slate-800">
          {homeConfig.buyer_paths_heading && (
            <h2 className="text-xl font-bold text-white font-mono">
              {homeConfig.buyer_paths_heading}
            </h2>
          )}
          <div className="grid md:grid-cols-2 gap-6">
            {buyerPaths.map(({ label, solution }) => {
              const raw = solution.raw || {};
              return (
                <div
                  key={solution.id}
                  className="p-6 rounded-lg border border-slate-800 bg-slate-900/60 hover:border-sky-500/40 transition flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                      <span className="text-sky-400 uppercase">{label}</span>
                      {raw.path_badge && (
                        <span className="px-2 py-0.5 rounded bg-sky-500/10 text-sky-300 border border-sky-500/30 uppercase">
                          {raw.path_badge}
                        </span>
                      )}
                    </div>
                    <h3 className="text-xl font-bold text-white">{solution.meta?.title}</h3>
                    <p className="text-sm text-slate-400 leading-relaxed">
                      {raw.home_summary || solution.meta?.description}
                    </p>
                  </div>
                  <div>
                    <Link
                      to={`/services/solutions/${solution.slug}`}
                      onClick={() =>
                        trackEvent('buyer_path_click', { slug: solution.slug })
                      }
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm transition"
                    >
                      <span>{raw.home_cta_label || 'Explore Architecture'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <section className="grid md:grid-cols-3 gap-6 pt-8 border-t border-slate-800">
        {homeConfig.pillars.map((pillar, idx) => {
          const Icon = PILLAR_ICONS[idx % PILLAR_ICONS.length];
          return (
            <div key={idx} className="p-6 rounded-lg border border-slate-800 bg-slate-900/50 space-y-3">
              <Icon className="w-6 h-6 text-sky-400" />
              <h3 className="font-semibold text-white">{pillar.title}</h3>
              <p className="text-sm text-slate-400">{pillar.desc}</p>
            </div>
          );
        })}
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
                caseStudy.meta?.description ||
                caseStudy.content?.body?.slice(0, 140) ||
                'Technical architecture breakdown.';

              return (
                <div
                  key={caseStudy.id}
                  className="p-6 rounded-lg border border-slate-800 bg-slate-900/50 hover:border-sky-500/40 transition flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <h3 className="text-lg font-bold text-white">{caseStudy.meta?.title}</h3>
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
          <h2 className="text-xl font-bold text-white">{homeConfig.cta_title}</h2>
          <p className="text-sm text-slate-400">{homeConfig.cta_subtitle}</p>
        </div>
        <Link
          to="/contact"
          className="px-6 py-3 rounded bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm transition shrink-0"
        >
          {homeConfig.cta_button}
        </Link>
      </section>

      <AdSlot group="A" />

      {/* <section className="p-8 rounded-lg border border-sky-500/30 bg-sky-500/5 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="space-y-1 w-full">
          <AdSlot group="A" />
        </div>
      </section> */}
    </div>
  );
}