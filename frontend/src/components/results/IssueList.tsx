'use client';

import { useState } from 'react';
import { Filter, ChevronDown } from 'lucide-react';
import { IssueCard } from './IssueCard';
import type { Issue, Severity } from '@/types';

interface IssueListProps {
  issues: Issue[];
  onFix?: (issue: Issue) => void;
  onChat?: (issue: Issue) => void;
  onHighlight?: (issue: Issue) => void;
}

const SEVERITY_ORDER: Severity[] = ['critical', 'high', 'medium', 'low'];

export function IssueList({ issues, onFix, onChat, onHighlight }: IssueListProps) {
  const [filterSeverity, setFilterSeverity] = useState<Severity | 'all'>('all');
  const [filterPrinciple, setFilterPrinciple] = useState<string>('all');

  const filtered = issues
    .filter((i) => filterSeverity === 'all' || i.severity === filterSeverity)
    .filter((i) => filterPrinciple === 'all' || i.principle === filterPrinciple)
    .sort((a, b) => SEVERITY_ORDER.indexOf(a.severity) - SEVERITY_ORDER.indexOf(b.severity));

  const counts = {
    critical: issues.filter((i) => i.severity === 'critical').length,
    high: issues.filter((i) => i.severity === 'high').length,
    medium: issues.filter((i) => i.severity === 'medium').length,
    low: issues.filter((i) => i.severity === 'low').length,
  };

  return (
    <section aria-label="Issue list">
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-4">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-500" aria-hidden="true" />
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Filter by:</span>
        </div>

        <div className="flex flex-wrap gap-2">
          <div className="relative">
            <select
              value={filterSeverity}
              onChange={(e) => setFilterSeverity(e.target.value as Severity | 'all')}
              className="pl-3 pr-8 py-1.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 appearance-none focus:outline-none focus:ring-2 focus:ring-primary-500"
              aria-label="Filter by severity"
            >
              <option value="all">All Severities ({issues.length})</option>
              <option value="critical">Critical ({counts.critical})</option>
              <option value="high">High ({counts.high})</option>
              <option value="medium">Medium ({counts.medium})</option>
              <option value="low">Low ({counts.low})</option>
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" aria-hidden="true" />
          </div>

          <div className="relative">
            <select
              value={filterPrinciple}
              onChange={(e) => setFilterPrinciple(e.target.value)}
              className="pl-3 pr-8 py-1.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 appearance-none focus:outline-none focus:ring-2 focus:ring-primary-500"
              aria-label="Filter by WCAG principle"
            >
              <option value="all">All Principles</option>
              <option value="perceivable">Perceivable</option>
              <option value="operable">Operable</option>
              <option value="understandable">Understandable</option>
              <option value="robust">Robust</option>
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" aria-hidden="true" />
          </div>
        </div>

        <span className="ml-auto text-sm text-slate-500 dark:text-slate-400" aria-live="polite">
          Showing {filtered.length} of {issues.length} issues
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-12 text-slate-500 dark:text-slate-400">
          <p className="text-4xl mb-2" aria-hidden="true">🎉</p>
          <p className="font-medium">No issues found for this filter</p>
          <p className="text-sm mt-1">Try adjusting the filters or celebrate if all are resolved!</p>
        </div>
      ) : (
        <ul className="space-y-3" aria-label={`${filtered.length} accessibility issues`}>
          {filtered.map((issue) => (
            <li key={issue.id}>
              <IssueCard
                issue={issue}
                onFix={onFix}
                onChat={onChat}
                onHighlight={onHighlight}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
