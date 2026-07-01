'use client';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { Logo } from '@/components/Logo';
import {
  ArrowRight, Brain, Search, FileText, Quote, Shield, BarChart3,
  Check, Sparkles, Clock, BookOpen, Download,
} from 'lucide-react';

const agents = [
  { icon: Brain, title: 'Planner', desc: 'Decomposes your topic into structured subtopics and a tailored search strategy.', color: 'from-blue-400 to-brand-500' },
  { icon: Search, title: 'Researcher', desc: 'Pulls sources from Wikipedia, Semantic Scholar, and DuckDuckGo in parallel.', color: 'from-cyan-400 to-blue-500' },
  { icon: Shield, title: 'Critic', desc: 'Scores every source for credibility and relevance, filtering out the noise.', color: 'from-emerald-400 to-teal-500' },
  { icon: FileText, title: 'Writer', desc: 'Drafts a structured report — abstract, sections, and key takeaways.', color: 'from-purple-400 to-fuchsia-500' },
  { icon: Quote, title: 'Citation', desc: 'Formats every reference in clean APA or IEEE style, automatically.', color: 'from-pink-400 to-rose-500' },
];

const steps = [
  { n: '01', title: 'Enter your topic', desc: 'Describe what you want to research in plain English.', icon: Sparkles },
  { n: '02', title: 'Agents get to work', desc: 'Five specialized AI agents run in sequence — you watch each step live.', icon: Brain },
  { n: '03', title: 'Export your report', desc: 'Download as Markdown or PDF with full, formatted citations.', icon: Download },
];

const stats = [
  { value: '5', label: 'AI agents' },
  { value: '~90s', label: 'Avg. report time' },
  { value: '3', label: 'Source networks' },
  { value: '2', label: 'Citation styles' },
];

export default function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen pt-16">
      {/* ── Hero ── */}
      <section className="relative px-4 pt-24 pb-20 text-center overflow-hidden">
        <div className="absolute inset-0 grid-backdrop pointer-events-none" />
        <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[680px] h-[680px] rounded-full opacity-[0.12] blur-3xl bg-gradient-to-r from-brand-400 via-purple-500 to-pink-500 pointer-events-none animate-float" />

        <div className="relative max-w-4xl mx-auto animate-fade-in">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card text-sm text-brand-300 mb-8 font-medium">
            <span className="w-2 h-2 rounded-full bg-brand-400 animate-pulse" />
            Multi-agent research, powered by Gemini
          </div>

          <h1 className="text-5xl md:text-7xl font-extrabold leading-[1.05] mb-7 tracking-tight">
            Research reports that<br />
            <span className="gradient-text">write themselves</span>
          </h1>

          <p className="text-lg md:text-xl text-white/55 max-w-2xl mx-auto mb-10 leading-relaxed">
            AutoResearch deploys a team of specialized AI agents to search the web, vet sources,
            write a structured report, and cite every claim — in minutes, not days.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href={user ? '/research' : '/register'}
              className="group inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-semibold text-lg transition-all hover:shadow-2xl hover:shadow-brand-500/30 hover:scale-[1.02]"
            >
              {user ? 'Start a new report' : 'Start researching free'}
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="/pricing"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl glass-card glass-card-hover text-white/75 hover:text-white font-medium text-lg"
            >
              View pricing
            </Link>
          </div>

          <p className="text-white/30 text-sm mt-6">10 free credits on signup · No credit card required</p>

          {/* Stats strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-16 max-w-3xl mx-auto">
            {stats.map((s) => (
              <div key={s.label} className="glass-card rounded-2xl py-5">
                <div className="text-2xl md:text-3xl font-bold gradient-text">{s.value}</div>
                <div className="text-white/40 text-xs md:text-sm mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Agents ── */}
      <section className="py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-brand-400 font-semibold text-sm uppercase tracking-wider mb-3">The pipeline</p>
            <h2 className="text-4xl font-bold mb-4">
              Five agents. One <span className="gradient-text">polished</span> report.
            </h2>
            <p className="text-white/45 text-lg max-w-2xl mx-auto">
              Each agent is specialized for its job — like a research team working in parallel, end to end.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {agents.map(({ icon: Icon, title, desc, color }, i) => (
              <div
                key={i}
                className="glass-card glass-card-hover rounded-2xl p-6 group"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform shadow-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-mono text-white/25">{String(i + 1).padStart(2, '0')}</span>
                  <h3 className="font-semibold text-lg">{title}</h3>
                </div>
                <p className="text-white/45 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
            <div className="glass-card rounded-2xl p-6 flex flex-col justify-center bg-gradient-to-br from-brand-500/10 to-purple-500/5 border-brand-400/20">
              <BarChart3 className="w-8 h-8 text-brand-400 mb-3" />
              <p className="text-white/70 font-medium leading-relaxed text-sm">
                Watch it happen live — a real-time panel shows each agent's progress, sources found, and reliability scores.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── How it works ── */}
      <section className="py-24 px-4 bg-gradient-to-b from-transparent via-surface-800/40 to-transparent">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-brand-400 font-semibold text-sm uppercase tracking-wider mb-3">How it works</p>
            <h2 className="text-4xl font-bold">From question to citation in three steps</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {steps.map(({ n, title, desc, icon: Icon }) => (
              <div key={n} className="glass-card glass-card-hover rounded-2xl p-7 relative overflow-hidden">
                <div className="absolute -top-4 -right-2 text-7xl font-black text-white/[0.03] font-mono select-none">{n}</div>
                <div className="w-11 h-11 rounded-xl bg-brand-500/10 border border-brand-400/20 flex items-center justify-center mb-5">
                  <Icon className="w-5 h-5 text-brand-400" />
                </div>
                <h3 className="font-semibold text-xl mb-2">{title}</h3>
                <p className="text-white/45 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Feature highlights ── */}
      <section className="py-24 px-4">
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-4xl font-bold mb-6">Built for serious research</h2>
            <ul className="space-y-4">
              {[
                { icon: BookOpen, t: 'Source-grounded writing', d: 'Every section cites real sources with inline references you can verify.' },
                { icon: Shield, t: 'Reliability scoring', d: 'The Critic agent grades each source so weak material never makes the cut.' },
                { icon: Download, t: 'Export anywhere', d: 'Download clean Markdown or a print-ready PDF in one click.' },
                { icon: Clock, t: 'Live progress', d: 'No black box — follow each agent step by step as your report builds.' },
              ].map(({ icon: Icon, t, d }) => (
                <li key={t} className="flex gap-4">
                  <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-brand-500/10 border border-brand-400/15 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-brand-400" />
                  </div>
                  <div>
                    <p className="font-semibold">{t}</p>
                    <p className="text-white/45 text-sm mt-0.5">{d}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Mock report preview */}
          <div className="glass-card rounded-2xl p-6 gradient-border">
            <div className="flex items-center gap-2 mb-5">
              <div className="w-3 h-3 rounded-full bg-red-400/60" />
              <div className="w-3 h-3 rounded-full bg-yellow-400/60" />
              <div className="w-3 h-3 rounded-full bg-emerald-400/60" />
            </div>
            <div className="text-xs font-mono text-brand-400 mb-2">ABSTRACT</div>
            <div className="space-y-2 mb-5">
              <div className="h-2.5 rounded bg-white/10 w-full" />
              <div className="h-2.5 rounded bg-white/10 w-11/12" />
              <div className="h-2.5 rounded bg-white/10 w-4/5" />
            </div>
            <div className="text-xs font-mono text-brand-400 mb-2">01 · INTRODUCTION</div>
            <div className="space-y-2 mb-5">
              <div className="h-2.5 rounded bg-white/[0.07] w-full" />
              <div className="h-2.5 rounded bg-white/[0.07] w-10/12" />
              <div className="h-2.5 rounded bg-white/[0.07] w-full" />
              <div className="h-2.5 rounded bg-white/[0.07] w-3/4" />
            </div>
            <div className="flex gap-2">
              <span className="px-2.5 py-1 rounded-md bg-emerald-500/10 text-emerald-400 text-xs font-mono">92%</span>
              <span className="px-2.5 py-1 rounded-md bg-emerald-500/10 text-emerald-400 text-xs font-mono">88%</span>
              <span className="px-2.5 py-1 rounded-md bg-yellow-500/10 text-yellow-400 text-xs font-mono">74%</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-24 px-4 text-center">
        <div className="max-w-2xl mx-auto glass-card rounded-3xl p-12 gradient-border">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-400 to-purple-600 flex items-center justify-center mx-auto mb-6 shadow-lg shadow-brand-500/30">
            <Sparkles className="w-7 h-7 text-white" />
          </div>
          <h2 className="text-3xl font-bold mb-4">Ready to accelerate your research?</h2>
          <p className="text-white/45 mb-8">Join the researchers, students, and analysts automating their literature reviews.</p>
          <Link
            href={user ? '/research' : '/register'}
            className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-semibold text-lg transition-all hover:shadow-2xl hover:shadow-brand-500/30"
          >
            Get started — it's free
            <ArrowRight className="w-5 h-5" />
          </Link>
          <div className="flex items-center justify-center gap-6 mt-6 text-white/35 text-sm">
            <span className="flex items-center gap-1.5"><Check className="w-4 h-4 text-emerald-400" /> 10 free credits</span>
            <span className="flex items-center gap-1.5"><Check className="w-4 h-4 text-emerald-400" /> No card required</span>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/5 py-10 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <Logo size="sm" />
          <p className="text-white/25 text-sm">© {new Date().getFullYear()} AutoResearch AI. All rights reserved.</p>
          <div className="flex gap-5 text-sm text-white/40">
            <Link href="/pricing" className="hover:text-white transition-colors">Pricing</Link>
            <Link href="/login" className="hover:text-white transition-colors">Sign in</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
