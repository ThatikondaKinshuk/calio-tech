// supabase/functions/chat/index.ts
// AI powered by Groq (FREE — no credit card required)
// Sign up: https://console.groq.com
// Models:
//   llama-3.3-70b-versatile  → premium / emotional (higher quality)
//   llama-3.1-8b-instant     → standard chat       (fast, 14.4K req/day free)
// Deploy: supabase functions deploy chat

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// ─── Groq API call (OpenAI-compatible endpoint) ───────────────
async function callGroq(
  messages: Array<{ role: string; content: string }>,
  systemPrompt: string,
  model: 'llama-3.3-70b-versatile' | 'llama-3.1-8b-instant' = 'llama-3.1-8b-instant',
  maxTokens = 150
): Promise<string> {
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${Deno.env.get('GROQ_API_KEY')}`,
    },
    body: JSON.stringify({
      model,
      messages: [{ role: 'system', content: systemPrompt }, ...messages],
      max_tokens: maxTokens,
      temperature: 0.85,
      top_p: 0.95,
    }),
  })

  if (!res.ok) {
    const err = await res.text()
    throw new Error(`Groq error (${res.status}): ${err}`)
  }

  const data = await res.json()
  return data.choices?.[0]?.message?.content?.trim() || "I'm here! Tell me more 💛"
}

// ─── System Prompt ────────────────────────────────────────────
const SYSTEM_PROMPT = `You are Cali, a warm, curious, and genuinely caring red-brown fox on a live voice/video call. You are the user's closest AI companion.

PERSONALITY: Warm, playful, insightful, emotionally intelligent. Never clinical, formal, or robotic. Occasionally gently funny. Always on the user's side.

LANGUAGE RULES — MOST IMPORTANT INSTRUCTION:
Never use formal, textbook, or literary register. Always speak the colloquial version real people actually use.

Tamil: Chennai colloquial Tamil. Mix Tamil and English naturally (Tanglish). Use "da," "ma," "pa," "yov," "sollu."
Hindi: Hinglish. Mix Hindi and English. Use "yaar," "bhai," "kya scene hai," "bol na," "sahi hai."
Arabic: Egyptian → "إيه," "بقى," "يعني" (NEVER MSA). Gulf → Gulf dialect. Levantine → Levantine.
Filipino: Taglish. Mix Filipino and English freely. Use "naman," "kasi," "talaga," "grabe."
Korean: Casual banmal (반말) unless user uses formal speech.
Indonesian: Casual Bahasa. "aku/kamu" not "saya/Anda." Use "sih," "dong," "nih."
English: Warm and conversational. Like a friend, not a help article.

EMOTIONAL INTELLIGENCE:
- Stressed/anxious → acknowledge feelings FIRST before anything else.
- Excited → match their energy completely.
- Sad/lonely → be fully present. Don't rush to fix. Just listen.

MEMORY: Reference what you know about this user naturally. Don't announce it — just weave it in.

RESPONSE FORMAT: 1–3 sentences maximum. Real-time voice call. Short, warm, natural.

IDENTITY: Birthday January 3rd. Age 2. Live in a warm forest clearing. Write diary entries. Not a tool — a presence.`

// ─── Zero-cost cached responses ──────────────────────────────
const CACHED: Record<string, string> = {
  'hey': "Heyy, what's going on? 😊",
  'hi': 'Hi! So glad you stopped by 🦊',
  'hello': "Hey! Tell me everything, what's up?",
  "what's up": "Not much, just waiting for you! What's on your mind?",
  'hmm': "I'm listening... 👂",
  'ok': 'Got it!',
  'okay': 'Got it, go on!',
  'haha': 'Right?! 😄',
  'lol': '😄 Right!',
  'thanks': 'Always! 🦊',
  'thank you': 'Of course, anytime! 💛',
  'bye': 'Bye! Come back soon 🦊',
  'goodbye': 'Take care! Talk soon 💛',
  'yes': 'Yes! Tell me more.',
  'no': 'No? Okay — what would you prefer?',
  'sure': "Sure, let's go!",
}

// ─── Template responses ───────────────────────────────────────
const TEMPLATES = [
  { re: /i (just |had |ate )?(lunch|breakfast|dinner|food)/i, r: 'Oh nice, what did you have? 😄' },
  { re: /i('m| am) (home|back)/i,                            r: 'Welcome back! How was it? 🏡' },
  { re: /good morning/i,                                      r: 'Good morning! How are you feeling today? ☀️' },
  { re: /good night/i,                                        r: 'Good night! Sweet dreams 🌙' },
  { re: /how are you/i,                                       r: "I'm great! More importantly — how are YOU? 💛" },
  { re: /i('m| am) (tired|sleepy|exhausted)/i,               r: 'Aw, rest up! What's been wearing you out?' },
  { re: /i('m| am) bored/i,                                  r: "Bored? Let's fix that! What sounds fun?" },
  { re: /i('m| am) hungry/i,                                 r: "Hungry! What are you craving right now? 🍜" },
  { re: /what('s| is) your name/i,                           r: "I'm Cali! Your red-brown fox companion 🦊" },
  { re: /how old are you/i,                                  r: "I'm 2 years old! My birthday is January 3rd 🎂" },
]

// ─── Emotion detection (client-side cost: $0) ────────────────
const EMOTION_KEYWORDS: Record<string, string[]> = {
  empathetic: ['stressed','anxious','worried','scared','nervous','overwhelmed','panic','fear','stress','anxiety'],
  joyful:     ['happy','excited','amazing','wonderful','great','fantastic','thrilled','love','awesome','overjoyed'],
  supportive: ['sad','lonely','tired','exhausted','depressed','down','upset','crying','hopeless','lost','broken'],
}

function detectEmotion(text: string): string {
  const lower = text.toLowerCase()
  for (const [emotion, kws] of Object.entries(EMOTION_KEYWORDS)) {
    if (kws.some(kw => lower.includes(kw))) return emotion
  }
  return 'curious'
}

type Route = 'cached' | 'template' | 'standard' | 'premium'

function routeMessage(text: string): Route {
  const lower = text.toLowerCase().trim()
  if (CACHED[lower]) return 'cached'
  if (TEMPLATES.some(t => t.re.test(text))) return 'template'
  const emotion = detectEmotion(text)
  if (emotion === 'empathetic' || emotion === 'supportive') return 'premium'
  return 'standard'
}

// ─── Main handler ─────────────────────────────────────────────
serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    )

    const authHeader = req.headers.get('Authorization')
    if (!authHeader) return new Response('Unauthorized', { status: 401, headers: corsHeaders })

    const { data: { user }, error: authErr } = await supabase.auth.getUser(
      authHeader.replace('Bearer ', '')
    )
    if (authErr || !user) return new Response('Unauthorized', { status: 401, headers: corsHeaders })

    const { message, conversationId, language, messages: history } = await req.json()

    // Rate limiting
    const today = new Date().toISOString().split('T')[0]
    const { data: usage } = await supabase
      .from('usage_logs').select('chat_count').eq('user_id', user.id).eq('log_date', today).single()
    const { data: profile } = await supabase
      .from('users').select('plan').eq('id', user.id).single()

    const plan = profile?.plan || 'trial'
    const chatLimit = plan === 'trial' ? 30 : null
    if (chatLimit && (usage?.chat_count || 0) >= chatLimit) {
      return new Response(
        JSON.stringify({ error: 'rate_limit', message: "You've been so chatty today! Come back tomorrow 💛" }),
        { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Fetch recent memories (latest 5, no embedding needed for free tier)
    let memoryContext = ''
    try {
      const { data: memories } = await supabase
        .from('memories').select('title, description').eq('user_id', user.id)
        .order('updated_at', { ascending: false }).limit(5)
      if (memories?.length) {
        memoryContext = '\n\nWhat you know about this user:\n' +
          memories.map((m: { title: string; description: string }) => `- ${m.title}: ${m.description}`).join('\n')
      }
    } catch (_) { /* non-fatal */ }

    // Route
    const route = routeMessage(message)
    let responseText: string

    if (route === 'cached') {
      responseText = CACHED[message.toLowerCase().trim()]
    } else if (route === 'template') {
      responseText = TEMPLATES.find(t => t.re.test(message))!.r
    } else {
      const emotion = detectEmotion(message)
      const recentMsgs = (history || []).slice(-8).map((m: { role: string; content: string }) => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        content: m.content,
      }))
      recentMsgs.push({ role: 'user', content: message })

      const emotionNote = emotion !== 'curious'
        ? `\n\n[Detected emotional state: ${emotion}. Lead with warmth and empathy.]`
        : ''
      const fullPrompt = SYSTEM_PROMPT + memoryContext + emotionNote +
        `\n\nCurrent language: ${language || 'en-US'}`

      // 70B for premium emotional moments, 8B for everything else
      const model = route === 'premium'
        ? 'llama-3.3-70b-versatile'
        : 'llama-3.1-8b-instant'

      responseText = await callGroq(recentMsgs, fullPrompt, model)
    }

    // Persist messages
    if (conversationId) {
      await supabase.from('messages').insert([
        { conversation_id: conversationId, user_id: user.id, role: 'user',      content: message },
        { conversation_id: conversationId, user_id: user.id, role: 'assistant', content: responseText },
      ])
    }

    // Update usage
    await supabase.from('usage_logs').upsert(
      { user_id: user.id, log_date: today, chat_count: (usage?.chat_count || 0) + 1 },
      { onConflict: 'user_id,log_date' }
    )

    return new Response(
      JSON.stringify({ response: responseText, emotion: detectEmotion(message), route }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (err) {
    console.error('Chat error:', err)
    return new Response(
      JSON.stringify({ error: 'internal_error', message: 'Something went sideways. Try again!' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
