'use client';

import { useState } from 'react';
import { Download, ChevronDown, FileText, FileJson, Table, FileCode } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { getExportUrl } from '@/lib/api';
import { getToken } from '@/lib/auth';

interface ExportMenuProps {
  scanId: string;
}

const FORMATS = [
  { id: 'pdf', label: 'PDF Report', icon: FileText, description: 'Full visual report with charts' },
  { id: 'json', label: 'JSON Data', icon: FileJson, description: 'Structured data for automation' },
  { id: 'csv', label: 'CSV Spreadsheet', icon: Table, description: 'One row per issue' },
  { id: 'markdown', label: 'Markdown', icon: FileCode, description: 'Ready for GitHub issues/PRs' },
] as const;

export function ExportMenu({ scanId }: ExportMenuProps) {
  const [open, setOpen] = useState(false);
  const [downloading, setDownloading] = useState<string | null>(null);

  const handleExport = async (format: string) => {
    setDownloading(format);
    setOpen(false);
    try {
      const url = getExportUrl(scanId, format as 'pdf' | 'json' | 'csv' | 'markdown');
      const token = getToken();
      const response = await fetch(url, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (!response.ok) throw new Error('Export failed');

      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = objectUrl;
      a.download = `accessibility-report-${scanId.slice(0, 8)}.${format === 'markdown' ? 'md' : format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(objectUrl);
    } catch {
      // Export errors are silently handled — user can retry
    } finally {
      setDownloading(null);
    }
  };

  return (
    <div className="relative">
      <Button
        variant="secondary"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-haspopup="menu"
        loading={!!downloading}
      >
        <Download className="w-4 h-4" aria-hidden="true" />
        Export
        <ChevronDown className="w-3 h-3 ml-1" aria-hidden="true" />
      </Button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} aria-hidden="true" />
          <div
            role="menu"
            aria-label="Export format options"
            className="absolute right-0 top-full mt-1 w-56 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-lg z-20 overflow-hidden animate-slide-up"
          >
            <div className="p-1">
              {FORMATS.map(({ id, label, icon: Icon, description }) => (
                <button
                  key={id}
                  role="menuitem"
                  onClick={() => handleExport(id)}
                  className="w-full flex items-start gap-3 px-3 py-2.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors text-left"
                >
                  <Icon className="w-4 h-4 text-slate-500 mt-0.5 flex-shrink-0" aria-hidden="true" />
                  <div>
                    <div className="text-sm font-medium text-slate-900 dark:text-slate-100">{label}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{description}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
