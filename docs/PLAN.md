# Scopewright — turn messy client conversations into a scoped project

> A call recording, some screenshots and a vague brief go in. A structured spec, effort estimate, risk list and ready-to-import tickets come out, grounded in ypast projects.

## Why this idea

- **It solves a real problem.** Every software team scopes client work (discovery calls, briefs, Figma links). You can run it on real briefs and show real output, not a toy demo.
- **It covers the roadmap without forcing it.** Audio, images, documents, retrieval, agents, tools, evals and fine-tuning each do a real job here. None is bolted on.
- **It's easy to demo.** "Here's a 20-minute client call → here's the spec it produced" makes a good 60-second video.
- **It isn't another "chat with your PDF".** Recruiters and clients have seen that a thousand times.

## What it does (user flow)

1. Create a project. Upload any mix of: call recording (mp3/m4a), job post / brief text, screenshots / whiteboard photos / Figma exports, existing docs (PDF).
2. Scopewright transcribes, reads images, and extracts **requirements** as structured data (feature, priority, ambiguity, source quote).
3. It looks up **similar past projects** in your knowledge base (your old specs, estimates, repos) to ground estimates.
4. A **planning agent** drafts: spec doc, effort estimate with ranges, risks & open questions, clarifying-questions email to the client.
5. You review and edit. With one click it pushes tickets to GitHub Issues / Linear through **MCP**.
6. Every run is traced (cost, latency, tokens) and scored by an eval suite.

## Roadmap coverage map

| Roadmap area | Where it lives in Scopewright |
|---|---|
| Intro: AI vs AI Engineer, LLM basics, tokens, context window, temperature, inference | Model-choice notes + a settings panel exposing temperature/max tokens; a cost calculator per run |
| Pre-trained models: OpenAI / Anthropic / Gemini APIs, capabilities, pricing | Provider abstraction layer; same task run on 2–3 providers, compared on quality/cost/latency |
| Open-source models: Hugging Face, Ollama, Transformers.js | "Private mode": whole pipeline runs locally on Ollama (Llama/Qwen) for NDA clients |
| Prompt engineering: system prompts, few-shot, chain-of-thought, structured output | Requirement extraction with JSON schema / tool-call outputs, few-shot examples from past projects |
| Context engineering | Assembling the planning agent's context: transcript summary + retrieved projects + extracted reqs, under a token budget |
| Embeddings: models, similarity, use cases (search, clustering, dedup) | Embed requirements → dedupe repeated asks; cluster into epics; similarity search over past projects |
| Vector databases: pgvector / Chroma / Qdrant, indexing | Postgres + pgvector (one DB for app + vectors); HNSW index |
| RAG: chunking, hybrid search, reranking, citations | Past-project knowledge base with hybrid (BM25 + vector) search, a reranker, every estimate cites its source |
| AI agents: ReAct, tool use / function calling, planning, memory, multi-agent | Planning agent with tools (search_past_projects, estimate_feature, ask_clarifying_question); optional critic agent that reviews the spec |
| MCP | Write an MCP server exposing Scopewright (so Claude Desktop/Code can use it) **and** use the GitHub/Linear MCP servers to push tickets |
| Multimodal: vision, speech-to-text, text-to-speech, image understanding | Whisper (or API) transcription with speaker diarization; vision model reads screenshots/whiteboards; optional TTS "audio summary" for the client |
| Frameworks: LangChain / LlamaIndex / Vercel AI SDK | Build the first version by hand (raw SDK calls), then rebuild one piece with a framework and write about the trade-off |
| Fine-tuning: LoRA / PEFT, when to fine-tune vs prompt vs RAG | LoRA fine-tune a small model (e.g. Qwen 2.5 1.5B/3B with Unsloth) as the requirement **classifier**; compare to prompting a big model on cost and accuracy |
| AI safety & ethics: prompt injection, jailbreaks, moderation, bias, PII | Uploaded docs are untrusted → injection tests; PII redaction on transcripts before they leave "private mode"; moderation pass |
| Evaluation: test sets, LLM-as-judge, regression testing | Golden set of ~20 hand-labelled calls/briefs; metrics: requirement recall/precision, estimate error, citation faithfulness; runs in CI |
| Observability: tracing, cost, latency, feedback | Langfuse (self-host) traces; per-run cost dashboard; thumbs-up/down feedback stored and fed back into evals |
| Deployment & ops: caching, rate limits, streaming, fallbacks | Streaming UI, prompt caching, provider fallback, background jobs for long audio |

## Tech stack

- **Frontend:** Next.js + Tailwind (you already ship this), Vercel AI SDK for streaming
- **Backend:** Python FastAPI (most AI tooling is Python-first) + a job queue (arq / Celery) for transcription
- **Data:** Postgres + pgvector, S3-compatible storage (R2) for uploads
- **Models:** Claude + one other API provider, Ollama locally, Whisper / faster-whisper, a vision model, an embedding model (API + one open-source like `bge`)
- **Eval & observability:** Langfuse, pytest-based eval harness (or promptfoo), GitHub Actions
- **Fine-tuning:** Unsloth on Colab/Kaggle free GPU, model published on Hugging Face
- **Deploy:** Railway / Fly.io for the API, Vercel for the web app

## Build phases (about 10 weeks, 1–2 LinkedIn posts per phase)

| # | Phase | You'll learn | Done when |
|---|---|---|---|
| 0 | Foundations: LLM basics, tokens, call 3 providers | Pre-trained models, pricing, inference params | Small script compares 3 models on one brief; costs logged |
| 1 | Structured requirement extraction from text briefs | Prompt engineering, JSON schemas, few-shot | Brief → validated JSON requirements |
| 2 | Evals first: golden dataset + scoring | Evaluation, LLM-as-judge, regression tests | `make eval` prints precision/recall; runs in CI |
| 3 | Multimodal input: audio + screenshots | Speech-to-text, diarization, vision | Call recording + screenshots → same requirement JSON |
| 4 | Knowledge base of past projects | Embeddings, chunking, pgvector, hybrid search, reranking | "Find similar projects" returns cited results; retrieval eval added |
| 5 | Planning agent | Agents, tool calling, ReAct, context engineering | Agent produces spec + estimate + risks with citations |
| 6 | MCP: expose + consume | MCP servers/clients | Claude Desktop can call Scopewright; tickets land in GitHub Issues |
| 7 | Safety | Prompt injection, PII, moderation | Injection test suite passes; PII redacted |
| 8 | Fine-tune a small classifier + private mode | LoRA/PEFT, Ollama, open models | Fine-tuned model on HF; cost/accuracy comparison table |
| 9 | Observability, caching, deploy | Tracing, cost control, fallbacks | Live URL, Langfuse dashboard, demo video |

**Rule for every phase:** record one number before and after (accuracy, cost per run, latency). Those numbers are what make the LinkedIn posts credible.

## LinkedIn series: "Building Scopewright in public"

Post 2–3 times a week. Each post: hook line → what I built → one thing that surprised me → a number or screenshot → a question for the reader. Add the repo link in the first comment, not in the post body (the algorithm penalizes links in the post).

| # | Post | Hook idea | Asset to capture |
|---|---|---|---|
| 1 | Announcement | "I'm learning the entire AI Engineer roadmap by building one real product. Here's the plan." | The roadmap-coverage table as an image |
| 2 | Same prompt, 3 models | "I gave the same client brief to 3 LLMs. The cheapest one won on 2 of 4 tasks." | Comparison table: quality / cost / latency |
| 3 | Structured outputs | "Free-text LLM output broke my parser 1 in 12 times. JSON schemas got that to zero." | Before/after JSON |
| 4 | Evals before features | "I wrote the tests before the AI. Here's why that's the most underrated habit in AI engineering." | Eval report screenshot |
| 5 | Audio + vision | "A 25-minute client call became 31 structured requirements in 90 seconds." | Short screen recording |
| 6 | Embeddings explained simply | "Embeddings, explained with my own old projects." | 2D cluster plot of projects |
| 7 | RAG that cites sources | "Hybrid search + reranking improved retrieval from X% to Y%." | Retrieval metrics chart |
| 8 | Building the agent | "My first agent looped forever. Here's what fixed it." | Trace screenshot from Langfuse |
| 9 | MCP | "Now Claude can scope a project for me. MCP in 1 post." | Claude Desktop calling the tool |
| 10 | Prompt injection | "I hid an instruction in a client PDF. My app obeyed it. Here's the fix." | Attack/defence example |
| 11 | Fine-tuning | "A 3B model I fine-tuned for $0 matched a frontier model on one task at ~1/50th the cost." (fill in your real numbers) | Comparison table + HF link |
| 12 | Cost & observability | "What it really costs to run an AI app per user." | Cost dashboard |
| 13 | Launch + lessons | "10 weeks, 1 product, the whole AI Engineer roadmap. 7 lessons." | Demo video + live link |

Posts get written from real results at the end of each phase. Don't post numbers you didn't measure.

### Post #1 draft (publish when you start Phase 0)

> I'm going to learn the entire AI Engineer roadmap by building one real product, in public.
>
> Most AI tutorials stop at "chat with your PDF." I wanted a project that forces me to use everything: LLM APIs, prompt engineering, embeddings, vector databases, RAG, agents, MCP, multimodal models, fine-tuning, safety and evals.
>
> So I'm building **Scopewright**.
>
> As a software engineer I keep seeing the same thing: projects get scoped from discovery calls, client briefs, screenshots and half-finished docs. Turning that into a clear spec and estimate takes hours.
>
> Scopewright takes the raw call recording, screenshots and brief and produces:
> → structured requirements
> → an estimate grounded in past projects (with citations)
> → risks and clarifying questions for the client
> → tickets pushed straight to GitHub
>
> Over the next 10 weeks I'll post what I build, what breaks, and the numbers: accuracy, cost and latency.
>
> The full roadmap-to-feature map is in the image.
>
> If you're learning AI engineering too, follow along. What part of the stack do you find most confusing right now?
>
> #AIEngineering #BuildInPublic #LLM #RAG #AIAgents
