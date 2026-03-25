// supabase/functions/memory-save/index.ts
// Memory extraction powered by Groq (free) — llama-3.1-8b-instant
// Embeddings: skipped on free tier (uses recency-based retrieval instead)
// Deploy: supabase functions deploy memory-save

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

async function extractMemories(conversationText: string): Promise<
  Array<{ category: string; title: string; description: string }>
> {
  const prompt = `Extract 0–3 important, lasting facts about the user from this conversation.
Return ONLY a valid JSON array. No explanation, no markdown, no code block. Just the array.
Format: [{"category":"...","title":"...","description":"..."}]
Categories: career, travel, routine, interests, emotions, dates, relationships
Rules:
- Only extract genuinely meaningful, lasting facts (not transient remarks)
- If nothing meaningful exists, return []
- Keep descriptions concise (1 sentence)

Conversation:
${conversationText.slice(0, 3000)}`

  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${Deno.env.get('GROQ_API_KEY')}`,
    },
    body: JSON.stringify({
      model: 'llama-3.1-8b-instant',
      messages: [
        { role: 'system', content: 'You are a memory extraction assistant. Return only valid JSON arrays, nothing else.' },
        { role: 'user', content: prompt },
      ],
      max_tokens: 300,
      temperature: 0.1,
    }),
  })

  if (!res.ok) return []

  const data = await res.json()
  const raw = data.choices?.[0]?.message?.content?.trim() || '[]'

  // Safely parse JSON
  try {
    const match = raw.match(/\[[\s\S]*\]/)
    if (!match) return []
    return JSON.parse(match[0]).slice(0, 3)
  } catch {
    return []
  }
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    )

    const authHeader = req.headers.get('Authorization')
    if (!authHeader) return new Response('Unauthorized', { status: 401 })
    const { data: { user } } = await supabase.auth.getUser(authHeader.replace('Bearer ', ''))
    if (!user) return new Response('Unauthorized', { status: 401 })

    const { conversationId, messages } = await req.json()

    if (!messages?.length) return new Response(JSON.stringify({ saved: 0 }), { headers: corsHeaders })

    // Build conversation text for extraction
    const conversationText = messages
      .map((m: { role: string; content: string }) =>
        `${m.role === 'user' ? 'User' : 'Cali'}: ${m.content}`
      )
      .join('\n')

    const memories = await extractMemories(conversationText)

    // Save extracted memories (no embeddings on free tier — recency search used instead)
    let saved = 0
    for (const mem of memories) {
      const { error } = await supabase.from('memories').insert({
        user_id:     user.id,
        category:    mem.category || 'general',
        title:       mem.title,
        description: mem.description,
        // embedding: null  — omitted on free tier; chat func uses recency-based retrieval
      })
      if (!error) saved++
    }

    // Mark conversation as ended
    if (conversationId) {
      await supabase.from('conversations')
        .update({ ended_at: new Date().toISOString() })
        .eq('id', conversationId)
    }

    // Update streak
    await updateStreak(supabase, user.id)

    // Check achievements
    await checkAchievements(supabase, user.id)

    return new Response(
      JSON.stringify({ saved }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (err) {
    console.error('Memory save error:', err)
    return new Response(
      JSON.stringify({ error: 'failed', saved: 0 }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})

async function updateStreak(supabase: ReturnType<typeof createClient>, userId: string) {
  const today = new Date().toISOString().split('T')[0]
  const { data: streak } = await supabase
    .from('streaks').select('*').eq('user_id', userId).single()

  if (!streak) return

  const last = streak.last_conversation_date
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0]

  let newStreak = 1
  if (last === today) return                    // already counted today
  if (last === yesterday) newStreak = streak.current_streak + 1  // consecutive

  await supabase.from('streaks').update({
    current_streak:         newStreak,
    longest_streak:         Math.max(newStreak, streak.longest_streak),
    last_conversation_date: today,
  }).eq('user_id', userId)
}

async function checkAchievements(supabase: ReturnType<typeof createClient>, userId: string) {
  const { count: convCount } = await supabase
    .from('conversations').select('*', { count: 'exact', head: true }).eq('user_id', userId)
  const { data: streak } = await supabase
    .from('streaks').select('current_streak, longest_streak').eq('user_id', userId).single()
  const { count: memCount } = await supabase
    .from('memories').select('*', { count: 'exact', head: true }).eq('user_id', userId)

  const toUnlock: string[] = []
  const c = convCount || 0
  const s = streak?.current_streak || 0
  const ls = streak?.longest_streak || 0
  const m = memCount || 0

  if (c >= 1)   toUnlock.push('first_conversation')
  if (c >= 10)  toUnlock.push('ten_conversations')
  if (c >= 100) toUnlock.push('hundred_conversations')
  if (s >= 7)   toUnlock.push('week_warrior')
  if (ls >= 30) toUnlock.push('month_master')
  if (m >= 20)  toUnlock.push('memory_builder')

  for (const key of toUnlock) {
    await supabase.from('achievements').upsert(
      { user_id: userId, achievement_key: key },
      { onConflict: 'user_id,achievement_key', ignoreDuplicates: true }
    )
  }
}
