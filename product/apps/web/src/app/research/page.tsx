'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/lib/api';
import toast from 'react-hot-toast';
import { Search, Lightbulb } from 'lucide-react';

const examples = [
  'LLM-based cybersecurity threats in 2025',
  'Renewable energy adoption challenges in developing countries',
  'Impact of generative AI on software engineering workflows',
  'Quantum computing progress and practical applications',
  'Mental health effects of social media on Gen Z',
];

export default function NewResearchPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [format, setFormat] = useState<'APA' | 'IEEE'>('APA');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) router.push('/login');
  }, [user, authLoading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) { toast.error('Please enter a research topic'); return; }
    if (user && user.credits < 1) { toast.error('No credits left! '); return; }
    setLoading(true);
    try {
      const { jobId } = await api.research.start(query.trim(), format);
      toast.success('Research started! 🤖 Agents are working...');
      router.push(`/research/${jobId}`);
    } catch (err: any) {
      toast.error(err.message || 'Failed to start research');
      setLoading(false);
    }
  };

  if (authLoading || !user) return null;

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 flex items-center justify-center">
      <div className="w-full max-w-2xl animate-fade-in">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold mb-3">
            What do you want to <span className="gradient-text">research?</span>
          </h1>
          <p className="text-white/40">Describe your topic and 5 AI agents will do the rest</p>
        </div>

        <div className="glass-card rounded-2xl p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Main query input */}
            <div>
              <label className="block text-sm font-medium text-white/60 mb-3">Research Topic</label>
              <div className="relative">
                <Search className="absolute left-4 top-4 w-5 h-5 text-white/20" />
                <textarea
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="e.g. LLM-based cybersecurity threats in 2025..."
                  rows={4}
                  maxLength={500}
                  className="w-full pl-12 pr-4 py-4 rounded-xl bg-surface-700 border border-white/10 text-white placeholder-white/20 focus:outline-none focus:border-brand-400/50 transition-colors resize-none text-lg"
                  required
                />
              </div>
              <div className="text-right text-xs text-white/20 mt-1">{query.length}/500</div>
            </div>

            {/* Citation format */}
            <div>
              <label className="block text-sm font-medium text-white/60 mb-3">Citation Format</label>
              <div className="flex gap-3">
                {(['APA', 'IEEE'] as const).map((f) => (
                  <button key={f} type="button" onClick={() => setFormat(f)}
                    className={`flex-1 py-2.5 rounded-xl font-medium text-sm transition-all ${format === f ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/20' : 'glass-card text-white/40 hover:text-white/60'}`}>
                    {f}
                  </button>
                ))}
              </div>
            </div>

            {/* Credits warning */}
            <div className="flex items-center justify-between text-sm">
              <span className="text-white/30">Costs 1 credit per research</span>
              <span className="text-brand-400 font-medium">{user.credits} credits available</span>
            </div>

            <button type="submit" disabled={loading || !query.trim()}
              className="w-full py-4 rounded-xl bg-gradient-to-r from-brand-500 to-purple-600 hover:from-brand-600 hover:to-purple-700 text-white font-bold text-lg transition-all hover:shadow-2xl hover:shadow-brand-500/30 disabled:opacity-50 disabled:cursor-not-allowed relative overflow-hidden group">
              <span className={loading ? 'opacity-0' : ''}>🚀 Start Research</span>
              {loading && (
                <span className="absolute inset-0 flex items-center justify-center">
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                </span>
              )}
            </button>
          </form>
        </div>

        {/* Example queries */}
        <div className="mt-8">
          <div className="flex items-center gap-2 text-white/30 text-sm mb-4">
            <Lightbulb className="w-4 h-4" />
            Example topics
          </div>
          <div className="flex flex-wrap gap-2">
            {examples.map((ex) => (
              <button key={ex} onClick={() => setQuery(ex)}
                className="px-3 py-1.5 rounded-lg text-xs glass-card text-white/40 hover:text-white/70 hover:border-brand-400/20 transition-all text-left">
                {ex}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
