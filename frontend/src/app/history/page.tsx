'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { ScanHistoryTable } from '@/components/history/ScanHistoryTable';
import { HistorySkeleton } from '@/components/ui/Skeleton';
import { Button } from '@/components/ui/Button';
import { getHistory, deleteScan } from '@/lib/api';
import { isAuthenticated } from '@/lib/auth';
import type { ScanHistoryItem } from '@/types';

export default function HistoryPage() {
  const router = useRouter();
  const [scans, setScans] = useState<ScanHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/auth/login?reason=auth_required');
    }
  }, [router]);

  useEffect(() => {
    setLoading(true);
    getHistory(page, search)
      .then((data) => {
        setScans(data.scans);
        setTotalPages(data.pages);
        setTotal(data.total);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [page, search]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput);
  };

  const handleDelete = async (scanId: string) => {
    if (!confirm('Delete this scan and all its issues? This cannot be undone.')) return;
    setDeletingId(scanId);
    try {
      await deleteScan(scanId);
      setScans((prev) => prev.filter((s) => s.id !== scanId));
      setTotal((prev) => prev - 1);
    } catch {
      alert('Failed to delete scan.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Scan History</h1>
            <p className="text-slate-600 dark:text-slate-400 mt-1">
              {total > 0 ? `${total} scan${total !== 1 ? 's' : ''} total` : 'No scans yet'}
            </p>
          </div>

          <form onSubmit={handleSearch} className="flex gap-2" role="search">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" aria-hidden="true" />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by URL or repo..."
                className="input-field pl-9 w-64"
                aria-label="Search scans"
              />
            </div>
            <Button type="submit" variant="secondary" size="md">Search</Button>
          </form>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
          {loading ? (
            <HistorySkeleton />
          ) : (
            <ScanHistoryTable scans={scans} onDelete={handleDelete} deletingId={deletingId} />
          )}
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 mt-6" aria-label="Pagination">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              aria-label="Previous page"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              Previous
            </Button>
            <span className="text-sm text-slate-600 dark:text-slate-400" aria-current="page">
              Page {page} of {totalPages}
            </span>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              aria-label="Next page"
            >
              Next
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
