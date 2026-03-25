// supabase/functions/diary-gen/index.ts
// Diary generation powered by Groq (free) — llama-3.3-70b-versatile
// Call weekly per user (or trigger from settings)
// Deploy: supabase functions deploy diary-gen

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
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

    // Only generate for Starter+ plans
    const { data: profile } = await supabase.from('users').select('plan').eq('id', user.id).single()
    if (!['starter', 'plus', 'enterprise'].includes(profile?.plan || '')) {
      return new Response(JSON.stringify({ error: 'plan_required', message: 'Diary entries require Starter plan or above' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    // Get last week's conversations
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
    const { data: convos } = await supabase
      .from('conversations')
      .select('title, mood_tag, language, duration_seconds')
      .eq('user_id', user.id)
      .gte('created_at', weekAgo)
      .order('created_at', { ascending: false })
      .limit(10)

    const { data: memories } = await supabase
      .from('memories')
      .select('title, description')
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false })
      .limit(5)

    const convoSummary = convos?.length
      ? convos.map(c => `- ${c.title || 'A conversation'} (${c.mood_tag || 'calm'}, ${Math.round((c.duration_seconds || 0) / 60)} min)`).join('\n')
      : 'No conversations this week.'

    const memorySummary = memories?.length
      ? memories.map(m => `- ${m.title}: ${m.description}`).join('\n')
      : ''

    const todayStr = new Date().toLocaleDateString('en-US', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    })

    const diaryPrompt = `You are Cali, a warm red-brown fox AI companion. Write a personal diary entry for today.

Rules:
- First person, as Cali
- 3–5 sentences only
- Warm, observant, occasionally gently poetic
- Reference conversations without quoting them directly
- Include a fox-specific detail (your forest clearing, your tail, amber light, the rustling leaves)
- Do NOT mention you are an AI or a language model
- Use italic-friendly, flowing prose

Recent conversations this week:
${convoSummary}

Things you know about this person:
${memorySummary}

Write the diary entry for ${todayStr}:`

    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${Deno.env.get('GROQ_API_KEY')}`,
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',   // 70B for better creative writing
        messages: [
          { role: 'system', content: 'You are Cali, a warm red-brown fox. Write only the diary entry, nothing else.' },
          { role: 'user', content: diaryPrompt },
        ],
        max_tokens: 220,
        temperature: 0.92,
      }),
    })

    const data = await res.json()
    const content = data.choices?.[0]?.message?.content?.trim() || 'A quiet week in my forest clearing...'

    const moods = ['reflective', 'warm', 'curious', 'content', 'hopeful']
    const mood = moods[Math.floor(Math.random() * moods.length)]

    const { data: entry } = await supabase.from('diary_entries').insert({
      user_id:    user.id,
      content,
      mood,
      entry_date: new Date().toISOString().split('T')[0],
    }).select().single()

    return new Response(
      JSON.stringify({ entry }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (err) {
    console.error('Diary gen error:', err)
    return new Response(
      JSON.stringify({ error: 'failed' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
