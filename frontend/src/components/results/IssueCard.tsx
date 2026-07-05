'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp, Wrench, ExternalLink, CheckCircle2 } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import type { Issue, Severity } from '@/types';

interface IssueCardProps {
  issue: Issue;
  onFix?: (issue: Issue) => void;
  onChat?: (issue: Issue) => void;
  onHighlight?: (issue: Issue) => void;
}

const SEVERITY_LABELS: Record<Severity, string> = {
  critical: 'Critical',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

const PRINCIPLE_COLORS: Record<string, string> = {
  perceivable: 'blue',
  operable: 'indigo',
  understandable: 'amber',
  robust: 'green',
};

export function IssueCard({ issue, onFix, onChat, onHighlight }: IssueCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <article
      className={`rounded-xl border p-4 transition-all duration-200 hover:shadow-md ${
        issue.resolved
          ? 'bg-success-50 dark:bg-success-900/10 border-success-200 dark:border-success-800 opacity-75'
          : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
      }`}
      aria-label={`Issue: ${issue.wcagName} — ${SEVERITY_LABELS[issue.severity]}`}
    >
      <div className="flex items-start gap-3">
        <div className="flex flex-col items-center gap-1 flex-shrink-0 pt-0.5">
          <Badge severity={issue.severity}>{SEVERITY_LABELS[issue.severity]}</Badge>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-mono font-bold text-slate-500 dark:text-slate-400">
                  WCAG {issue.wcagCriterion}
                </span>
                <Badge color={PRINCIPLE_COLORS[issue.principle] as 'blue' | 'indigo' | 'amber' | 'green' | 'red'}>
                  {issue.principle}
                </Badge>
                {issue.resolved && (
                  <span className="flex items-center gap-1 text-xs text-success-600 dark:text-success-400">
                    <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                    Fixed
                  </span>
                )}
              </div>
              <h4 className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">{issue.wcagName}</h4>
            </div>
            <button
              onClick={() => setExpanded(!expanded)}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 flex-shrink-0 transition-colors"
              aria-expanded={expanded}
              aria-label={expanded ? 'Collapse issue details' : 'Expand issue details'}
            >
              {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>

          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
            {issue.description}
          </p>

          {expanded && (
            <div className="mt-3 space-y-2 text-xs">
              {issue.selector && (
                <div className="flex items-start gap-2">
                  <span className="font-medium text-slate-500 dark:text-slate-400 flex-shrink-0">Selector:</span>
                  <code className="font-mono bg-slate-100 dark:bg-slate-700 px-1.5 py-0.5 rounded text-slate-800 dark:text-slate-200 break-all">
                    {issue.selector}
                  </code>
                </div>
              )}
              {issue.lineNumber && (
                <div className="flex items-center gap-2">
                  <span className="font-medium text-slate-500 dark:text-slate-400">Line:</span>
                  <code className="font-mono bg-slate-100 dark:bg-slate-700 px-1.5 py-0.5 rounded text-slate-800 dark:text-slate-200">
                    {issue.lineNumber}
                  </code>
                </div>
              )}
              {issue.filePath && (
                <div className="flex items-start gap-2">
                  <span className="font-medium text-slate-500 dark:text-slate-400 flex-shrink-0">File:</span>
                  <code className="font-mono bg-slate-100 dark:bg-slate-700 px-1.5 py-0.5 rounded text-slate-800 dark:text-slate-200 break-all">
                    {issue.filePath}
                  </code>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 mt-3 pt-3 border-t border-slate-100 dark:border-slate-700">
        {onFix && !issue.resolved && (
          <Button variant="primary" size="sm" onClick={() => onFix(issue)}>
            <Wrench className="w-3 h-3" aria-hidden="true" />
            Fix with AI
          </Button>
        )}
        {onChat && (
          <Button variant="secondary" size="sm" onClick={() => onChat(issue)}>
            Ask AI
          </Button>
        )}
        {onHighlight && issue.selector && (
          <Button variant="ghost" size="sm" onClick={() => onHighlight(issue)}>
            <ExternalLink className="w-3 h-3" aria-hidden="true" />
            Highlight
          </Button>
        )}
        <a
          href={`https://www.w3.org/WAI/WCAG21/Understanding/${issue.wcagCriterion.replace(/\./g, '')}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-primary-600 dark:text-primary-400 hover:underline ml-auto"
        >
          WCAG docs →
        </a>
      </div>
    </article>
  );
}
