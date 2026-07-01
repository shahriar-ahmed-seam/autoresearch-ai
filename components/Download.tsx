import { ArrowRight, Github, Terminal } from "lucide-react";
import { Reveal } from "./Reveal";

// Repurposed CTA: "Start researching"
export function Download() {
  return (
    <section id="start" className="relative py-28">
      <div className="container-x">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2.5rem] border border-white/10 bg-gradient-to-br from-ink-800 to-ink-950 p-10 text-center sm:p-16">
            <div className="glow-orb left-1/3 top-0 h-[300px] w-[300px] bg-cortex/40" />
            <div className="glow-orb right-1/4 bottom-0 h-[260px] w-[260px] bg-cortex-cyan/30" />

            <h2 className="relative font-display text-4xl font-bold tracking-tight sm:text-5xl">
              Turn your next question into a report.
            </h2>
            <p className="relative mx-auto mt-5 max-w-xl text-lg text-white/60">
              Self-host it in minutes or run it locally. Bring your own Gemini
              key. Open source under MIT.
            </p>

            <div className="relative mx-auto mt-8 max-w-xl rounded-2xl border border-white/10 bg-black/40 p-4 text-left font-mono text-sm">
              <div className="mb-2 flex items-center gap-2 text-white/40">
                <Terminal className="h-4 w-4" /> bash
              </div>
              <code className="block text-cortex-cyan">npm install</code>
              <code className="block text-cortex-cyan">
                npm run db:setup &amp;&amp; npm run dev
              </code>
            </div>

            <div className="relative mt-9 flex flex-wrap items-center justify-center gap-4">
              <a
                href="https://github.com/shahriar-ahmed-seam/autoresearch-ai"
                className="btn-primary"
              >
                Get the code <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="https://github.com/shahriar-ahmed-seam/autoresearch-ai#readme"
                className="btn-ghost"
              >
                <Github className="h-4 w-4" /> Read the docs
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
