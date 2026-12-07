# Scopewright

Turn messy client conversations (call recordings, screenshots, briefs) into a scoped project: structured requirements, an estimate grounded in past projects, risks, and tickets.

Built in public as a hands-on walk through the [AI Engineer roadmap](https://roadmap.sh/ai-engineer). The full plan is in [docs/PLAN.md](docs/PLAN.md).

## Repo layout

```
apps/api     FastAPI backend (Python 3.12, uv)
apps/web     Next.js frontend
infra/db     Database init scripts
docs/        Plan and write-ups
```

## Prerequisites

- [uv](https://docs.astral.sh/uv/) (Python package manager)
- Node.js 22+
- Docker Desktop
- Optional: [Ollama](https://ollama.com) for local models

## Getting started

```bash
cp .env.example .env          # then add your API keys
docker compose up -d          # Postgres 17 + pgvector on localhost:5433

cd apps/api
uv sync
uv run uvicorn app.main:app --reload --port 8000

# in another terminal
cd apps/web
npm install
npm run dev                   # http://localhost:3000
```

Open http://localhost:3000. The status page shows whether the API, database, pgvector and each provider key are working.

## Checks

```bash
cd apps/api && uv run ruff check . && uv run pytest
cd apps/web && npm run lint && npm run build
```

CI runs the same checks on every push.

## Progress

- [x] Setup: monorepo, API, web, Postgres + pgvector, CI
- [ ] Phase 0: LLM basics, compare 3 providers
- [ ] Phase 1: Structured requirement extraction
- [ ] Phase 2: Eval harness
- [ ] Phase 3: Audio + vision input
- [ ] Phase 4: Past-projects knowledge base (RAG)
- [ ] Phase 5: Planning agent
- [ ] Phase 6: MCP
- [ ] Phase 7: Safety
- [ ] Phase 8: Fine-tuning + private mode
- [ ] Phase 9: Observability + deploy
