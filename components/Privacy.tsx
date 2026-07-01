import Image from "next/image";
import { Check } from "lucide-react";
import { Reveal } from "./Reveal";

const points = [
  "Every source graded for reliability before it's cited",
  "Rate-limit aware with exponential backoff — jobs fail cleanly, not silently",
  "Credits automatically refunded when a provider is out of quota",
  "Deterministic references — no invented DOIs or phantom authors"
];

const IMG =
  "https://images.unsplash.com/photo-1502485019198-a625bd53ceb7?q=85&w=1600&auto=format&fit=crop";

// Repurposed section: "Trust"
export function Privacy() {
  return (
    <section id="trust" className="relative py-28">
      <div className="container-x grid items-center gap-14 lg:grid-cols-2">
        <Reveal>
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-white/10">
            <Image
              src={IMG}
              alt="Study and verified knowledge"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-tr from-ink-950/80 via-transparent to-cortex/20" />
          </div>
        </Reveal>

        <Reveal delay={0.15}>
          <span className="text-sm font-semibold uppercase tracking-[0.2em] text-cortex-light">
            Built on trust
          </span>
          <h2 className="mt-4 font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Citations you can defend.
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-white/60">
            An AI report is only as good as its sources. AutoResearch vets
            evidence before it writes a word — and is honest when it can&apos;t
            finish, refunding your credit instead of shipping a hallucination.
          </p>

          <ul className="mt-8 space-y-4">
            {points.map((p) => (
              <li key={p} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-6 w-6 flex-none items-center justify-center rounded-full bg-cortex/20">
                  <Check className="h-3.5 w-3.5 text-cortex-light" />
                </span>
                <span className="text-white/75">{p}</span>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
