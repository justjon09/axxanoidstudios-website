import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowRight, Clock, FileText, Lock, Download } from 'lucide-react';
import SeoHead from '../../components/SeoHead';

const ARCHETYPE_LABELS = {
  all: 'All White Papers',
  technical_architecture: 'Technical Architecture',
  business_case_roi: 'Business Case & ROI',
  industry_research: 'Industry Research',
  problem_solution: 'Problem / Solution',
};

export default function WhitePaperTemplates() {
  const [papers, setPapers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('all');

  useEffect(() => {
    axios
      .get('/api/theme/white-papers?published=1')
      .then((res) => setPapers(Array.isArray(res.data) ? res.data : []))
      .catch(() => setPapers([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered =
    activeFilter === 'all'
      ? papers
      : papers.filter((p) => p.raw?.archetype === activeFilter);

  if (loading) {
    return (
      <div className="py-12 font-mono text-xs text-slate-500">
        Loading white papers...
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <SeoHead
        title="White Papers & Architecture Case Studies"
        description="Technical white papers, architecture blueprints, and ROI case studies by Axxanoid Studios."
      />

      <div className="border-b border-slate-800 pb-6 space-y-4">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-white">
            White Papers & Architecture Studies
          </h1>
          <p className="text-slate-400">
            Deep-dive technical specifications, system architectures, and engineering ROI analyses.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 pt-2">
          {Object.entries(ARCHETYPE_LABELS).map(([key, label]) => (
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
      </div>

      {filtered.length === 0 ? (
        <div className="p-8 rounded-lg border border-slate-800 bg-slate-900/40 font-mono text-xs text-slate-500">
          No published white papers match this filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((paper) => {
            const raw = paper.raw || {};
            const techStack = Array.isArray(raw.tech_stack) ? raw.tech_stack : [];
            const archetypeLabel = ARCHETYPE_LABELS[raw.archetype] || raw.archetype;

            return (
              <div
                key={paper.id}
                className="rounded-lg border border-slate-800 bg-slate-900/50 hover:border-sky-500/40 transition overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {paper.meta?.image && (
                    <div className="h-44 bg-slate-950 border-b border-slate-800 overflow-hidden">
                      <img
                        src={paper.meta.image}
                        alt={paper.meta.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  <div className="p-6 space-y-3">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                      <span className="text-sky-400 uppercase">
                        {archetypeLabel || 'White Paper'}
                      </span>
                      <div className="flex items-center gap-2 text-slate-400">
                        {raw.reading_time_minutes && (
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {raw.reading_time_minutes}m
                          </span>
                        )}
                        {raw.is_gated ? (
                          <Lock className="w-3.5 h-3.5 text-amber-400" title="Gated PDF" />
                        ) : paper.meta?.pdf_url ? (
                          <Download className="w-3.5 h-3.5 text-emerald-400" title="PDF Available" />
                        ) : null}
                      </div>
                    </div>

                    <h3 className="text-xl font-bold text-white">{paper.meta?.title}</h3>
                    {paper.meta?.subtitle && (
                      <p className="text-xs font-mono text-slate-300">{paper.meta.subtitle}</p>
                    )}
                    <p className="text-sm text-slate-400 line-clamp-3">
                      {paper.meta?.description}
                    </p>

                    {techStack.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-2">
                        {techStack.slice(0, 4).map((tech, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-[11px] font-mono text-emerald-400"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="px-6 py-4 border-t border-slate-800/80 flex items-center justify-between">
                  <Link
                    to={`/work/${paper.slug}`}
                    className="inline-flex items-center gap-1.5 text-xs font-mono text-sky-400 hover:text-sky-300"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Read White Paper</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  {raw.funnel_stage && (
                    <span className="text-[11px] font-mono text-slate-500 uppercase">
                      {raw.funnel_stage}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}