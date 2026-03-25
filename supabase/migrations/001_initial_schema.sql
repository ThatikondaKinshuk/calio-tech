-- ============================================================
-- Cali'O Database Schema
-- Run in Supabase SQL Editor: Dashboard → SQL Editor → New Query
-- Enable pgvector first: Dashboard → Extensions → vector
-- ============================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "vector";

-- ============================================================
-- USERS
-- ============================================================
CREATE TABLE IF NOT EXISTS public.users (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email                 TEXT UNIQUE NOT NULL,
  phone                 TEXT UNIQUE,
  full_name             TEXT,
  avatar_url            TEXT,
  plan                  TEXT NOT NULL DEFAULT 'trial'
                          CHECK (plan IN ('trial','student','starter','plus','enterprise')),
  plan_expires_at       TIMESTAMPTZ,
  trial_started_at      TIMESTAMPTZ DEFAULT NOW(),
  student_verified      BOOLEAN DEFAULT FALSE,
  student_verified_at   TIMESTAMPTZ,
  stripe_customer_id    TEXT UNIQUE,
  preferred_language    TEXT DEFAULT 'en-US',
  fox_fur_color         TEXT DEFAULT 'red-brown',
  fox_eye_color         TEXT DEFAULT 'amber',
  fox_expression_preset TEXT DEFAULT 'warm',
  created_at            TIMESTAMPTZ DEFAULT NOW(),
  updated_at            TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- CONVERSATIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS public.conversations (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  title            TEXT,
  language         TEXT DEFAULT 'en-US',
  duration_seconds INTEGER DEFAULT 0,
  exchange_count   INTEGER DEFAULT 0,
  mood_tag         TEXT,
  topics           TEXT[],
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  ended_at         TIMESTAMPTZ
);

-- ============================================================
-- MESSAGES
-- ============================================================
CREATE TABLE IF NOT EXISTS public.messages (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id  UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  user_id          UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  role             TEXT NOT NULL CHECK (role IN ('user','assistant')),
  content          TEXT NOT NULL,
  created_at       TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- MEMORIES (with pgvector embeddings for semantic search)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.memories (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  category    TEXT NOT NULL DEFAULT 'general'
                CHECK (category IN ('career','travel','routine','interests','emotions','dates','relationships','general')),
  title       TEXT NOT NULL,
  description TEXT NOT NULL,
  embedding   VECTOR(768),   -- text-embedding-004 dimension
  is_permanent BOOLEAN DEFAULT FALSE,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Index for vector similarity search
CREATE INDEX IF NOT EXISTS memories_embedding_idx
  ON public.memories USING ivfflat (embedding vector_cosine_ops)
  WITH (lists = 100);

-- ============================================================
-- DIARY ENTRIES
-- ============================================================
CREATE TABLE IF NOT EXISTS public.diary_entries (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  content    TEXT NOT NULL,
  mood       TEXT,
  entry_date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- ACHIEVEMENTS
-- ============================================================
CREATE TABLE IF NOT EXISTS public.achievements (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  achievement_key TEXT NOT NULL,
  unlocked_at     TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, achievement_key)
);

-- ============================================================
-- STREAKS
-- ============================================================
CREATE TABLE IF NOT EXISTS public.streaks (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id                UUID NOT NULL UNIQUE REFERENCES public.users(id) ON DELETE CASCADE,
  current_streak         INTEGER DEFAULT 0,
  longest_streak         INTEGER DEFAULT 0,
  last_conversation_date DATE
);

-- ============================================================
-- USAGE LOGS (for rate limiting)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.usage_logs (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  log_date          DATE DEFAULT CURRENT_DATE,
  voice_count       INTEGER DEFAULT 0,
  chat_count        INTEGER DEFAULT 0,
  UNIQUE(user_id, log_date)
);

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- All tables: users can only read/write their own rows.
-- ============================================================
ALTER TABLE public.users          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.memories       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.diary_entries  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.streaks        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.usage_logs     ENABLE ROW LEVEL SECURITY;

-- Users policies
CREATE POLICY "users_select_own"  ON public.users FOR SELECT  USING (auth.uid() = id);
CREATE POLICY "users_update_own"  ON public.users FOR UPDATE  USING (auth.uid() = id);
CREATE POLICY "users_insert_own"  ON public.users FOR INSERT  WITH CHECK (auth.uid() = id);

-- Conversations policies
CREATE POLICY "convos_all_own" ON public.conversations FOR ALL USING (auth.uid() = user_id);

-- Messages policies
CREATE POLICY "messages_all_own" ON public.messages FOR ALL USING (auth.uid() = user_id);

-- Memories policies
CREATE POLICY "memories_all_own" ON public.memories FOR ALL USING (auth.uid() = user_id);

-- Diary policies
CREATE POLICY "diary_all_own" ON public.diary_entries FOR ALL USING (auth.uid() = user_id);

-- Achievements policies
CREATE POLICY "achievements_all_own" ON public.achievements FOR ALL USING (auth.uid() = user_id);

-- Streaks policies
CREATE POLICY "streaks_all_own" ON public.streaks FOR ALL USING (auth.uid() = user_id);

-- Usage logs policies
CREATE POLICY "usage_all_own" ON public.usage_logs FOR ALL USING (auth.uid() = user_id);

-- ============================================================
-- TRIGGERS: auto-update updated_at
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER users_updated_at    BEFORE UPDATE ON public.users    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER memories_updated_at BEFORE UPDATE ON public.memories FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================
-- TRIGGER: create user profile on auth.users insert
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'avatar_url'
  );
  INSERT INTO public.streaks (user_id) VALUES (NEW.id);
  -- Insert permanent first-conversation-anniversary memory slot
  INSERT INTO public.memories (user_id, category, title, description, is_permanent)
  VALUES (NEW.id, 'relationships', 'First Conversation Anniversary', 'The day our friendship began.', TRUE);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- FUNCTION: semantic memory search via pgvector
-- ============================================================
CREATE OR REPLACE FUNCTION match_memories(
  query_embedding VECTOR(768),
  match_user_id   UUID,
  match_count     INT DEFAULT 3
)
RETURNS TABLE (
  id          UUID,
  category    TEXT,
  title       TEXT,
  description TEXT,
  similarity  FLOAT
)
LANGUAGE sql STABLE AS $$
  SELECT
    id, category, title, description,
    1 - (embedding <=> query_embedding) AS similarity
  FROM public.memories
  WHERE user_id = match_user_id
    AND embedding IS NOT NULL
  ORDER BY embedding <=> query_embedding
  LIMIT match_count;
$$;

-- ============================================================
-- FUNCTION: get yearly wrapped stats
-- ============================================================
CREATE OR REPLACE FUNCTION get_year_wrapped(p_user_id UUID, p_year INT)
RETURNS JSON
LANGUAGE sql STABLE AS $$
  SELECT json_build_object(
    'total_conversations', COUNT(DISTINCT c.id),
    'total_seconds',       COALESCE(SUM(c.duration_seconds), 0),
    'languages_used',      COUNT(DISTINCT c.language),
    'longest_streak',      COALESCE(MAX(s.longest_streak), 0),
    'memories_created',    COUNT(DISTINCT m.id),
    'top_language',        MODE() WITHIN GROUP (ORDER BY c.language)
  )
  FROM public.conversations c
  LEFT JOIN public.streaks s ON s.user_id = p_user_id
  LEFT JOIN public.memories m ON m.user_id = p_user_id
  WHERE c.user_id = p_user_id
    AND EXTRACT(YEAR FROM c.created_at) = p_year;
$$;
