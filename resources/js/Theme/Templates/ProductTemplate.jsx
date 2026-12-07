import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, ArrowRight, ExternalLink, Terminal } from 'lucide-react';
import SeoHead from '../../components/SeoHead';
import ContentProse from '../Components/ContentProse';

export default function ProductTemplate() {
  const { slug } = useParams();
  const [entry, setEntry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError(false);
    axios
      .get(`/api/theme/digital-products/${slug}`)
      .then((res) => setEntry(res.data))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return <div className="py-12 font-mono text-xs text-slate-500">Loading product...</div>;
  }

  if (error || !entry) {
    return (
      <div className="py-16 text-center space-y-4">
        <div className="font-mono text-slate-500">Product not found.</div>
        <Link to="/products" className="inline-block text-xs font-mono text-sky-400 hover:underline">
          Return to Products
        </Link>
      </div>
    );
  }

  const { meta, content, raw } = entry;

  return (
    <article className="space-y-10 max-w-4xl">
      <SeoHead
        title={meta.seo_title || meta.title}
        description={meta.description}
        image={meta.image}
        canonical={meta.canonical_url}
      />

      <header className="space-y-4 border-b border-slate-800 pb-6">
        <Link
          to="/products"
          className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-400 hover:text-sky-400"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Products</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-sky-500/10 text-sky-400 border border-sky-500/30">
            <Terminal className="w-3.5 h-3.5" />
            v{raw.version || '1.0.0'}
          </span>
          <span className="px-2.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
            ${raw.price ?? '0.00'}
          </span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
          {meta.title}
        </h1>
        {meta.description && (
          <p className="text-lg text-slate-300 leading-relaxed">{meta.description}</p>
        )}
      </header>

      {meta.image && (
        <div className="rounded-lg border border-slate-800 bg-slate-900/50 overflow-hidden">
          <img src={meta.image} alt={meta.title} className="w-full max-h-[460px] object-cover" />
        </div>
      )}

      {content.body && <ContentProse body={content.body} />}

      <div className="p-6 rounded-lg border border-slate-800 bg-slate-900/50 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          {raw.demo_url && (
            <a
              href={raw.demo_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded border border-slate-700 bg-slate-900 hover:border-sky-500 text-slate-200 font-mono text-xs transition"
            >
              <span>Launch Live Demo</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
          <Link
            to="/contact?category=project"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-sky-500 hover:bg-sky-400 text-slate-950 font-mono text-xs font-bold transition"
          >
            <span>Request License / Integration</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}