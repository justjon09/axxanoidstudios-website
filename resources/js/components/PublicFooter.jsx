import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Terminal, Mail, Phone, MapPin } from 'lucide-react';

const DEFAULT_FOOTER = {
  tagline: 'AXXANOID STUDIOS LLC // ZERO-BLOAT ENGINEERING',
  email: 'orders@axxanoidstudios.com',
  phone: '(253) 326-9878',
  location: 'Spanaway, WA',
  github_url: 'https://github.com/justjon09',
  linkedin_url: 'https://www.linkedin.com/in/jeremy-a-larson/',
};

const PublicFooter = () => {
  const [footer, setFooter] = useState(DEFAULT_FOOTER);

  useEffect(() => {
    axios
      .get('/api/site-config')
      .then((res) => {
        if (res.data?.footer_config) {
          setFooter((prev) => ({ ...prev, ...res.data.footer_config }));
        }
      })
      .catch(() => {});
  }, []);

  return (
    <footer className="border-t border-slate-800 bg-slate-950 text-slate-400 py-10 mt-auto">
      <div className="max-w-7xl mx-auto px-6 space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 font-mono text-xs text-slate-200">
              <Terminal className="w-4 h-4 text-sky-400" />
              <span>
                © {new Date().getFullYear()} {footer.tagline}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-slate-400">
              {footer.email && (
                <a href={`mailto:${footer.email}`} className="inline-flex items-center gap-1.5 hover:text-sky-400 transition">
                  <Mail className="w-3.5 h-3.5 text-sky-400" />
                  <span>{footer.email}</span>
                </a>
              )}
              {footer.phone && (
                <a href={`tel:${footer.phone.replace(/[^+\d]/g, '')}`} className="inline-flex items-center gap-1.5 hover:text-sky-400 transition">
                  <Phone className="w-3.5 h-3.5 text-sky-400" />
                  <span>{footer.phone}</span>
                </a>
              )}
              {footer.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-sky-400" />
                  <span>{footer.location}</span>
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
            <Link to="/work" className="hover:text-sky-400 transition">Work</Link>
            <Link to="/services" className="hover:text-sky-400 transition">Services</Link>
            <Link to="/tasks" className="hover:text-sky-400 transition">Tasks</Link>
            {/* <Link to="/products" className="hover:text-sky-400 transition">Products</Link> */}
            <Link to="/about" className="hover:text-sky-400 transition">About</Link>
            <Link to="/contact" className="hover:text-sky-400 transition">Contact</Link>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-900 flex flex-wrap items-center justify-between gap-4 text-xs font-mono text-slate-500">
          <div className="flex items-center gap-4">
            <Link to="/privacy-policy" className="hover:text-slate-300 transition">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-slate-300 transition">Terms of Service</Link>
          </div>
          <div className="flex items-center gap-4">
            {footer.github_url && (
              <a href={footer.github_url} target="_blank" rel="noopener noreferrer" className="hover:text-sky-400 transition">
                GitHub
              </a>
            )}
            {footer.linkedin_url && (
              <a href={footer.linkedin_url} target="_blank" rel="noopener noreferrer" className="hover:text-sky-400 transition">
                LinkedIn
              </a>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default PublicFooter;