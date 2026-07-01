import { Reveal } from "./Reveal";

const steps = [
  {
    n: "01",
    title: "Planner",
    body: "Decomposes your question into subtopics, a section outline, and targeted search queries."
  },
  {
    n: "02",
    title: "Researcher",
    body: "Pulls candidate sources from Wikipedia, Semantic Scholar, and DuckDuckGo in parallel."
  },
  {
    n: "03",
    title: "Critic",
    body: "Scores every source for reliability and relevance before any of it reaches the draft."
  },
  {
    n: "04",
    title: "Writer",
    body: "Drafts the abstract, key takeaways, and fully-sectioned report body in clean markdown."
  },
  {
    n: "05",
    title: "Citation",
    body: "Formats references deterministically in APA or IEEE — accurate and reproducible."
  }
];

export function HowItWorks() {
  return (
    <section id="how" className="relative py-28">
      <div className="container-x">
        <Reveal className="max-w-2xl">
          <span className="text-sm font-semibold uppercase tracking-[0.2em] text-cortex-light">
            The pipeline
          </span>
          <h2 className="mt-4 font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Five agents, one flawless report.
          </h2>
        </Reveal>

        <div className="mt-16 grid gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/5 sm:grid-cols-2 lg:grid-cols-5">
          {steps.map((s, i) => (
            <Reveal
              key={s.n}
              delay={i * 0.08}
              className="group bg-ink-900/60 p-7 transition-colors hover:bg-ink-800/60"
            >
              <div className="font-display text-4xl font-bold text-white/10 transition-colors group-hover:text-cortex/40">
                {s.n}
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold">
                {s.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-white/55">
                {s.body}
              </p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
