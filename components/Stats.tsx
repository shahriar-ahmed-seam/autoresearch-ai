import { Reveal } from "./Reveal";

const stats = [
  { value: "5", label: "Specialized AI agents" },
  { value: "3", label: "Source engines searched" },
  { value: "Live", label: "Progress streamed via SSE" },
  { value: "APA/IEEE", label: "Citation styles" }
];

export function Stats() {
  return (
    <section className="relative border-y border-white/5 bg-ink-900/40">
      <div className="container-x grid grid-cols-2 gap-8 py-12 md:grid-cols-4">
        {stats.map((s, i) => (
          <Reveal key={s.label} delay={i * 0.08} className="text-center">
            <div className="font-display text-4xl font-bold gradient-text">
              {s.value}
            </div>
            <div className="mt-2 text-sm text-white/55">{s.label}</div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
