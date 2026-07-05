'use client';

import Link from 'next/link';
import { Trash2, Globe, FileCode, Github, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import type { ScanHistoryItem } from '@/types';
import { formatDate, getScoreColor } from '@/lib/utils';

interface ScanHistoryTableProps {
  scans: ScanHistoryItem[];
  onDelete: (scanId: string) => void;
  deletingId?: string | null;
}

const SCAN_TYPE_ICONS = {
  URL: Globe,
  CODE: FileCode,
  GITHUB: Github,
};

export function ScanHistoryTable({ scans, onDelete, deletingId }: ScanHistoryTableProps) {
  if (scans.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="text-5xl mb-4" aria-hidden="true">📋</div>
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-2">No scans yet</h3>
        <p className="text-slate-500 dark:text-slate-400 mb-4">Run your first accessibility scan to see results here.</p>
        <Link href="/scan">
          <Button>Run a Scan</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full" aria-label="Scan history">
        <thead>
          <tr className="border-b border-slate-200 dark:border-slate-700">
            <th className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider pb-3 pr-4">Target</th>
            <th className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider pb-3 pr-4">Type</th>
            <th className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider pb-3 pr-4">Score</th>
            <th className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider pb-3 pr-4">Issues</th>
            <th className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider pb-3 pr-4">Date</th>
            <th className="text-right text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider pb-3">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {scans.map((scan) => {
            const Icon = SCAN_TYPE_ICONS[scan.scanType] || FileCode;
            const target = scan.targetUrl || scan.targetRepo || 'Code Snippet';
            return (
              <tr key={scan.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group">
                <td className="py-3 pr-4">
                  <div className="flex items-center gap-2 min-w-0">
                    <Icon className="w-4 h-4 text-slate-400 flex-shrink-0" aria-hidden="true" />
                    <span className="text-sm text-slate-900 dark:text-slate-100 truncate max-w-xs" title={target}>
                      {target}
                    </span>
                  </div>
                </td>
                <td className="py-3 pr-4">
                  <Badge color="indigo">{scan.scanType}</Badge>
                </td>
                <td className="py-3 pr-4">
                  <span className={`text-sm font-bold tabular-nums ${getScoreColor(scan.score)}`}>
                    {scan.score}/100
                  </span>
                </td>
                <td className="py-3 pr-4">
                  <span className="text-sm text-slate-600 dark:text-slate-400">{scan.issueCount}</span>
                </td>
                <td className="py-3 pr-4">
                  <span className="text-sm text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    {formatDate(scan.createdAt)}
                  </span>
                </td>
                <td className="py-3 text-right">
                  <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Link href={`/results/${scan.id}`}>
                      <Button variant="ghost" size="sm" aria-label={`View results for ${target}`}>
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        View
                      </Button>
                    </Link>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onDelete(scan.id)}
                      loading={deletingId === scan.id}
                      aria-label={`Delete scan for ${target}`}
                      className="text-danger-600 hover:text-danger-700 hover:bg-danger-50 dark:hover:bg-danger-950"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </Button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
