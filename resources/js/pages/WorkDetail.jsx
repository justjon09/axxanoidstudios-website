import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft } from 'lucide-react';
import SeoHead from '../components/SeoHead';

export default function WorkDetail() {
  const { slug } = useParams();
  const [caseStudy, setCaseStudy] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError(false);
    axios
      .get(`/api/content/white-papers/${slug}`)
      .then((response) => {
        setCaseStudy(response.data);
      })
      .catch(() => {
        setError(true);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [slug]);

  if (loading) {
    return (
      <div className="py-12 font-mono text-xs text-slate-500">
        Fetching white paper payload...
      </div>
    );
  }

  if (error || !caseStudy) {
    return (
      <div className="py-16 text-center space-y-4">
        <div className="font-mono text-slate-500">404 // CASE_STUDY_NOT_FOUND</div>
        <Link to="/work" className="inline-block text-xs font-mono text-sky-400 hover:underline">
          Return to Case Studies
        </Link>
      </div>
    );
  }

  const data = caseStudy.data || {};
  const knownKeys = ['main_body', 'summary', 'diagram_url'];
  const extraFields = Object.entries(data).filter(
    ([key, val]) => !knownKeys.includes(key) && val !== null && val !== ''
  );

  return (
    <article className="space-y-10 max-w-4xl">
      <SeoHead
        title={data.seo_title || caseStudy.title}
        category="White Papers"
        description={data.seo_description || data.summary || data.main_body?.slice(0, 155)}
        image={data.og_image || data.diagram_url}
        canonical={data.canonical_url}
      />
      <div className="space-y-4 border-b border-slate-800 pb-6">
        <Link
          to="/work"
          className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-400 hover:text-sky-400"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Case Studies</span>
        </Link>

        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
          {caseStudy.title}
        </h1>

        {data.summary && <p className="text-lg text-slate-300 leading-relaxed">{data.summary}</p>}
      </div>

      {data.diagram_url && (
        <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-4">
          <img
            src={data.diagram_url}
            alt={caseStudy.title}
            className="w-full max-h-[480px] object-contain rounded"
          />
        </div>
      )}

      {data.main_body && (
        <div className="p-6 rounded-lg border border-slate-800 bg-slate-900/40 text-slate-200 leading-relaxed whitespace-pre-wrap">
          {data.main_body}
        </div>
      )}

      {extraFields.length > 0 && (
        <div className="grid sm:grid-cols-2 gap-4 pt-4 border-t border-slate-800">
          {extraFields.map(([key, value]) => (
            <div key={key} className="p-4 rounded border border-slate-800 bg-slate-900/40 space-y-1">
              <div className="text-xs font-mono text-sky-400 uppercase">
                {key.replace(/_/g, ' ')}
              </div>
              <div className="text-sm text-slate-200 whitespace-pre-wrap">
                {typeof value === 'object' ? JSON.stringify(value, null, 2) : String(value)}
              </div>
            </div>
          ))}
        </div>
      )}
    </article>
  );
}