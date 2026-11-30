import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { ExternalLink, Terminal } from 'lucide-react';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios
      .get('/api/content/digital-products?published=1')
      .then((response) => {
        setProducts(Array.isArray(response.data) ? response.data : []);
      })
      .catch(() => {
        setProducts([]);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="py-12 font-mono text-xs text-slate-500">
        Loading digital products catalog...
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-800 pb-6 space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-white">
          Software Utilities & Plugins
        </h1>
        <p className="text-slate-400">
          Direct digital delivery for standalone scripts, utilities, and WordPress showcase plugins.
        </p>
      </div>

      {products.length === 0 ? (
        <div className="p-8 rounded-lg border border-slate-800 bg-slate-900/40 font-mono text-xs text-slate-500">
          No published entries found under schema `digital-products`.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => {
            const title = product.title || product.name;
            const description =
              product.data?.description ||
              product.data?.main_body ||
              product.description ||
              '';
            const version = product.data?.version || product.version || '1.0.0';
            const price = product.data?.price ?? product.price ?? '0.00';
            const demoUrl = product.data?.demo_url || product.demo_url;

            return (
              <div
                key={product.id}
                className="p-6 rounded-lg border border-slate-800 bg-slate-900/50 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Terminal className="w-5 h-5 text-sky-400" />
                    <div className="flex items-center gap-2 font-mono text-xs">
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-sky-400">
                        v{version}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                        ${price}
                      </span>
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-white">{title}</h3>
                  {description && <p className="text-sm text-slate-400">{description}</p>}
                </div>

                {demoUrl && (
                  <a
                    href={demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-mono text-sky-400 hover:text-sky-300 pt-3 border-t border-slate-800/80"
                  >
                    <span>Launch Live Demo</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}