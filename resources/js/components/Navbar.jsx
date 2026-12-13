import React, { useState, useEffect, useContext } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Terminal, Shield, Cpu, Briefcase, Mail, Menu, X, Zap } from 'lucide-react';
import AuthContext from '../context/AuthContext';

export default function Navbar() {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user } = useContext(AuthContext);

  const navLinks = [
    { name: 'Work', path: '/work', icon: Briefcase },
    { name: 'Services', path: '/services', icon: Cpu },
    { name: 'Tasks', path: '/tasks', icon: Zap },
    // { name: 'Products', path: '/products', icon: Terminal },
    { name: 'Contact', path: '/contact', icon: Mail },
  ];

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  return (
    <header className="border-b border-slate-800 bg-slate-950/90 backdrop-blur sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link
          to="/"
          className="flex items-center gap-2 font-mono text-base sm:text-lg font-bold tracking-tight text-white hover:text-sky-400 transition"
        >
          <Terminal className="w-5 h-5 text-sky-400 shrink-0" />
          <span>AXXANOID_STUDIOS</span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive =
              link.path === '/tasks'
                ? location.pathname.startsWith('/tasks') || location.pathname.startsWith('/services/tasks')
                : link.path === '/services'
                ? location.pathname.startsWith('/services') && !location.pathname.startsWith('/services/tasks')
                : location.pathname.startsWith(link.path);
            
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`flex items-center gap-1.5 text-sm font-medium transition ${
                  isActive ? 'text-sky-400' : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{link.name}</span>
              </Link>
            );
          })}
          {user && (
            <Link
              to="/admin"
              className="flex items-center gap-1.5 text-xs font-mono px-3 py-1.5 rounded border border-slate-700 bg-slate-900 text-slate-300 hover:border-sky-500 hover:text-sky-400 transition"
            >
              <Shield className="w-3.5 h-3.5 text-sky-400" />
              <span>SYS_ADMIN</span>
            </Link>
          )}
        </nav>

        {/* Mobile Hamburger Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
          className="md:hidden p-2 rounded border border-slate-800 bg-slate-900 text-slate-300 hover:text-white hover:border-slate-700 transition cursor-pointer"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Dropdown Menu */}
      {mobileOpen && (
        <nav className="md:hidden border-t border-slate-800 bg-slate-950 px-6 py-4 space-y-2">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive =
              link.path === '/tasks'
                ? location.pathname.startsWith('/tasks') || location.pathname.startsWith('/services/tasks')
                : link.path === '/services'
                ? location.pathname.startsWith('/services') && !location.pathname.startsWith('/services/tasks')
                : location.pathname.startsWith(link.path);
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`flex items-center gap-3 px-3 py-2.5 rounded text-sm font-medium transition ${
                  isActive
                    ? 'bg-sky-500/10 text-sky-400 border border-sky-500/30'
                    : 'text-slate-300 hover:bg-slate-900 hover:text-white border border-transparent'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{link.name}</span>
              </Link>
            );
          })}
          {user && (
            <div className="pt-2 border-t border-slate-800/80">
              <Link
                to="/admin"
                className="flex items-center justify-center gap-2 w-full px-3 py-2.5 rounded border border-slate-700 bg-slate-900 text-xs font-mono text-slate-200 hover:border-sky-500 hover:text-sky-400 transition"
              >
                <Shield className="w-4 h-4 text-sky-400" />
                <span>SYS_ADMIN</span>
              </Link>
            </div>
          )}
        </nav>
      )}
    </header>
  );
}