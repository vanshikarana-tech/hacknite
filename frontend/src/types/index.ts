export type Severity = 'critical' | 'high' | 'medium' | 'low';
export type Principle = 'perceivable' | 'operable' | 'understandable' | 'robust';
export type ScanType = 'URL' | 'CODE' | 'GITHUB';

export interface Issue {
  id: string;
  wcagCriterion: string;
  wcagName: string;
  description: string;
  selector?: string;
  lineNumber?: number;
  severity: Severity;
  principle: Principle;
  filePath?: string;
  resolved?: boolean;
  appliedFix?: string;
}

export interface ScanResult {
  scanId: string;
  score: number;
  principles: {
    perceivable: number;
    operable: number;
    understandable: number;
    robust: number;
  };
  issues: Issue[];
  screenshotUrl?: string;
  domSnapshot?: string;
  truncated?: boolean;
  createdAt: string;
}

export interface ScanHistoryItem {
  id: string;
  scanType: ScanType;
  targetUrl?: string;
  targetRepo?: string;
  score: number;
  issueCount: number;
  createdAt: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface User {
  id: string;
  email: string;
  name?: string;
}

export interface FixResult {
  issueId: string;
  originalCode: string;
  fixedCode: string;
  wcagCriterion: string;
  wcagName: string;
}
