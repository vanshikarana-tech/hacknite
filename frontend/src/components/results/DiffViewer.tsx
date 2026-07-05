'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import type { FixResult } from '@/types';
import { applyFix } from '@/lib/api';

const DiffEditor = dynamic(
  () => import('@monaco-editor/react').then((m) => m.DiffEditor),
  { ssr: false, loading: () => <div className="h-64 bg-slate-100 dark:bg-slate-800 animate-pulse rounded" aria-label="Loading code editor" /> }
);

interface DiffViewerProps {
  fix: FixResult;
  onApplied: (issueId: string, fixedCode: string) => void;
  onDiscard: () => void;
}

export function DiffViewer({ fix, onApplied, onDiscard }: DiffViewerProps) {
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState('');

  const handleApply = async () => {
    setApplying(true);
    setError('');
    try {
      await applyFix(fix.issueId, fix.fixedCode);
      onApplied(fix.issueId, fix.fixedCode);
    } catch {
      setError('Failed to apply fix. Please try again.');
    } finally {
      setApplying(false);
    }
  };

  const language = fix.originalCode.includes('jsx') || fix.originalCode.includes('tsx') ? 'typescript' : 'html';

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-slate-900 dark:text-slate-100">
            AI Fix — WCAG {fix.wcagCriterion} ({fix.wcagName})
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Review changes before applying. Left: original · Right: fixed
          </p>
        </div>
      </div>

      <div className="border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden" role="region" aria-label="Code diff viewer">
        <DiffEditor
          height="400px"
          original={fix.originalCode}
          modified={fix.fixedCode}
          language={language}
          options={{
            readOnly: true,
            minimap: { enabled: false },
            wordWrap: 'on',
            fontSize: 13,
            renderSideBySide: true,
            scrollBeyondLastLine: false,
          }}
          theme="vs-dark"
        />
      </div>

      {error && (
        <p role="alert" className="text-sm text-danger-600 dark:text-danger-400">{error}</p>
      )}

      <div className="flex items-center gap-3 pt-2">
        <Button variant="primary" onClick={handleApply} loading={applying}>
          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
          Apply Fix
        </Button>
        <Button variant="secondary" onClick={onDiscard}>
          <X className="w-4 h-4" aria-hidden="true" />
          Discard
        </Button>
        <p className="text-xs text-slate-500 dark:text-slate-400 ml-auto">
          Marking as resolved in your session
        </p>
      </div>
    </div>
  );
}
