import {
  BadgeCheck,
  Download,
  FileText,
  Quote,
  Radio,
  Wallet
} from "lucide-react";
import { Reveal } from "./Reveal";

const features = [
  {
    icon: Radio,
    title: "Watch it think, live",
    body: "Server-Sent Events stream every agent's progress to your browser — planning, searching, vetting, writing — as it happens.",
    accent: "from-cortex to-cortex-glow"
  },
  {
    icon: BadgeCheck,
    title: "Source reliability scoring",
    body: "Before a single word is written, every candidate source is graded for reliability and relevance so weak evidence never makes the cut.",
    accent: "from-cortex-cyan to-teal-500"
  },
  {
    icon: FileText,
    title: "Structured reports",
    body: "Markdown-rendered reports with an abstract, key takeaways, sectioned body, and a full reference list — ready to share.",
    accent: "from-emerald-400 to-green-500"
  },
  {
    icon: Quote,
    title: "Deterministic citations",
    body: "References are formatted precisely in APA or IEEE — no hallucinated DOIs, no invented authors.",
    accent: "from-teal-400 to-cyan-500"
  },
  {
    icon: Download,
    title: "Export anywhere",
    body: "Download to Markdown or print-ready PDF. Take your research into any workflow, offline or on.",
    accent: "from-lime-400 to-emerald-500"
  },
  {
    icon: Wallet,
    title: "Auth & fair credits",
    body: "JWT auth with per-report credit accounting — and automatic refunds if a provider fails mid-run.",
    accent: "from-green-400 to-teal-500"
  }
];

export function Features() {
  return (
    <section id="features" className="relative py-28">
      <div className="bg-grid absolute inset-0 -z-10" />
      <div className="container-x">
        <Reveal className="max-w-2xl">
          <span className="text-sm font-semibold uppercase tracking-[0.2em] text-cortex-light">
            Why it&apos;s different
          </span>
          <h2 className="mt-4 font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Research you can actually trust.
          </h2>
        </Reveal>

        <div className="mt-16 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => (
            <Reveal key={f.title} delay={(i % 3) * 0.1}>
              <div className="glass card-hover group h-full rounded-3xl p-7">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${f.accent} shadow-lg`}
                >
                  <f.icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="mt-5 font-display text-xl font-semibold">
                  {f.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-white/60">
                  {f.body}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
