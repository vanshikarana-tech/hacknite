'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Globe, FileCode, Github, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import { scanUrl, scanCode, scanGithub } from '@/lib/api';

type Tab = 'url' | 'code' | 'github';

export function ScanForm() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>('url');
  const [url, setUrl] = useState('');
  const [code, setCode] = useState('');
  const [repoUrl, setRepoUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const validate = (): boolean => {
    setError('');
    if (activeTab === 'url') {
      if (!url) return setError('Please enter a URL'), false;
      if (!url.startsWith('http://') && !url.startsWith('https://')) {
        return setError('URL must start with http:// or https://'), false;
      }
    }
    if (activeTab === 'code') {
      if (!code.trim()) return setError('Please enter some code to analyze'), false;
      if (new Blob([code]).size > 500 * 1024) return setError('Code exceeds 500 KB limit'), false;
    }
    if (activeTab === 'github') {
      if (!repoUrl) return setError('Please enter a GitHub repository URL'), false;
      if (!repoUrl.includes('github.com')) return setError('Must be a valid GitHub repository URL'), false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setError('');
    try {
      let result;
      if (activeTab === 'url') result = await scanUrl(url);
      else if (activeTab === 'code') result = await scanCode(code);
      else result = await scanGithub(repoUrl);
      router.push(`/results/${result.scanId}`);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      setError(msg || 'Scan failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const tabs: { id: Tab; label: string; icon: typeof Globe }[] = [
    { id: 'url', label: 'URL', icon: Globe },
    { id: 'code', label: 'Code Snippet', icon: FileCode },
    { id: 'github', label: 'GitHub Repo', icon: Github },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-4" aria-label="Accessibility scan form">
      <div className="flex rounded-lg border border-slate-200 dark:border-slate-700 p-1 bg-slate-50 dark:bg-slate-900" role="tablist" aria-label="Scan type">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={activeTab === id}
            aria-controls={`panel-${id}`}
            onClick={() => { setActiveTab(id); setError(''); }}
            className={cn(
              'flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-md text-sm font-medium transition-all duration-150',
              activeTab === id
                ? 'bg-white dark:bg-slate-800 text-primary-600 dark:text-primary-400 shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
            )}
          >
            <Icon className="w-4 h-4" aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      <div id={`panel-${activeTab}`} role="tabpanel" className="space-y-3">
        {activeTab === 'url' && (
          <div>
            <label htmlFor="url-input" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Website URL
            </label>
            <input
              id="url-input"
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com"
              className="input-field"
              aria-describedby={error ? 'scan-error' : undefined}
              autoFocus
            />
          </div>
        )}

        {activeTab === 'code' && (
          <div>
            <label htmlFor="code-input" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              HTML / JSX / TSX Code <span className="text-slate-400 font-normal">(max 500 KB)</span>
            </label>
            <textarea
              id="code-input"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder={'<html lang="en">\n  <body>\n    <!-- Paste your code here -->\n  </body>\n</html>'}
              className="input-field font-mono text-xs min-h-[200px] resize-y"
              aria-describedby={error ? 'scan-error' : undefined}
              spellCheck={false}
              autoFocus
            />
          </div>
        )}

        {activeTab === 'github' && (
          <div>
            <label htmlFor="github-input" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              GitHub Repository URL
            </label>
            <input
              id="github-input"
              type="url"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              placeholder="https://github.com/owner/repository"
              className="input-field"
              aria-describedby={error ? 'scan-error' : undefined}
              autoFocus
            />
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Scans .html, .jsx, .tsx, and .js files. Max 200 files.
            </p>
          </div>
        )}
      </div>

      {error && (
        <p id="scan-error" role="alert" className="text-sm text-danger-600 dark:text-danger-400 flex items-center gap-1">
          <span aria-hidden="true">⚠</span> {error}
        </p>
      )}

      <Button type="submit" size="lg" loading={loading} className="w-full">
        {loading ? 'Analyzing...' : 'Run Accessibility Scan'}
        {!loading && <span aria-hidden="true">→</span>}
      </Button>
    </form>
  );
}
