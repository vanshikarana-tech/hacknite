'use client';

import { useEffect, useRef, useState } from 'react';
import { X, AlertCircle } from 'lucide-react';
import type { Issue } from '@/types';
import { Button } from '@/components/ui/Button';

interface DomInspectorProps {
  targetUrl: string;
  issues: Issue[];
  onIssueClick?: (issue: Issue) => void;
}

const SEVERITY_COLORS: Record<string, string> = {
  critical: '#dc2626',
  high: '#ea580c',
  medium: '#d97706',
  low: '#2563eb',
};

export function DomInspector({ targetUrl, issues, onIssueClick }: DomInspectorProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!loaded || !iframeRef.current) return;
    const iframe = iframeRef.current;
    try {
      const doc = iframe.contentDocument;
      if (!doc) return;

      issues.forEach((issue) => {
        if (!issue.selector) return;
        try {
          const elements = doc.querySelectorAll(issue.selector);
          elements.forEach((el) => {
            const htmlEl = el as HTMLElement;
            const original = htmlEl.style.outline;
            htmlEl.style.outline = `3px solid ${SEVERITY_COLORS[issue.severity] || '#2563eb'}`;
            htmlEl.style.outlineOffset = '2px';
            htmlEl.title = `[${issue.severity.toUpperCase()}] WCAG ${issue.wcagCriterion}: ${issue.description}`;
            htmlEl.style.cursor = 'pointer';
            htmlEl.addEventListener('click', (e) => {
              e.preventDefault();
              e.stopPropagation();
              onIssueClick?.(issue);
            });
            return () => { htmlEl.style.outline = original; };
          });
        } catch {
          // Selector may be invalid or not found
        }
      });
    } catch {
      // Cross-origin access blocked
    }
  }, [loaded, issues, onIssueClick]);

  return (
    <div className="space-y-3" aria-label="DOM Inspector">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Live DOM Inspector</h3>
        <div className="flex items-center gap-3">
          {Object.entries(SEVERITY_COLORS).map(([severity, color]) => (
            <div key={severity} className="flex items-center gap-1 text-xs text-slate-500">
              <span className="w-3 h-3 rounded-sm" style={{ background: color }} aria-hidden="true" />
              {severity}
            </div>
          ))}
        </div>
      </div>

      {error ? (
        <div className="flex items-center gap-2 p-4 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-sm">
          <AlertCircle className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
          <p>Unable to load the page in the inspector. The site may block embedding.</p>
        </div>
      ) : (
        <div className="relative rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden" style={{ height: '500px' }}>
          {!loaded && (
            <div className="absolute inset-0 flex items-center justify-center bg-slate-50 dark:bg-slate-900 z-10">
              <div className="text-center">
                <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" aria-hidden="true" />
                <p className="text-sm text-slate-500">Loading page...</p>
              </div>
            </div>
          )}
          <iframe
            ref={iframeRef}
            src={targetUrl}
            title={`DOM Inspector: ${targetUrl}`}
            className="w-full h-full"
            onLoad={() => setLoaded(true)}
            onError={() => setError(true)}
            sandbox="allow-scripts allow-same-origin"
          />
        </div>
      )}
    </div>
  );
}
