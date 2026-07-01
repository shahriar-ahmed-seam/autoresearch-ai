'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import toast from 'react-hot-toast';
import {
  PlusCircle, Clock, CheckCircle, XCircle, Loader2, FileText,
  ChevronRight, Trash2, Search as SearchIcon, Sparkles, TrendingUp,
} from 'lucide-react';

const statusConfig: Record<string, { icon: typeof CheckCircle; color: string; label: string; dot: string }> = {
  completed: { icon: CheckCircle, color: 'text-emerald-400', label: 'Completed', dot: 'bg-emerald-400' },
  running: { icon: Loader2, color: 'text-brand-400 animate-spin', label: 'Running', dot: 'bg-brand-400' },
  failed: { icon: XCircle, color: 'text-red-400', label: 'Failed', dot: 'bg-red-400' },
  pending: { icon: Clock, color: 'text-yellow-400', label: 'Pending', dot: 'bg-yellow-400' },
};

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) router.push('/login');
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user) {
      api.research
        .list()
        .then(({ jobs }) => setJobs(jobs))
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [user]);

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm('Delete this report permanently? This cannot be undone.')) return;
    setDeletingId(id);
    try {
      await api.research.remove(id);
      setJobs((prev) => prev.filter((j) => j.id !== id));
      toast.success('Report deleted');
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete');
    } finally {
      setDeletingId(null);
    }
  };

  if (authLoading || !user) return null;

  const filtered = jobs.filter(
    (j) =>
      !search ||
      (j.report?.title || j.query).toLowerCase().includes(search.toLowerCase())
  );

  const stats = [
    { label: 'Completed reports', value: jobs.filter((j) => j.status === 'completed').length, icon: CheckCircle },
    { label: 'In progress', value: jobs.filter((j) => j.status === 'running' || j.status === 'pending').length, icon: TrendingUp },
    { label: 'Credits remaining', value: user.credits, icon: Sparkles },
  ];

  return (
    <div className="min-h-screen pt-24 pb-16 px-4">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 animate-fade-in">
          <div>
            <h1 className="text-3xl font-bold">Dashboard</h1>
            <p className="text-white/40 mt-1">Welcome back, {user.name || user.email.split('@')[0]}</p>
          </div>
          <Link
            href="/research"
            className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-semibold transition-all hover:shadow-lg hover:shadow-brand-500/25"
          >
            <PlusCircle className="w-5 h-5" />
            New Research
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          {stats.map(({ label, value, icon: Icon }) => (
            <div key={label} className="glass-card glass-card-hover rounded-2xl p-5 flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-brand-500/10 border border-brand-400/15 flex items-center justify-center flex-shrink-0">
                <Icon className="w-5 h-5 text-brand-400" />
              </div>
              <div>
                <div className="text-2xl font-bold tabular-nums">{value}</div>
                <div className="text-white/40 text-xs">{label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Jobs list */}
        <div className="glass-card rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between gap-4">
            <h2 className="font-semibold text-lg whitespace-nowrap">Research History</h2>
            {jobs.length > 0 && (
              <div className="relative max-w-xs w-full">
                <SearchIcon className="absolute left-3 top-2.5 w-4 h-4 text-white/25" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search reports..."
                  className="w-full pl-9 pr-3 py-2 rounded-lg bg-surface-700 border border-white/10 text-sm text-white placeholder-white/25 focus:outline-none focus:border-brand-400/40 transition-colors"
                />
              </div>
            )}
          </div>

          {loading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 shimmer rounded-xl" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-16 text-center">
              <FileText className="w-12 h-12 text-white/10 mx-auto mb-4" />
              <p className="text-white/30 text-lg">{search ? 'No matching reports' : 'No research yet'}</p>
              <p className="text-white/20 text-sm mt-1">
                {search ? 'Try a different search term.' : 'Start your first research to see it here.'}
              </p>
              {!search && (
                <Link
                  href="/research"
                  className="inline-flex items-center gap-2 mt-6 px-5 py-2.5 rounded-xl bg-brand-500/20 border border-brand-400/20 text-brand-400 hover:bg-brand-500/30 transition-all text-sm font-medium"
                >
                  <PlusCircle className="w-4 h-4" /> Start Research
                </Link>
              )}
            </div>
          ) : (
            <div className="divide-y divide-white/5">
              {filtered.map((job) => {
                const s = statusConfig[job.status] || statusConfig.pending;
                const Icon = s.icon;
                return (
                  <Link
                    key={job.id}
                    href={`/research/${job.id}`}
                    className="flex items-center gap-4 px-6 py-4 hover:bg-white/[0.03] transition-colors group"
                  >
                    <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center">
                      <FileText className="w-5 h-5 text-white/30" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{job.report?.title || job.query}</p>
                      <p className="text-white/30 text-sm mt-0.5">
                        {new Date(job.createdAt).toLocaleDateString(undefined, {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </p>
                    </div>
                    <div className={`hidden sm:flex items-center gap-1.5 text-sm ${s.color}`}>
                      <Icon className="w-4 h-4" />
                      <span>{s.label}</span>
                    </div>
                    <button
                      onClick={(e) => handleDelete(e, job.id)}
                      disabled={deletingId === job.id}
                      title="Delete report"
                      className="p-2 rounded-lg text-white/25 hover:text-red-400 hover:bg-red-500/10 transition-all opacity-0 group-hover:opacity-100"
                    >
                      {deletingId === job.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </button>
                    <ChevronRight className="w-4 h-4 text-white/20 group-hover:text-white/40 transition-colors" />
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
