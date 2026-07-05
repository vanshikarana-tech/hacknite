import axios from 'axios';
import { ScanResult, ScanHistoryItem, FixResult, ChatMessage } from '@/types';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export const api = axios.create({
  baseURL: BASE_URL,
  timeout: 60000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token from localStorage if present
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('accessToken');
      window.location.href = '/auth/login?reason=session_expired';
    }
    return Promise.reject(error);
  }
);

export async function scanUrl(url: string): Promise<ScanResult> {
  const { data } = await api.post<ScanResult>('/scan/url', { url });
  return data;
}

export async function scanCode(code: string): Promise<ScanResult> {
  const { data } = await api.post<ScanResult>('/scan/code', { code });
  return data;
}

export async function scanGithub(repoUrl: string): Promise<ScanResult> {
  const { data } = await api.post<ScanResult>('/scan/github', { repoUrl });
  return data;
}

export async function generateFix(issueId: string, codeContext: string): Promise<FixResult> {
  const { data } = await api.post<FixResult>(`/fix/${issueId}`, { codeContext });
  return data;
}

export async function applyFix(issueId: string, fixedCode: string): Promise<void> {
  await api.post(`/fix/${issueId}/apply`, { fixedCode });
}

export async function sendChatMessage(
  message: string,
  history: ChatMessage[],
  issueId?: string,
  scanId?: string,
): Promise<string> {
  const { data } = await api.post<{ response: string }>('/chat', {
    message, history, issueId, scanId,
  });
  return data.response;
}

export async function getHistory(page = 1, search = ''): Promise<{
  scans: ScanHistoryItem[];
  total: number;
  page: number;
  pages: number;
}> {
  const { data } = await api.get('/history', { params: { page, search } });
  return data;
}

export async function getScan(scanId: string): Promise<ScanResult & { scanType: string; targetUrl?: string; targetRepo?: string }> {
  const { data } = await api.get(`/history/${scanId}`);
  return data;
}

export async function deleteScan(scanId: string): Promise<void> {
  await api.delete(`/history/${scanId}`);
}

export function getExportUrl(scanId: string, format: 'pdf' | 'json' | 'csv' | 'markdown'): string {
  return `${BASE_URL}/export/${scanId}/${format}`;
}

export async function loginUser(email: string, password: string): Promise<{ token: string; user: { id: string; email: string; name?: string } }> {
  const { data } = await api.post('/auth/login', { email, password });
  return data;
}

export async function registerUser(email: string, password: string, name?: string): Promise<{ token: string; user: { id: string; email: string; name?: string } }> {
  const { data } = await api.post('/auth/register', { email, password, name });
  return data;
}
