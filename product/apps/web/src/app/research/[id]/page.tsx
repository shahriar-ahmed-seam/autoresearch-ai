'use client';
import { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/lib/api';
import { Markdown } from '@/components/Markdown';
import {
  Brain, Search, Shield, FileText, Quote,
  CheckCircle, Loader2, XCircle, Download, ArrowLeft, ExternalLink,
  AlertTriangle, ChevronDown, FileDown, FileText as FileMd, Copy, Check, Lightbulb,
} from 'lucide-react';
import toast from 'react-hot-toast';

const AGENT_STEPS = [
  { id: 'planner', icon: Brain, label: 'Planner', desc: 'Building research strategy' },
  { id: 'researcher', icon: Search, label: 'Researcher', desc: 'Searching the web' },
  { id: 'critic', icon: Shield, label: 'Critic', desc: 'Evaluating sources' },
  { id: 'writer', icon: FileText, label: 'Writer', desc: 'Writing report sections' },
  { id: 'citation', icon: Quote, label: 'Citations', desc: 'Formatting references' },
];

interface AgentEvent {
  type: string;
  step?: string;
  message?: string;
  data?: any;
  timestamp?: string;
}

function inferCompletedSteps(progress: number): string[] {
  const completed: string[] = [];
  if (progress >= 18) completed.push('planner');
  if (progress >= 40) completed.push('researcher');
  if (progress >= 55) completed.push('critic');
  if (progress >= 78) completed.push('writer');
  if (progress >= 93) completed.push('citation');
  return completed;
}

function inferActiveStep(progress: number): string | null {
  if (progress < 18) return 'planner';
  if (progress < 40) return 'researcher';
  if (progress < 55) return 'critic';
  if (progress < 78) return 'writer';
  if (progress < 93) return 'citation';
  return null;
}

export default function ResearchDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [job, setJob] = useState<any>(null);
  const [events, setEvents] = useState<AgentEvent[]>([]);
  const [activeStep, setActiveStep] = useState<string | null>(null);
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);
  const [progress, setProgress] = useState(0);
  const [pageLoading, setPageLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'progress' | 'report'>('progress');
  const [plan, setPlan] = useState<{ subtopics?: string[]; sections?: string[] } | null>(null);
  const [topSources, setTopSources] = useState<Array<{ title: string; reliability: number }>>([]);
  const [exportOpen, setExportOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const eventEndRef = useRef<HTMLDivElement>(null);
  const exportRef = useRef<HTMLDivElement>(null);
  const esRef = useRef<EventSource | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isCompletedRef = useRef(false);

  useEffect(() => {
    if (!authLoading && !user) router.push('/login');
  }, [user, authLoading, router]);

  // Close export menu on outside click
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (exportRef.current && !exportRef.current.contains(e.target as Node)) setExportOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const applyJobState = useCallback((j: any) => {
    setJob(j);
    const p = j.progress || 0;
    setProgress(p);

    if (j.status === 'completed') {
      isCompletedRef.current = true;
      setProgress(100);
      setCompletedSteps(AGENT_STEPS.map((s) => s.id));
      setActiveStep(null);
      setActiveTab('report');
    } else if (j.status === 'failed') {
      setActiveStep(null);
    } else {
      setCompletedSteps(inferCompletedSteps(p));
      setActiveStep(inferActiveStep(p));
    }
  }, []);

  const startPolling = useCallback(() => {
    if (pollRef.current) clearInterval(pollRef.current);
    pollRef.current = setInterval(async () => {
      if (!id || isCompletedRef.current) {
        clearInterval(pollRef.current!);
        return;
      }
      try {
        const { job: freshJob } = await api.research.get(id as string);
        applyJobState(freshJob);
        if (freshJob.status === 'completed' || freshJob.status === 'failed') {
          clearInterval(pollRef.current!);
        }
      } catch {
        /* ignore poll errors */
      }
    }, 4000);
  }, [id, applyJobState]);

  useEffect(() => {
    if (!user || !id) return;
    api.research
      .get(id as string)
      .then(({ job: j }) => {
        applyJobState(j);
        if (j.status !== 'completed' && j.status !== 'failed') startPolling();
      })
      .catch((err) => {
        console.error(err);
        toast.error('Failed to load job');
      })
      .finally(() => setPageLoading(false));
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [user, id, applyJobState, startPolling]);

  useEffect(() => {
    if (!user || !id || !job || isCompletedRef.current) return;
    if (job.status === 'completed' || job.status === 'failed') return;

    const token = localStorage.getItem('token');
    const url = `${api.research.streamUrl(id as string)}?token=${token}`;
    const es = new EventSource(url);
    esRef.current = es;

    es.onopen = () => {
      setEvents((prev) => [...prev, { type: 'system', message: 'Connected to live stream' }]);
    };

    es.onmessage = (e) => {
      let event: AgentEvent;
      try {
        event = JSON.parse(e.data);
      } catch {
        return;
      }
      if (event.type === 'connected') return;

      setEvents((prev) => [...prev, event]);

      if (event.type === 'progress') {
        const d = event.data || {};
        if (d.progress !== undefined) {
          setProgress(d.progress);
          setCompletedSteps(inferCompletedSteps(d.progress));
          setActiveStep(event.step && !event.message?.startsWith('✅') ? event.step : inferActiveStep(d.progress));
        }
        if (event.step && event.message?.startsWith('✅')) {
          setCompletedSteps((prev) => (prev.includes(event.step!) ? prev : [...prev, event.step!]));
          setActiveStep(null);
        }
        if (d.subtopics) setPlan({ subtopics: d.subtopics, sections: d.outline });
        if (d.topSources) setTopSources(d.topSources);
        if (d.sections) setPlan((prev) => ({ ...prev, sections: d.sections }));
      }

      if (event.type === 'complete') {
        isCompletedRef.current = true;
        setProgress(100);
        setCompletedSteps(AGENT_STEPS.map((s) => s.id));
        setActiveStep(null);
        if (pollRef.current) clearInterval(pollRef.current);
        setTimeout(() => {
          api.research
            .get(id as string)
            .then(({ job: j }) => {
              setJob(j);
              setActiveTab('report');
            })
            .catch(console.error);
        }, 800);
        es.close();
      }

      if (event.type === 'error') {
        toast.error('Research failed: ' + (event.message || 'Unknown error'));
        es.close();
      }
    };

    es.onerror = () => es.close();
    return () => es.close();
  }, [user, id, job?.id]);

  useEffect(() => {
    eventEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [events]);

  const handleExport = (format: 'md' | 'html') => {
    if (!job?.report) return;
    window.open(api.reports.exportUrl(job.report.id, format), '_blank');
    setExportOpen(false);
  };

  const handleCopy = async () => {
    if (!report) return;
    const parts: string[] = [`# ${report.title}`, '', report.abstract, ''];
    if (keyTakeaways.length) {
      parts.push('## Key Takeaways', '');
      keyTakeaways.forEach((t: string) => parts.push(`- ${t}`));
      parts.push('');
    }
    sections.forEach((s: any) => parts.push(`## ${s.heading}`, '', s.content, ''));
    try {
      await navigator.clipboard.writeText(parts.join('\n'));
      setCopied(true);
      toast.success('Report copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Failed to copy');
    }
  };

  const getStepStatus = (stepId: string) => {
    if (completedSteps.includes(stepId)) return 'completed';
    if (activeStep === stepId) return 'active';
    return 'idle';
  };

  if (authLoading || pageLoading || !user) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-brand-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const report = job?.report;
  const sections = report?.sections
    ? (() => {
        try {
          return JSON.parse(report.sections);
        } catch {
          return [];
        }
      })()
    : [];
  const keyTakeaways = report?.keyTakeaways
    ? (() => {
        try {
          return JSON.parse(report.keyTakeaways);
        } catch {
          return [];
        }
      })()
    : [];
  const isRunning = job?.status === 'running' || job?.status === 'pending';
  const isFailed = job?.status === 'failed';

  return (
    <div className="min-h-screen pt-20 pb-16 px-4">
      <div className="max-w-5xl mx-auto">
        {/* ── Header ── */}
        <div className="flex items-start gap-4 mb-6">
          <button
            onClick={() => router.push('/dashboard')}
            className="mt-1 p-2 rounded-xl glass-card text-white/40 hover:text-white/80 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="text-2xl font-bold truncate">{report?.title || job?.query}</h1>
            <div className="flex flex-wrap items-center gap-3 mt-1">
              <span className="text-white/30 text-sm">
                {job?.createdAt ? new Date(job.createdAt).toLocaleString() : ''}
              </span>
              {isRunning && (
                <span className="flex items-center gap-1.5 text-xs text-brand-400 font-medium">
                  <Loader2 className="w-3 h-3 animate-spin" /> Processing...
                </span>
              )}
              {isFailed && (
                <span className="flex items-center gap-1.5 text-xs text-red-400">
                  <XCircle className="w-3 h-3" /> Failed
                </span>
              )}
              {job?.status === 'completed' && (
                <span className="flex items-center gap-1.5 text-xs text-emerald-400">
                  <CheckCircle className="w-3 h-3" /> Complete
                </span>
              )}
            </div>
          </div>

          {report && (
            <div className="flex items-center gap-2">
              <button
                onClick={handleCopy}
                className="flex-shrink-0 flex items-center gap-2 px-3.5 py-2.5 rounded-xl glass-card text-white/60 hover:text-white hover:border-brand-400/20 transition-all text-sm font-medium"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span>
              </button>

              <div className="relative" ref={exportRef}>
                <button
                  onClick={() => setExportOpen((o) => !o)}
                  className="flex-shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white transition-all text-sm font-medium"
                >
                  <Download className="w-4 h-4" />
                  <span className="hidden sm:inline">Export</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${exportOpen ? 'rotate-180' : ''}`} />
                </button>
                {exportOpen && (
                  <div className="absolute right-0 mt-2 w-52 glass-card rounded-xl border border-white/10 overflow-hidden z-20 animate-fade-in shadow-2xl">
                    <button
                      onClick={() => handleExport('html')}
                      className="w-full flex items-center gap-3 px-4 py-3 text-sm text-white/70 hover:text-white hover:bg-white/5 transition-colors"
                    >
                      <FileDown className="w-4 h-4 text-brand-400" />
                      <div className="text-left">
                        <div className="font-medium">PDF / Print</div>
                        <div className="text-white/30 text-xs">Opens print-ready view</div>
                      </div>
                    </button>
                    <button
                      onClick={() => handleExport('md')}
                      className="w-full flex items-center gap-3 px-4 py-3 text-sm text-white/70 hover:text-white hover:bg-white/5 transition-colors border-t border-white/5"
                    >
                      <FileMd className="w-4 h-4 text-brand-400" />
                      <div className="text-left">
                        <div className="font-medium">Markdown (.md)</div>
                        <div className="text-white/30 text-xs">Download raw file</div>
                      </div>
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* ── Progress bar ── */}
        <div className="mb-5">
          <div className="flex justify-between text-xs text-white/30 mb-1.5">
            <span>{isRunning ? 'In progress' : isFailed ? 'Failed' : job?.status === 'completed' ? 'Complete' : 'Pending'}</span>
            <span className="tabular-nums">{progress}%</span>
          </div>
          <div className="h-2 bg-surface-700 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-700 ${
                isFailed ? 'bg-red-500' : 'bg-gradient-to-r from-brand-500 to-purple-500'
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* ── Tabs ── */}
        <div className="flex gap-2 mb-6">
          {(['progress', 'report'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-2 rounded-xl text-sm font-medium transition-all ${
                activeTab === tab ? 'bg-brand-500 text-white' : 'glass-card text-white/40 hover:text-white/70'
              }`}
            >
              {tab === 'report' && !report ? 'Report (pending)' : tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* ── Progress Tab ── */}
        {activeTab === 'progress' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Agent steps */}
            <div className="glass-card rounded-2xl p-6">
              <h2 className="font-semibold mb-5 text-white/80">Agent Pipeline</h2>
              <div className="space-y-3">
                {AGENT_STEPS.map(({ id: stepId, icon: Icon, label, desc }) => {
                  const status = getStepStatus(stepId);
                  return (
                    <div
                      key={stepId}
                      className={`flex items-center gap-4 p-3 rounded-xl transition-all duration-300 ${
                        status === 'active'
                          ? 'bg-brand-500/10 border border-brand-400/20 step-active'
                          : status === 'completed'
                          ? 'bg-emerald-500/5 border border-emerald-500/10'
                          : 'bg-white/[0.03]'
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-all ${
                          status === 'completed'
                            ? 'bg-emerald-500/20'
                            : status === 'active'
                            ? 'bg-brand-500/20'
                            : 'bg-white/5'
                        }`}
                      >
                        {status === 'completed' ? (
                          <CheckCircle className="w-5 h-5 text-emerald-400" />
                        ) : status === 'active' ? (
                          <Loader2 className="w-5 h-5 text-brand-400 animate-spin" />
                        ) : (
                          <Icon className="w-5 h-5 text-white/20" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`font-medium text-sm ${status === 'idle' ? 'text-white/30' : 'text-white'}`}>{label}</p>
                        <p className="text-white/30 text-xs truncate">{desc}</p>
                      </div>
                      {status === 'active' && <span className="text-xs text-brand-400 animate-pulse">Running</span>}
                    </div>
                  );
                })}
              </div>

              {plan?.subtopics && (
                <div className="mt-5 pt-4 border-t border-white/5">
                  <p className="text-xs text-white/30 uppercase tracking-wider mb-2">Research Subtopics</p>
                  <div className="space-y-1">
                    {plan.subtopics.map((s, i) => (
                      <div key={i} className="text-xs text-white/50 flex gap-1.5">
                        <span className="text-brand-400">•</span>
                        {s}
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {topSources.length > 0 && (
                <div className="mt-4 pt-4 border-t border-white/5">
                  <p className="text-xs text-white/30 uppercase tracking-wider mb-2">Top Sources</p>
                  {topSources.map((s, i) => (
                    <div key={i} className="text-xs text-white/40 flex justify-between gap-2 py-0.5">
                      <span className="truncate">{s.title}</span>
                      <span className={`flex-shrink-0 font-mono ${s.reliability >= 0.7 ? 'text-emerald-400' : 'text-yellow-400'}`}>
                        {(s.reliability * 100).toFixed(0)}%
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Live log */}
            <div className="glass-card rounded-2xl p-6 flex flex-col">
              <h2 className="font-semibold mb-4 text-white/80 flex items-center gap-2">
                Live Log
                {isRunning && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />}
              </h2>
              <div className="flex-1 overflow-y-auto max-h-96 space-y-1.5 font-mono text-xs pr-1">
                {events.filter((e) => e.type === 'progress' || e.type === 'system').length === 0 ? (
                  <div className="flex items-center gap-2 text-white/20">
                    <Loader2 className="w-3 h-3 animate-spin" />
                    <span>Waiting for events...</span>
                  </div>
                ) : (
                  events
                    .filter((e) => e.type === 'progress' || e.type === 'system')
                    .map((e, i) => (
                      <div key={i} className={`flex gap-2 ${e.message?.startsWith('✅') ? 'text-emerald-400/80' : 'text-white/40'}`}>
                        {e.timestamp && <span className="text-white/20 flex-shrink-0">{new Date(e.timestamp).toLocaleTimeString()}</span>}
                        {e.step && <span className="text-brand-400/80 flex-shrink-0">[{e.step.toUpperCase()}]</span>}
                        <span className="break-words">{e.message}</span>
                      </div>
                    ))
                )}
                <div ref={eventEndRef} />
              </div>

              {job?.status === 'completed' && (
                <button
                  onClick={() => setActiveTab('report')}
                  className="mt-4 pt-3 border-t border-white/5 text-xs text-brand-400 hover:text-brand-300 text-center font-medium transition-colors"
                >
                  View the finished report →
                </button>
              )}
            </div>
          </div>
        )}

        {/* ── Report Tab ── */}
        {activeTab === 'report' && (
          <div>
            {isFailed && (
              <div className="glass-card rounded-2xl p-8 flex items-center gap-4">
                <AlertTriangle className="w-8 h-8 text-red-400 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-red-400">Research failed</p>
                  <p className="text-white/40 text-sm mt-0.5">{job.error || 'An unexpected error occurred.'}</p>
                </div>
              </div>
            )}

            {!report && !isFailed ? (
              <div className="glass-card rounded-2xl p-16 text-center">
                <Loader2 className="w-8 h-8 text-brand-400 animate-spin mx-auto mb-4" />
                <p className="text-white/50 font-medium">Report is being generated...</p>
                <p className="text-white/25 text-sm mt-1">This usually takes 1–2 minutes</p>
              </div>
            ) : report ? (
              <div className="space-y-5">
                {/* Abstract */}
                <div className="glass-card rounded-2xl p-8">
                  <p className="text-xs font-semibold text-brand-400 uppercase tracking-wider mb-4">Abstract</p>
                  <p className="text-white/75 leading-relaxed text-[15.5px] font-serif">{report.abstract}</p>
                </div>

                {/* Key takeaways */}
                {keyTakeaways.length > 0 && (
                  <div className="glass-card rounded-2xl p-8 bg-gradient-to-br from-brand-500/[0.07] to-transparent">
                    <p className="text-xs font-semibold text-brand-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                      <Lightbulb className="w-4 h-4" /> Key Takeaways
                    </p>
                    <ul className="space-y-3">
                      {keyTakeaways.map((t: string, i: number) => (
                        <li key={i} className="flex gap-3 text-white/70 text-[15px]">
                          <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-1" />
                          <span>{t}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Sections */}
                {sections.map((section: { heading: string; content: string }, i: number) => (
                  <div key={i} className="glass-card rounded-2xl p-8">
                    <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2.5">
                      <span className="text-brand-400/50 font-mono text-sm font-normal">{String(i + 1).padStart(2, '0')}</span>
                      {section.heading}
                    </h2>
                    <Markdown>{section.content}</Markdown>
                  </div>
                ))}

                {/* Citations */}
                {report.citations?.length > 0 && (
                  <div className="glass-card rounded-2xl p-8">
                    <h2 className="text-lg font-bold mb-5">References</h2>
                    <ol className="space-y-4">
                      {report.citations.map((c: any, i: number) => (
                        <li key={i} className="flex gap-3">
                          <span className="text-brand-400 font-mono text-sm font-bold flex-shrink-0 mt-0.5">[{i + 1}]</span>
                          <div>
                            <p className="text-white/60 text-sm leading-relaxed">{c.text}</p>
                            {c.source?.url && (
                              <a
                                href={c.source.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-brand-400/50 hover:text-brand-400 inline-flex items-center gap-1 mt-1 text-xs transition-colors"
                              >
                                <ExternalLink className="w-3 h-3" />
                                {(() => {
                                  try {
                                    return new URL(c.source.url).hostname;
                                  } catch {
                                    return c.source.url.slice(0, 50);
                                  }
                                })()}
                              </a>
                            )}
                          </div>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                {/* Sources */}
                {job?.sources?.length > 0 && (
                  <div className="glass-card rounded-2xl p-8">
                    <h2 className="text-lg font-bold mb-5">
                      Sources
                      <span className="ml-2 text-sm font-normal text-white/30">({job.sources.length} found)</span>
                    </h2>
                    <div className="space-y-2">
                      {job.sources.map((s: any, i: number) => (
                        <div
                          key={s.id}
                          className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] transition-colors group"
                        >
                          <span className="text-white/20 font-mono text-xs mt-1 flex-shrink-0">{i + 1}.</span>
                          <div
                            className={`mt-1.5 w-2 h-2 rounded-full flex-shrink-0 ${
                              s.reliability >= 0.7 ? 'bg-emerald-400' : s.reliability >= 0.5 ? 'bg-yellow-400' : 'bg-red-400'
                            }`}
                          />
                          <div className="flex-1 min-w-0">
                            <a
                              href={s.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-white/70 hover:text-brand-400 text-sm font-medium flex items-center gap-1.5 transition-colors"
                            >
                              {s.title}
                              <ExternalLink className="w-3 h-3 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                            </a>
                            <p className="text-white/25 text-xs mt-0.5 line-clamp-2">{s.snippet}</p>
                          </div>
                          <span className="text-xs text-white/20 flex-shrink-0 font-mono">{(s.reliability * 100).toFixed(0)}%</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
