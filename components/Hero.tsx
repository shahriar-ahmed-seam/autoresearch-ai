"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, FileCheck2, Sparkles } from "lucide-react";

const HERO_IMG =
  "https://images.unsplash.com/photo-1505664194779-8beaceb93744?q=85&w=2600&auto=format&fit=crop";

export function Hero() {
  return (
    <section
      id="top"
      className="relative flex min-h-[100svh] items-center overflow-hidden"
    >
      <div className="absolute inset-0 -z-20">
        <Image
          src={HERO_IMG}
          alt="A grand library of knowledge"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
      </div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-ink-950/75 via-ink-950/88 to-ink-950" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink-950 via-transparent to-transparent" />
      <div className="glow-orb -left-20 top-24 h-[340px] w-[340px] bg-cortex/40" />
      <div className="glow-orb right-0 top-40 h-[300px] w-[300px] bg-cortex-cyan/30" />

      <div className="container-x relative z-10 pt-28">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-3xl"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-medium text-white/80 backdrop-blur">
            <Sparkles className="h-3.5 w-3.5 text-cortex-light" />
            Five AI agents · Live progress over SSE
          </span>

          <h1 className="mt-6 font-display text-5xl font-bold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
            Ask a question.
            <br />
            Get a <span className="gradient-text">cited report.</span>
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/70">
            AutoResearch AI turns any research question into a comprehensive,
            citation-backed report. Five specialized agents plan, search, vet
            sources, write, and cite — automatically — while you watch each one
            work in real time.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <a href="#start" className="btn-primary">
              Start researching <ArrowRight className="h-4 w-4" />
            </a>
            <a href="#how" className="btn-ghost">
              Meet the agents
            </a>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-white/55">
            <span className="inline-flex items-center gap-2">
              <FileCheck2 className="h-4 w-4 text-cortex-cyan" /> Every source
              graded before use
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-cortex-cyan" /> APA
              &amp; IEEE citations
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-cortex-cyan" /> Export
              MD &amp; PDF
            </span>
          </div>
        </motion.div>
      </div>

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2">
        <div className="flex h-10 w-6 items-start justify-center rounded-full border border-white/20 p-1.5">
          <motion.span
            className="h-2 w-1 rounded-full bg-white/70"
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 1.6, repeat: Infinity }}
          />
        </div>
      </div>
    </section>
  );
}
