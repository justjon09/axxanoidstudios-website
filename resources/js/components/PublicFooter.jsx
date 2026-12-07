import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Terminal } from 'lucide-react';

const DEFAULT_FOOTER = {
  tagline: 'AXXANOID STUDIOS LLC // ZERO-BLOAT ENGINEERING',
};

const PublicFooter = () => {
  const [footerConfig, setFooterConfig] = useState(DEFAULT_FOOTER);

  useEffect(() => {
    axios
      .get('/api/site-config')
      .then((res) => {
        if (res.data?.footer_config) {
          setFooterConfig((prev) => ({ ...prev, ...res.data.footer_config }));
        }
      })
      .catch(() => {});
  }, []);

  return (
    <footer className="border-t border-slate-800 bg-slate-950 text-slate-400 py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-2 font-mono text-xs text-slate-300">
          <Terminal className="w-4 h-4 text-sky-400" />
          <span>
            © {new Date().getFullYear()} {footerConfig.tagline}
          </span>
        </div>
        <div className="flex items-center gap-6 text-sm">
          <Link to="/work" className="hover:text-sky-400 transition">
            Work
          </Link>
          <Link to="/services" className="hover:text-sky-400 transition">
            Services
          </Link>
          <Link to="/tasks" className="hover:text-sky-400 transition">
            Tasks
          </Link>
          <Link to="/products" className="hover:text-sky-400 transition">
            Products
          </Link>
          <Link to="/contact" className="hover:text-sky-400 transition">
            Contact
          </Link>
        </div>
      </div>
    </footer>
  );
};

export default PublicFooter;