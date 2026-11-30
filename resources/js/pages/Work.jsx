import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowRight, FileText } from 'lucide-react';

export default function Work() {
  const [caseStudies, setCaseStudies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios
      .get('/api/content/white-papers?published=1')
      .then((response) => {
        setCaseStudies(Array.isArray(response.data) ? response.data : []);
      })
      .catch(() => {
        setCaseStudies([]);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="py-12 font-mono text-xs text-slate-500">
        Loading published white papers...
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-800 pb-6 space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-white">
          Case Studies & White Papers
        </h1>
        <p className="text-slate-400">
          Technical breakdowns and architectural post-mortems of scaled systems.
        </p>
      </div>

      {caseStudies.length === 0 ? (
        <div className="p-8 rounded-lg border border-slate-800 bg-slate-900/40 font-mono text-xs text-slate-500">
          No published entries found under schema `white-papers`.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {caseStudies.map((caseStudy) => {
            const summary =
              caseStudy.data?.summary ||
              caseStudy.data?.main_body?.slice(0, 160) ||
              '';
            const techStack = caseStudy.data?.tech_stack || caseStudy.data?.tech_stack_badges;

            return (
              <div
                key={caseStudy.id}
                className="p-6 rounded-lg border border-slate-800 bg-slate-900/50 hover:border-sky-500/40 transition flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs font-mono text-sky-400">
                    <FileText className="w-4 h-4" />
                    <span>{caseStudy.slug}</span>
                  </div>
                  <h3 className="text-xl font-bold text-white">{caseStudy.title}</h3>
                  {summary && <p className="text-sm text-slate-400 leading-relaxed">{summary}</p>}
                  {techStack && (
                    <div className="text-xs font-mono text-emerald-400 pt-1">{techStack}</div>
                  )}
                </div>

                <Link
                  to={`/work/${caseStudy.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-mono text-sky-400 hover:text-sky-300 pt-3 border-t border-slate-800/80"
                >
                  <span>Read Full White Paper</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}