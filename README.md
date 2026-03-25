# Cali'O — AI Companion for 100+ Languages 🦊

> *An AI companion that speaks the real, warm, colloquial version of your language — not textbook Tamil, not formal Hindi, not MSA Arabic. The one that sounds like a friend.*

[![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)](https://nextjs.org)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-green?logo=supabase)](https://supabase.com)
[![Groq](https://img.shields.io/badge/Groq-Llama_3.3_70B-orange?logo=meta)](https://console.groq.com)
[![Vercel](https://img.shields.io/badge/Deployed-Vercel-black?logo=vercel)](https://vercel.com)
[![License](https://img.shields.io/badge/License-MIT-yellow)](LICENSE)

---

## 📋 Project Overview

Cali'O is a full-stack AI companion platform built around a single unaddressed insight: **4.2 billion smartphone users whose first language isn't English have never had an AI built for them.**

The product delivers a live video-call-style interface with an animated fox character (Cali) that:
- Speaks colloquial Tamil, Hinglish, Taglish, Egyptian Arabic, and 96+ more languages
- Remembers everything across sessions using persistent vector memory (pgvector)
- Maintains persistent emotional relationships, diary entries, and a birthday
- Uses a smart cost router that reduces AI spend by 70%+ while feeling more human

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     Frontend (Next.js 14)                │
│  Landing · Auth · Onboarding · Dashboard · Call Screen  │
│  History · Topics · Goals · Achievements · Wrapped      │
└──────────────────────┬──────────────────────────────────┘
                       │ HTTPS / JWT
┌──────────────────────▼──────────────────────────────────┐
│                  Supabase Platform                       │
│  ┌─────────────┐  ┌──────────────┐  ┌───────────────┐  │
│  │  Auth (JWT) │  │  PostgreSQL  │  │  Edge Funcs   │  │
│  │  Google SSO │  │  + pgvector  │  │  (Deno/TS)    │  │
│  └─────────────┘  └──────────────┘  └───────────────┘  │
└──────────────────────┬──────────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────────┐
│                  External Services                       │
│  Groq + Llama 3.3/8B     │  Stripe  │  Resend Email   │
│  text-embedding-004        │  SheerID │  PostHog        │
└─────────────────────────────────────────────────────────┘
```

### Response Router (Cost Optimization Engine)

```
User Message
     │
     ▼
┌────────────────────────────────────────┐
│            Response Router             │
│                                        │
│  isSimple? ──► Cached Response  (FREE) │
│  isTemplate?─► Template         (FREE) │
│  isEmotional?► Premium AI       (10%)  │
│  default  ──► Groq Llama 8B    (80%)  │
└────────────────────────────────────────┘
```

This architecture cuts AI API costs by **50–70%** while making interactions feel more natural.

---

## 🛠️ Tech Stack

| Layer        | Technology                    | Why                                    |
|--------------|-------------------------------|----------------------------------------|
| Frontend     | Next.js 14 App Router         | RSC, file-based routing, Vercel deploy |
| Styling      | Tailwind CSS + Custom CSS     | Utility-first + design token system   |
| State        | Zustand + localStorage persist| Lightweight, no boilerplate           |
| Backend      | Supabase Edge Functions (Deno)| Serverless, co-located with DB        |
| Database     | Supabase PostgreSQL           | RLS security, triggers, functions     |
| Vector DB    | pgvector (in Supabase)        | Semantic memory search                |
| AI (standard)| Groq + Llama 3.1 8B Instant   | Free, 14.4K req/day, 800+ tok/sec    |
| AI (premium) | Groq + Llama 3.3 70B          | Free, 1K req/day, highest quality    |
| Embeddings   | Skipped on free tier          | Recency-based memory retrieval       |
| Voice In     | Web Speech API                | Browser-native, zero cost             |
| Voice Out    | SpeechSynthesis API           | Browser-native, zero cost             |
| Auth         | Supabase Auth + Google OAuth  | JWT, SSR helpers, RLS integration     |
| Payments     | Stripe Checkout + Webhooks    | Hosted checkout, subscription mgmt   |
| Email        | Resend                        | 3k/month free, transactional email   |
| Analytics    | PostHog                       | 1M events/month free, session replay |
| Hosting      | Vercel Hobby Tier             | Free, auto-deploy from GitHub         |

**Total infrastructure cost at launch: $0/month**

---

## 🗂️ Project Structure

```
calio/
├── src/
│   ├── app/                      # Next.js App Router pages
│   │   ├── page.tsx              # Landing / Welcome screen
│   │   ├── auth/
│   │   │   ├── signin/           # Sign in page
│   │   │   ├── signup/           # Sign up page
│   │   │   └── callback/         # OAuth callback handler
│   │   ├── onboarding/           # 3-step onboarding flow
│   │   ├── dashboard/            # Home dashboard
│   │   ├── call/                 # Voice call screen (main feature)
│   │   │   └── summary/          # Post-call summary
│   │   ├── topics/               # Conversation topics browser
│   │   ├── goals/                # Goals & challenges
│   │   ├── achievements/         # Achievement gallery
│   │   ├── history/              # Conversation history
│   │   ├── wrapped/              # Year wrapped stats
│   │   ├── pricing/              # Subscription plans
│   │   ├── settings/             # Profile & preferences
│   │   └── api/
│   │       └── checkout/         # Stripe checkout route
│   ├── components/
│   │   └── FoxAvatar.tsx         # Animated SVG fox with lip sync
│   ├── hooks/
│   │   └── useVoiceCall.ts       # STT → AI → TTS orchestration
│   ├── lib/
│   │   ├── supabase.ts           # Supabase client + TypeScript types
│   │   ├── store.ts              # Zustand global state
│   │   ├── languages.ts          # 100+ language definitions
│   │   └── lipSync.ts            # Lip sync engine
│   └── styles/
│       └── globals.css           # Design tokens + component classes
├── supabase/
│   ├── functions/
│   │   ├── chat/                 # AI chat endpoint (Groq + Llama)
│   │   ├── memory-save/          # Memory extraction & embedding
│   │   ├── diary-gen/            # Weekly diary generation
│   │   └── stripe-webhook/       # Payment event handler
│   └── migrations/
│       └── 001_initial_schema.sql # Complete DB schema
├── .env.example                  # Environment variables template
├── tailwind.config.js
├── tsconfig.json
└── README.md
```

---

## ✨ Key Features & Engineering Highlights

### 1. Animated SVG Fox with Lip Sync
- Hand-crafted SVG fox with 8 distinct body part animations (breathing, floating, tail sway, ear twitches, blinking, cheek pulse, stage glow, ripple rings)
- Phoneme-to-viseme mapping drives 7 mouth shapes in real-time at 10 chars/second
- CSS `transition: d 0.06s ease-out` on SVG path produces smooth morphing, not snapping
- Fox appearance customisable on Plus plan (6 fur colors × 5 eye colors)

### 2. Smart Response Router
Eliminates up to 80% of AI API calls through 4-tier routing:
- **Cached** (FREE): ~50 hardcoded responses for greetings/fillers
- **Template** (FREE): Regex pattern → human-feeling response
- **Standard AI** (80%): Groq + Llama 3.1 8B for standard conversation
- **Premium AI** (10–15%): Emotion-triggered for empathetic moments

### 3. Semantic Memory with pgvector
- After every conversation, Groq + Llama extracts 0–3 lasting facts
- Each fact embedded with `text-embedding-004` (768 dimensions)
- At inference: user message embedded → cosine similarity search → top-3 memories injected into context
- Same quality response at **70% fewer tokens** vs. full history injection

### 4. Full Voice Loop
```
getUserMedia → SpeechRecognition (STT)
    → interim results display (teleprompter)
    → final transcript → Edge Function
    → Groq/Llama response
    → SpeechSynthesis (TTS) + lip sync engine
    → 500ms pause → restart listening
```
Cancels synthesis immediately on user speech start (prevents feedback, saves tokens).

### 5. Emotion Detection & Adaptive AI
Client-side keyword classifier (zero cost) → appends emotional context to AI prompt → triggers emotion pill UI update → routes to premium model for empathetic moments.

### 6. Row-Level Security
Every Supabase table has RLS policies enforcing `auth.uid() = user_id`. Users can only ever read/write their own data — enforced at the database level, not application level.

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- [Supabase account](https://supabase.com) (free)
- [Groq account](https://console.groq.com) — free API key, no credit card
- [Vercel account](https://vercel.com) for deployment (free Hobby tier)
- [Stripe account](https://stripe.com) for payments (free to set up, pays per transaction)

### 1. Clone and install

```bash
git clone https://github.com/yourusername/calio.git
cd calio
npm install
```

### 2. Set up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Enable the `vector` extension: Dashboard → Extensions → Search "vector" → Enable
3. Run the schema: Dashboard → SQL Editor → paste `supabase/migrations/001_initial_schema.sql` → Run
4. Enable Google OAuth: Dashboard → Authentication → Providers → Google → Enable
5. Copy your project URL and anon key

### 3. Configure environment

```bash
cp .env.example .env.local
# Fill in all values in .env.local
```

### 4. Deploy Edge Functions

```bash
# Install Supabase CLI
npm install -g supabase

# Login and link project
supabase login
supabase link --project-ref your-project-ref

# Set secrets
supabase secrets set GROQ_API_KEY=your-groq-key        # console.groq.com → free
supabase secrets set STRIPE_SECRET_KEY=your-key
supabase secrets set STRIPE_WEBHOOK_SECRET=your-key
supabase secrets set RESEND_API_KEY=your-key

# Deploy all functions
supabase functions deploy chat
supabase functions deploy memory-save
supabase functions deploy diary-gen
supabase functions deploy stripe-webhook
```

### 5. Set up Stripe

```bash
# Install Stripe CLI for local webhook testing
stripe listen --forward-to localhost:3000/api/checkout

# Create products and prices in Stripe Dashboard
# Student: $7/month
# Starter: $12/month
# Plus: $17/month
# Copy the price IDs to .env.local
```

### 6. Run locally

```bash
npm run dev
# Open http://localhost:3000
```

### 7. Deploy to Vercel

```bash
# Push to GitHub, then import in Vercel dashboard
# Add all environment variables from .env.local
# Vercel auto-deploys on every push to main
```

---

## 📊 Database Schema

```sql
users          -- profiles, plan, fox customisation
conversations  -- sessions with metadata
messages       -- full message history
memories       -- extracted facts with 768-dim embeddings
diary_entries  -- AI-generated weekly diary
achievements   -- unlocked achievement keys
streaks        -- current and longest streak
usage_logs     -- daily rate limiting counters
```

All tables protected by Row Level Security. Semantic search via `match_memories()` function using pgvector cosine distance.

---

## 💰 Cost Architecture

| Component      | Free Tier Limit              | Our Usage           |
|----------------|------------------------------|---------------------|
| Vercel         | 100GB bandwidth/month        | ~1GB at launch      |
| Supabase       | 500MB DB, 2GB bandwidth      | <100MB at launch    |
| Groq Llama 8B  | 14,400 req/day free          | ~2K req/day launch  |
| SpeechAPI      | Browser-native               | $0 always           |
| SynthesisAPI   | Browser-native               | $0 always           |
| Resend         | 3,000 emails/month           | <500 at launch      |
| PostHog        | 1M events/month              | <100k at launch     |
| **Total**      |                              | **$0/month**        |

Revenue from first 50 subscribers (~$600/month) funds Phase 2 upgrades (Deepgram + ElevenLabs).

---

## 🗺️ Roadmap

- **Phase 1** (now): Launch — Supabase + Groq (Llama) + Stripe + browser speech
- **Phase 2** (Month 3): Replace Web Speech with Deepgram Nova-2; SpeechSynthesis with ElevenLabs Multilingual v2
- **Phase 3** (Month 5): Flutter mobile app (iOS + Android)
- **Phase 4** (Month 8): Community feed + Enterprise workspace dashboard
- **Phase 5** (Year 2): Cultural Coaching Mode, Cali writes letters, conversation recap podcasts

---

## 🏆 Competitive Positioning

|                    | Emotional Depth | Language Authenticity |
|--------------------|-----------------|-----------------------|
| ChatGPT / Gemini   | Medium          | Low (formal only)     |
| Replika            | High            | Low (English only)    |
| Character.ai       | Low–Medium      | Low                   |
| Duolingo           | Low             | Medium (structured)   |
| **Cali'O**         | **High**        | **High (colloquial)** |

The lower-right quadrant is empty. That's the defensible position.

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

---

## 🤝 Contributing

Pull requests welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) first.

---

*Built with 🦊 by [Your Name] · [calio.app](https://calio.app)*
