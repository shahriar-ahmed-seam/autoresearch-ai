'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Logo } from './Logo';
import { LogOut, LayoutDashboard, PlusCircle, Sparkles } from 'lucide-react';
import clsx from 'clsx';

export function Navbar() {
  const { user, logout, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  const navLink = (href: string, label: string) => (
    <Link
      href={href}
      className={clsx(
        'px-3 py-2 rounded-lg text-sm font-medium transition-colors',
        pathname === href ? 'text-white' : 'text-white/50 hover:text-white'
      )}
    >
      {label}
    </Link>
  );

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-card border-x-0 border-t-0 border-b border-white/[0.06]">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="group">
          <span className="transition-transform group-hover:scale-[1.03] inline-block">
            <Logo />
          </span>
        </Link>

        <div className="flex items-center gap-2">
          {loading ? (
            <div className="w-24 h-8 shimmer rounded-lg" />
          ) : user ? (
            <>
              <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-brand-500/10 border border-brand-400/20 text-sm mr-1">
                <Sparkles className="w-3.5 h-3.5 text-brand-400" />
                <span className="text-brand-400 font-semibold tabular-nums">{user.credits}</span>
                <span className="text-white/40">credits</span>
              </div>

              <Link
                href="/dashboard"
                className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-white/60 hover:text-white hover:bg-white/5 transition-all"
              >
                <LayoutDashboard className="w-4 h-4" />
                Dashboard
              </Link>

              <Link
                href="/research"
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm bg-brand-500 hover:bg-brand-600 text-white font-medium transition-all hover:shadow-lg hover:shadow-brand-500/25"
              >
                <PlusCircle className="w-4 h-4" />
                <span className="hidden xs:inline">New Research</span>
                <span className="xs:hidden">New</span>
              </Link>

              <button
                onClick={handleLogout}
                title="Sign out"
                className="p-2 rounded-lg text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-all"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              {navLink('/pricing', 'Pricing')}
              <Link href="/login" className="px-3 py-2 text-sm text-white/60 hover:text-white transition-colors">
                Sign in
              </Link>
              <Link
                href="/register"
                className="px-4 py-2 rounded-lg text-sm bg-brand-500 hover:bg-brand-600 text-white font-medium transition-all hover:shadow-lg hover:shadow-brand-500/25"
              >
                Get started free
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
