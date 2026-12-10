import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowRight, Briefcase, Code2, ShieldCheck } from 'lucide-react';
import SeoHead from '../components/SeoHead';
import ContentProse from '../Theme/Components/ContentProse';

const DEFAULT_ABOUT = {
  title: 'About Axxanoid Studios',
  subtitle:
    'Senior full-stack engineering, AI automation, and zero-bloat web architecture.',
  seo_description:
    'Axxanoid Studios LLC — led by Jeremy A. Larson. 15+ years building enterprise SPAs, Laravel/React platforms, local AI agents, and omnichannel e-commerce.',
  founder_name: 'Jeremy A. Larson',
  founder_role: 'Principal Full-Stack Engineer & AI Architect',
  overview_html: `<p>Axxanoid Studios LLC is an independent software engineering and AI systems practice based in Spanaway, WA.</p>
<p>Every system is built around self-sufficiency: clean database modeling, automated CI/CD pipelines, and maintainable interfaces that eliminate unnecessary framework bloat and recurring developer dependency.</p>`,
  principles: [
    {
      title: 'Zero-Bloat Architecture',
      description:
        'Direct SQL modeling, lean APIs, and purposeful React interfaces without third-party CMS lock-in.',
    },
    {
      title: 'Built for Ownership',
      description:
        'Clear documentation, deterministic deployments, and tooling your team can operate independently.',
    },
    {
      title: 'End-to-End Execution',
      description:
        'From database schema and local LLM/RAG pipelines to Electron desktop apps and cloud infrastructure.',
    },
  ],
  experience: [
    {
      role: 'Senior Full-Stack Developer & AI Architect',
      company: 'Axxanoid Studios LLC',
      period: 'Jan 2025 – Present',
      summary:
        'Multi-brand e-commerce ecosystems, local MLX/Ollama RAG agents, Python automation daemons, and custom Laravel/React platforms.',
    },
    {
      role: 'Software Developer',
      company: 'Oracle OCI',
      period: 'Feb 2020 – Mar 2025',
      summary:
        'Modernized high-density cloud infrastructure interfaces into responsive TypeScript SPAs with rigorous TDD and performance optimization.',
    },
    {
      role: 'Sr. Software Engineer / Team Lead',
      company: 'Lurn, Inc.',
      period: 'Sep 2017 – Oct 2019',
      summary:
        'Led 0-to-1 legacy-to-SPA consolidation (Vue/Laravel), reducing server overhead by 30% and scaling Salesforce/REST integrations.',
    },
  ],
  cta_title: 'Need senior engineering on your next build?',
  cta_subtitle: 'Scope an advisory retainer, fixed-scope task, or full custom architecture.',
  cta_button: 'Start a Proposal',
  cta_url: '/contact',
};

export default function About() {
  const [about, setAbout] = useState(DEFAULT_ABOUT);

  useEffect(() => {
    axios
      .get('/api/site-config')
      .then((res) => {
        const saved = res.data?.about_page;
        if (saved && typeof saved === 'object') {
          setAbout((prev) => ({
            ...prev,
            ...saved,
            principles:
              Array.isArray(saved.principles) && saved.principles.length > 0
                ? saved.principles
                : prev.principles,
            experience:
              Array.isArray(saved.experience) && saved.experience.length > 0
                ? saved.experience
                : prev.experience,
          }));
        }
      })
      .catch(() => {});
  }, []);

  return (
    <article className="space-y-14 max-w-5xl">
      <SeoHead title={about.title} description={about.seo_description} />

      <header className="border-b border-slate-800 pb-6 space-y-3">
        <div className="inline-flex items-center gap-2 text-xs font-mono text-sky-400 uppercase">
          <Code2 className="w-4 h-4" />
          <span>{about.founder_name} // {about.founder_role}</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
          {about.title}
        </h1>
        {about.subtitle && (
          <p className="text-lg text-slate-300 leading-relaxed max-w-3xl">{about.subtitle}</p>
        )}
      </header>

      {about.overview_html && <ContentProse body={about.overview_html} />}

      {about.principles?.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-sky-400">
            Engineering Principles
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            {about.principles.map((p, idx) => (
              <div
                key={idx}
                className="p-6 rounded-lg border border-slate-800 bg-slate-900/50 space-y-2"
              >
                <ShieldCheck className="w-5 h-5 text-sky-400" />
                <h3 className="font-bold text-white">{p.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{p.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {about.experience?.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-sky-400">
            Track Record &amp; Experience
          </h2>
          <div className="space-y-4">
            {about.experience.map((exp, idx) => (
              <div
                key={idx}
                className="p-6 rounded-lg border border-slate-800 bg-slate-900/40 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <Briefcase className="w-4 h-4 text-sky-400 shrink-0" />
                    <h3 className="font-bold text-white">{exp.role}</h3>
                  </div>
                  <div className="text-xs font-mono text-sky-400">{exp.company}</div>
                  <p className="text-sm text-slate-400 leading-relaxed pt-1">{exp.summary}</p>
                </div>
                <span className="text-xs font-mono text-slate-400 shrink-0">{exp.period}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="p-8 rounded-lg border border-sky-500/30 bg-sky-500/5 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-white">{about.cta_title}</h2>
          <p className="text-sm text-slate-400">{about.cta_subtitle}</p>
        </div>
        <Link
          to={about.cta_url || '/contact'}
          className="inline-flex items-center gap-2 px-6 py-3 rounded bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm transition shrink-0"
        >
          <span>{about.cta_button || 'Start a Proposal'}</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </section>
    </article>
  );
}