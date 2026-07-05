import Link from 'next/link';
import { Accessibility, Github } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Accessibility className="w-5 h-5 text-primary-600" aria-hidden="true" />
            <span className="font-semibold text-slate-900 dark:text-slate-100">AccessAI</span>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 text-center">
            Powered by GPT-4o. Built to make the web more accessible for everyone.
          </p>
          <div className="flex items-center gap-4">
            <Link href="/scan" className="text-sm text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 transition-colors">
              Scan
            </Link>
            <Link href="/history" className="text-sm text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 transition-colors">
              History
            </Link>
            <a
              href="https://www.w3.org/WAI/WCAG21/quickref/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
            >
              WCAG 2.1
            </a>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub repository"
              className="text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
            >
              <Github className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>
        <p className="text-center text-xs text-slate-400 dark:text-slate-600 mt-4">
          © {new Date().getFullYear()} AccessAI. WCAG validation should also include manual testing with assistive technologies.
        </p>
      </div>
    </footer>
  );
}
