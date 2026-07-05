'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Accessibility, History, LogIn, LogOut, ScanLine, Menu, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { getToken, removeToken } from '@/lib/auth';
import { cn } from '@/lib/utils';

export function Navbar() {
  const pathname = usePathname();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setIsAuthenticated(!!getToken());
  }, [pathname]);

  const handleLogout = () => {
    removeToken();
    setIsAuthenticated(false);
    window.location.href = '/';
  };

  const navLinks = [
    { href: '/scan', label: 'Scan', icon: ScanLine },
    ...(isAuthenticated ? [{ href: '/history', label: 'History', icon: History }] : []),
  ];

  return (
    <nav className="sticky top-0 z-40 w-full border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2 font-bold text-xl" aria-label="AccessAI home">
            <Accessibility className="w-6 h-6 text-primary-600" aria-hidden="true" />
            <span className="hidden sm:block gradient-text">AccessAI</span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className={cn(
                  'flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-150',
                  pathname.startsWith(href)
                    ? 'bg-primary-50 dark:bg-primary-950 text-primary-600 dark:text-primary-400'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100'
                )}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
                {label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            {isAuthenticated ? (
              <Button variant="ghost" size="sm" onClick={handleLogout} className="hidden md:flex">
                <LogOut className="w-4 h-4" aria-hidden="true" />
                Sign Out
              </Button>
            ) : (
              <Link href="/auth/login" className="hidden md:block">
                <Button variant="primary" size="sm">
                  <LogIn className="w-4 h-4" aria-hidden="true" />
                  Sign In
                </Button>
              </Link>
            )}
            <button
              className="md:hidden p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="md:hidden py-3 border-t border-slate-200 dark:border-slate-700 space-y-1">
            {navLinks.map(({ href, label, icon: Icon }) => (
              <Link key={href} href={href} className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800" onClick={() => setMenuOpen(false)}>
                <Icon className="w-4 h-4" aria-hidden="true" />
                {label}
              </Link>
            ))}
            {isAuthenticated ? (
              <button className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800" onClick={handleLogout}>
                <LogOut className="w-4 h-4" aria-hidden="true" />Sign Out
              </button>
            ) : (
              <Link href="/auth/login" className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-primary-600 dark:text-primary-400" onClick={() => setMenuOpen(false)}>
                <LogIn className="w-4 h-4" aria-hidden="true" />Sign In
              </Link>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
