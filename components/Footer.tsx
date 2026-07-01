import { Github, ScanSearch } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-white/5 py-14">
      <div className="container-x">
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cortex to-cortex-cyan">
              <ScanSearch className="h-5 w-5 text-white" />
            </span>
            <span className="font-display text-lg font-semibold">
              AutoResearch AI
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-white/55">
            <a href="#features" className="hover:text-white">Features</a>
            <a href="#how" className="hover:text-white">The agents</a>
            <a href="#trust" className="hover:text-white">Trust</a>
            <a href="#start" className="hover:text-white">Start</a>
            <a
              href="https://github.com/shahriar-ahmed-seam/autoresearch-ai"
              className="inline-flex items-center gap-1.5 hover:text-white"
            >
              <Github className="h-4 w-4" /> GitHub
            </a>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/5 pt-8 text-sm text-white/40 md:flex-row md:items-center">
          <p>© {new Date().getFullYear()} AutoResearch AI. MIT License.</p>
          <p>
            Photography via{" "}
            <a href="https://unsplash.com" className="text-white/60 hover:text-white">
              Unsplash
            </a>
            . Built with Next.js.
          </p>
        </div>
      </div>
    </footer>
  );
}
