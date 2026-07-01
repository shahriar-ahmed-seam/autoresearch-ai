<div align="center">

# 🔬 AutoResearch AI

### From a question to a cited report — automatically

Five specialized AI agents **plan, search, vet sources, write, and cite** — turning any research question into a comprehensive, citation-backed report, with live progress streamed to your browser.

[![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)](https://nextjs.org)
[![Fastify](https://img.shields.io/badge/Fastify-5-black?logo=fastify)](https://fastify.dev)
[![Prisma](https://img.shields.io/badge/Prisma-5-2D3748?logo=prisma)](https://prisma.io)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://typescriptlang.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-10b981.svg)](LICENSE)

**[🌐 Live Site](https://autoresearch-ai.vercel.app)** · **[📦 App Source](./product)**

</div>

---

## Overview

This repository contains a **cinematic Next.js product website** together with the full **AutoResearch AI application** in [`/product`](./product) — a multi-agent SaaS that produces citation-backed research reports.

## ✨ Website highlights

- Cinematic 4K hero with ambient glow and film-grain overlay
- Scroll-choreographed reveals (Framer Motion)
- Live "agent pipeline" report mockup
- Fully responsive, SEO-ready, zero runtime secrets

## 🤖 The five-agent pipeline (in `/product`)

| Agent | Role |
|---|---|
| 🧠 **Planner** | Decomposes the query into subtopics, outline, and search queries |
| 🔍 **Researcher** | Gathers sources from Wikipedia, Semantic Scholar, and DuckDuckGo |
| 🛡️ **Critic** | Scores each source for reliability and relevance |
| ✍️ **Writer** | Drafts abstract, key takeaways, and sectioned body |
| 📚 **Citation** | Formats references deterministically in APA or IEEE |

Plus: live progress over **Server-Sent Events**, **JWT auth** with per-report **credits** (auto-refunded on provider failure), a searchable **dashboard**, and **Markdown / PDF export**.

## 🚀 Run the website locally

```bash
npm install
npm run dev        # → http://localhost:3000
npm run build      # production build
```

## 🧪 Run the full app

```bash
cd product
npm install
cp .env.example apps/api/.env   # set GEMINI_API_KEY + JWT_SECRET
npm run db:setup
npm run dev                     # web :3000 · api :3001
```

See [`product/README.md`](./product/README.md) for full setup, the production checklist, and configuration notes.

## ☁️ Deployment

- **Website** → Vercel (this repo root, zero config).
- **App** → Web on Vercel, Fastify API on Render (swap SQLite → Postgres for multi-instance).

## 🧱 Website stack

Next.js 14 · Tailwind CSS 3 · Framer Motion · Lucide · Vercel.

## 📜 License

[MIT](LICENSE) © Shahriar Ahmed. Imagery via [Unsplash](https://unsplash.com).
