'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Logo } from '@/components/Logo';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Sparkles } from 'lucide-react';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      await register(email, password, name);
      toast.success('Account created! You have 10 free credits 🎉');
      router.push('/research');
    } catch (err: any) {
      toast.error(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-16 flex items-center justify-center px-4">
      <div className="w-full max-w-md animate-fade-in">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-6">
            <Logo size="lg" withText={false} />
          </div>
          <h1 className="text-3xl font-bold">Create your account</h1>
          <p className="text-white/40 mt-2">Start with 10 free research credits</p>
        </div>

        <div className="glass-card rounded-2xl p-8">
          {/* Free credits badge */}
          <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-brand-500/10 border border-brand-400/20 mb-6">
            <Sparkles className="w-4 h-4 text-brand-400" />
            <span className="text-sm text-brand-400 font-medium">10 free credits when you sign up</span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-white/60 mb-2">Name (optional)</label>
              <input
                type="text" value={name} onChange={e => setName(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-surface-700 border border-white/10 text-white placeholder-white/20 focus:outline-none focus:border-brand-400/50 transition-colors"
                placeholder="Your name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-white/60 mb-2">Email</label>
              <input
                type="email" value={email} onChange={e => setEmail(e.target.value)} required
                className="w-full px-4 py-3 rounded-xl bg-surface-700 border border-white/10 text-white placeholder-white/20 focus:outline-none focus:border-brand-400/50 transition-colors"
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-white/60 mb-2">Password</label>
              <div className="relative">
                <input
                  type={show ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} required
                  className="w-full px-4 py-3 pr-12 rounded-xl bg-surface-700 border border-white/10 text-white placeholder-white/20 focus:outline-none focus:border-brand-400/50 transition-colors"
                  placeholder="Min. 6 characters"
                />
                <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-3.5 text-white/30 hover:text-white/60 transition-colors">
                  {show ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-brand-500 to-purple-600 hover:from-brand-600 hover:to-purple-700 text-white font-semibold transition-all hover:shadow-lg hover:shadow-brand-500/25 disabled:opacity-50">
              {loading ? 'Creating account...' : 'Create Free Account'}
            </button>
          </form>
          <p className="text-center text-white/40 text-sm mt-6">
            Already have an account?{' '}
            <Link href="/login" className="text-brand-400 hover:underline font-medium">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
