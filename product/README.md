# AutoResearch AI

A multi-agent SaaS that turns a research question into a comprehensive, citation-backed report. Five specialized AI agents plan, search, vet sources, write, and cite — automatically — with live progress streamed to the browser.

![Tech](https://img.shields.io/badge/Next.js-14-black) ![Tech](https://img.shields.io/badge/Fastify-5-black) ![Tech](https://img.shields.io/badge/Prisma-5-black) ![Tech](https://img.shields.io/badge/TypeScript-5-blue)

## Features

- **Five-agent pipeline** — Planner → Researcher → Critic → Writer → Citation
- **Live progress** — watch each agent work over Server-Sent Events
- **Source reliability scoring** — every source is graded before it's used
- **Markdown-rendered reports** with abstract, key takeaways, sections, and references
- **Export** to Markdown or print-ready PDF
- **Citations** in APA or IEEE
- **Auth & credits** — JWT auth, per-report credit accounting with automatic refunds on provider failures
- **Dashboard** — searchable report history with delete

## Quick Start

### 1. Install
```bash
npm install
```

### 2. Configure environment
Copy `.env.example` to `apps/api/.env` and set your keys:
```bash
GEMINI_API_KEY=your_key_here   # https://aistudio.google.com/apikey
JWT_SECRET=a_long_random_string
```

### 3. Set up the database
```bash
npm run db:setup
```

### 4. Run
```bash
npm run dev
```
- Web: http://localhost:3000
- API: http://localhost:3001

## Tech Stack

| Layer     | Tech                                            |
|-----------|-------------------------------------------------|
| Frontend  | Next.js 14 (App Router), Tailwind CSS, TS       |
| Backend   | Fastify 5, TypeScript                           |
| AI        | Google Gemini (configurable via `GEMINI_MODEL`) |
| Sources   | Wikipedia, Semantic Scholar, DuckDuckGo         |
| Database  | SQLite via Prisma ORM                           |
| Auth      | JWT + bcrypt                                    |

## Agent Pipeline

1. **🧠 Planner** — decomposes the query into subtopics, a section outline, and search queries
2. **🔍 Researcher** — pulls candidate sources from Wikipedia, Semantic Scholar, and DuckDuckGo in parallel
3. **🛡️ Critic** — scores each source for reliability and relevance (one batched AI call + heuristics)
4. **✍️ Writer** — drafts the abstract, sections (markdown), and key takeaways
5. **📚 Citation** — formats references deterministically in APA or IEEE

## Project Structure
```
researchAI/
├── apps/
│   ├── web/          ← Next.js frontend
│   └── api/          ← Fastify backend + Prisma schema
├── packages/
│   └── db/           ← Shared Prisma helpers
└── .env.example      ← Configuration template
```

## Configuration Notes

- **AI quota**: The pipeline is rate-limit aware (exponential backoff). If the provider is out of quota, the job fails cleanly and the user's credit is refunded.
- **Model**: Set `GEMINI_MODEL` to use any Gemini model your key has access to.
- **Database**: SQLite by default. The runtime anchors the DB file to `apps/api/prisma/dev.db` so the CLI and server always agree on the same file.

## Production Checklist

- [ ] Set a strong `JWT_SECRET`
- [ ] Provision a Gemini key with adequate quota (or point `GEMINI_MODEL` at a paid model)
- [ ] Swap SQLite for Postgres in `schema.prisma` for multi-instance deployments
- [ ] Wire up billing (Stripe) — pricing UI is in place at `/pricing`
- [ ] Upgrade Next.js to a release line without open advisories before public launch
