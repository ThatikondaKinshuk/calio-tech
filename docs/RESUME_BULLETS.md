# Cali'O — Resume Bullet Points

Use these in your resume under Projects or Personal Projects section.

---

## Option A: Concise (for tight space)

**Cali'O — AI Companion Platform** | Next.js · Supabase · Groq API (Llama) · pgvector · Stripe
- Built full-stack AI companion with animated SVG fox avatar, real-time lip sync engine, and phoneme-to-viseme mapping across 100+ colloquial languages including Tamil, Hinglish, and Egyptian Arabic
- Engineered a 4-tier response router (cached → template → cheap AI → premium AI) reducing Groq API (Llama) costs by 70% while improving perceived response naturalness
- Implemented semantic memory system using pgvector embeddings (768-dim, pgvector recency retrieval) with cosine similarity search, injecting top-3 relevant memories per request instead of full conversation history
- Designed full Web Speech API voice loop (STT → emotion detection → Edge Function → Gemini → TTS → lip sync) with interrupt logic and 400ms predictive delay for natural conversation feel
- Deployed on Vercel + Supabase free tiers at $0/month infrastructure cost; monetized at $7–17/month via Stripe Checkout with Row-Level Security enforcing per-user data isolation

---

## Option B: Detailed (for portfolio or project section)

**Cali'O — Multilingual AI Companion Platform** | *Next.js 14 · TypeScript · Supabase · PostgreSQL · pgvector · Google Gemini 2.0 · Stripe · Vercel*

- Designed and built end-to-end AI companion platform targeting the 4.2B non-English-speaking smartphone users; product delivers colloquial-register AI responses in 100+ languages (Tamil, Hinglish, Taglish, Egyptian Arabic, Bahasa gaul, etc.) using a custom language-routing system prompt
- Engineered animated SVG fox character with 8 simultaneous CSS animations (breathing, floating, ear twitches, tail sway, blinking, cheek pulse, stage glow); built phoneme-mapping lip sync engine at 10 chars/sec with 7 mouth shapes and smooth SVG path morphing (CSS `transition: d 0.06s ease-out`)
- Built intelligent Response Router reducing AI API cost 50–70%: routes ~20% of messages to free cached/template responses, 70% to Gemini Flash (default), and 10% to premium model (emotion-triggered) — critical for unit economics at $7/month student price point
- Implemented semantic long-term memory using pgvector in Supabase: Gemini extracts facts from each conversation, embeds with `pgvector recency retrieval` (768-dim), and stores with IVFFlat index; at inference, `match_memories()` PostgreSQL function retrieves top-3 relevant memories via cosine distance, reducing context tokens 70% vs. full history injection
- Designed complete real-time voice loop using Web Speech API (STT with interim transcript rendering) and SpeechSynthesis API (TTS with interrupt-on-user-speech logic), orchestrated via custom `useVoiceCall` React hook with Zustand state management
- Implemented production auth via Supabase Auth (JWT + Google OAuth + SSR helpers) with Row-Level Security on all 8 database tables; built Stripe Checkout + webhook flow for 3 subscription tiers ($7/$12/$17/month) with automated plan provisioning via Edge Function
- Configured Supabase Edge Functions in Deno/TypeScript for: chat orchestration, post-conversation memory extraction, weekly diary generation, and Stripe webhook handling; deployed to Vercel Hobby tier at $0/month infrastructure cost

---

## Option C: Single powerful line (for summary / skills section)

Built Cali'O, a full-stack multilingual AI companion platform (Next.js + Supabase + Gemini + pgvector) with animated SVG lip sync, semantic memory search, and a cost-routing architecture that cuts AI API spend 70% — deployed at $0/month, monetized at $7–17/month via Stripe.

---

## Resume Keywords This Project Adds

**Data Engineering:** PostgreSQL, pgvector, Supabase Edge Functions, database schema design, RLS, triggers, stored functions, vector embeddings, semantic search

**ML/AI:** Groq API (Llama), pgvector recency retrieval, cosine similarity, prompt engineering, emotion classification, NLP pipeline, LLM cost optimization

**Full-Stack:** Next.js 14, TypeScript, React, Zustand, REST APIs, webhooks, OAuth, JWT, browser APIs (Web Speech, SpeechSynthesis, MediaDevices)

**Cloud/DevOps:** Vercel, Supabase, Stripe, serverless functions, Deno runtime, CI/CD via GitHub

**Systems Design:** Response routing architecture, rate limiting, memory injection optimization, cost-per-query reduction, real-time voice pipeline

---

## GitHub README Highlights (for recruiters scanning your profile)

Key sections to emphasize in conversations:
1. **The response router** — shows systems thinking about cost + UX tradeoffs
2. **pgvector semantic memory** — shows ML infrastructure knowledge
3. **$0 infrastructure** — shows pragmatic engineering + business awareness
4. **100+ language handling** — shows understanding of internationalization at scale
5. **Full voice pipeline** — shows comfort with browser APIs and real-time systems
