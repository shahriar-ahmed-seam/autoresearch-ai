import { Check, Loader2 } from "lucide-react";
import { Reveal } from "./Reveal";

const pipeline = [
  { label: "Planner · outline & queries", done: true },
  { label: "Researcher · 14 sources gathered", done: true },
  { label: "Critic · scoring reliability", done: false },
  { label: "Writer · drafting sections", done: false },
  { label: "Citation · APA references", done: false }
];

export function Showcase() {
  return (
    <section className="relative py-16">
      <div className="glow-orb left-1/4 top-10 h-[360px] w-[360px] bg-cortex/30" />
      <div className="container-x">
        <Reveal>
          <div className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl border border-white/10 bg-ink-900/70 shadow-[0_40px_120px_-30px_rgba(16,185,129,0.5)]">
            <div className="flex items-center gap-2 border-b border-white/5 px-5 py-3.5">
              <span className="h-3 w-3 rounded-full bg-red-400/80" />
              <span className="h-3 w-3 rounded-full bg-amber-400/80" />
              <span className="h-3 w-3 rounded-full bg-emerald-400/80" />
              <span className="ml-3 truncate text-xs text-white/40">
                &ldquo;Impact of urban green space on mental health&rdquo;
              </span>
              <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse-slow" />
                generating
              </span>
            </div>

            <div className="grid md:grid-cols-[260px_1fr]">
              {/* Agent pipeline */}
              <div className="border-r border-white/5 p-5">
                <div className="mb-3 text-[11px] uppercase tracking-wider text-white/40">
                  Agent pipeline
                </div>
                <ul className="space-y-3">
                  {pipeline.map((p) => (
                    <li key={p.label} className="flex items-start gap-2.5 text-sm">
                      <span
                        className={`mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-full ${
                          p.done ? "bg-cortex/25" : "bg-white/5"
                        }`}
                      >
                        {p.done ? (
                          <Check className="h-3 w-3 text-cortex-light" />
                        ) : (
                          <Loader2 className="h-3 w-3 animate-spin text-white/40" />
                        )}
                      </span>
                      <span
                        className={p.done ? "text-white/85" : "text-white/45"}
                      >
                        {p.label}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Report preview */}
              <div className="p-6">
                <div className="text-[11px] uppercase tracking-wider text-cortex-light">
                  Abstract
                </div>
                <h4 className="mt-1 font-display text-lg font-semibold text-white">
                  Green space and the urban mind
                </h4>
                <div className="mt-3 space-y-2">
                  <div className="h-2.5 w-full rounded-full bg-white/8" />
                  <div className="h-2.5 w-[92%] rounded-full bg-white/8" />
                  <div className="h-2.5 w-[74%] rounded-full bg-white/8" />
                </div>
                <div className="mt-5 flex flex-wrap gap-2">
                  {["Key takeaways", "Methods", "Findings", "References"].map(
                    (t) => (
                      <span
                        key={t}
                        className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-white/60"
                      >
                        {t}
                      </span>
                    )
                  )}
                </div>
                <div className="mt-5 rounded-xl border border-cortex/20 bg-cortex/5 px-3 py-2 text-[11px] text-cortex-light">
                  [1] Frumkin, H. (2021). <span className="text-white/60">Nature contact and human health. <span className="italic">Env. Health Perspectives.</span></span>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
