'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { ArrowLeft, AlertTriangle, MessageSquare } from 'lucide-react';
import Link from 'next/link';
import { ScoreGauge } from '@/components/results/ScoreGauge';
import { PrincipleBreakdown } from '@/components/results/PrincipleBreakdown';
import { IssueList } from '@/components/results/IssueList';
import { ExportMenu } from '@/components/results/ExportMenu';
import { DiffViewer } from '@/components/results/DiffViewer';
import { DomInspector } from '@/components/results/DomInspector';
import { ChatAssistant } from '@/components/chat/ChatAssistant';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { ScanResultSkeleton } from '@/components/ui/Skeleton';
import { getScan, generateFix } from '@/lib/api';
import type { Issue, FixResult } from '@/types';

export default function ResultsPage() {
  const { scanId } = useParams<{ scanId: string }>();
  const [scan, setScan] = useState<Awaited<ReturnType<typeof getScan>> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [issues, setIssues] = useState<Issue[]>([]);
  const [activeFix, setActiveFix] = useState<FixResult | null>(null);
  const [fixLoading, setFixLoading] = useState<string | null>(null);
  const [chatIssue, setChatIssue] = useState<Issue | undefined>(undefined);
  const [showChat, setShowChat] = useState(false);
  const [showDom, setShowDom] = useState(false);

  useEffect(() => {
    if (!scanId) return;
    getScan(scanId)
      .then((data) => { setScan(data); setIssues(data.issues); })
      .catch(() => setError('Scan not found or you do not have access to it.'))
      .finally(() => setLoading(false));
  }, [scanId]);

  const handleFix = async (issue: Issue) => {
    setFixLoading(issue.id);
    try {
      const codeContext = issue.selector || issue.description;
      const result = await generateFix(issue.id, codeContext);
      setActiveFix(result);
    } catch {
      alert('Failed to generate fix. Please try again.');
    } finally {
      setFixLoading(null);
    }
  };

  const handleFixApplied = (issueId: string, fixedCode: string) => {
    setIssues((prev) => prev.map((i) => i.id === issueId ? { ...i, resolved: true, appliedFix: fixedCode } : i));
    setActiveFix(null);
  };

  const handleChat = (issue: Issue) => {
    setChatIssue(issue);
    setShowChat(true);
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <ScanResultSkeleton />
      </div>
    );
  }

  if (error || !scan) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <AlertTriangle className="w-12 h-12 text-danger-500 mx-auto mb-4" aria-hidden="true" />
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Scan not found</h1>
        <p className="text-slate-600 dark:text-slate-400 mb-6">{error}</p>
        <Link href="/scan"><Button>Run a New Scan</Button></Link>
      </div>
    );
  }

  const target = scan.targetUrl || scan.targetRepo || 'Code Snippet';
  const resolvedCount = issues.filter((i) => i.resolved).length;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <Link href="/scan" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 transition-colors">
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to Scanner
          </Link>
          <div className="sm:ml-auto flex items-center gap-2">
            {scan.scanType === 'URL' && scan.domSnapshot && (
              <Button variant="secondary" size="sm" onClick={() => setShowDom(true)}>
                DOM Inspector
              </Button>
            )}
            <Button variant="secondary" size="sm" onClick={() => setShowChat(true)}>
              <MessageSquare className="w-4 h-4" aria-hidden="true" />
              AI Chat
            </Button>
            <ExportMenu scanId={scanId} />
          </div>
        </div>

        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white truncate">{target}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {issues.length} issues · {resolvedCount} resolved · {scan.scanType} scan
            {scan.truncated && ' · Truncated to 200 files'}
          </p>
        </div>

        {/* Score + Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6 flex items-center justify-center">
            <ScoreGauge score={scan.score} />
          </div>
          <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
            <PrincipleBreakdown principles={scan.principles} />
          </div>
        </div>

        {/* Issues */}
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-4">
            Accessibility Issues
          </h2>
          <IssueList
            issues={issues}
            onFix={handleFix}
            onChat={handleChat}
          />
        </div>
      </div>

      {/* Fix Modal */}
      <Modal isOpen={!!activeFix} onClose={() => setActiveFix(null)} title="AI-Generated Fix" size="xl">
        {activeFix && (
          <DiffViewer
            fix={activeFix}
            onApplied={handleFixApplied}
            onDiscard={() => setActiveFix(null)}
          />
        )}
      </Modal>

      {/* Chat Panel */}
      <Modal isOpen={showChat} onClose={() => setShowChat(false)} title="" size="md" className="h-[600px] flex flex-col p-0 overflow-hidden">
        <div className="flex-1 overflow-hidden -m-6" style={{ height: '550px' }}>
          <ChatAssistant issue={chatIssue} scanId={scanId} onClose={() => setShowChat(false)} />
        </div>
      </Modal>

      {/* DOM Inspector Modal */}
      {scan.targetUrl && (
        <Modal isOpen={showDom} onClose={() => setShowDom(false)} title="DOM Inspector" size="full">
          <DomInspector
            targetUrl={scan.targetUrl}
            issues={issues}
            onIssueClick={(issue) => { setShowDom(false); setTimeout(() => { handleChat(issue); }, 300); }}
          />
        </Modal>
      )}
    </div>
  );
}
