'use client'
// src/app/call/page.tsx — The primary Voice Call Screen

import { useEffect, useRef, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import FoxAvatar, { type FoxState } from '@/components/FoxAvatar'
import { useVoiceCall, formatTimer } from '@/hooks/useVoiceCall'
import { useAppStore } from '@/lib/store'
import { LANGUAGES, getLanguage } from '@/lib/languages'
import { createClient } from '@/lib/supabase'
import type { Database } from '@/lib/supabase'

type Memory      = Database['public']['Tables']['memories']['Row']
type DiaryEntry  = Database['public']['Tables']['diary_entries']['Row']
type Message     = Database['public']['Tables']['messages']['Row']

const EMOTION_LABELS: Record<string, { label: string; cls: string }> = {
  curious:    { label: 'Warm and curious',  cls: 'emotion-curious' },
  empathetic: { label: 'Empathetic mode',   cls: 'emotion-empathetic' },
  joyful:     { label: 'Sharing joy',       cls: 'emotion-joyful' },
  supportive: { label: 'Here for you',      cls: 'emotion-supportive' },
}

const WAVE_HEIGHTS = [30, 55, 75, 45, 65, 80, 40, 60, 70, 35, 55, 45]
const WAVE_DELAYS  = [0, 0.15, 0.3, 0.1, 0.25, 0.4, 0.05, 0.2, 0.35, 0.12, 0.28, 0.18]

function generateMeetingId(): string {
  const part = () => Math.floor(100 + Math.random() * 900).toString()
  return `${part()}-${part()}-${part()}`
}

export default function CallPage() {
  const router = useRouter()
  const supabase = createClient()
  const store = useAppStore()

  const {
    startCall, endCall, startListening, toggleMute,
    isCallActive, isRecording, isBusy, isMuted,
    sessionTimer, caliResponse, interimText, currentEmotion,
  } = useVoiceCall()

  const [sidebar, setSidebar] = useState<'chat' | 'memory' | 'diary'>('chat')
  const [showLangMenu, setShowLangMenu] = useState(false)
  const [memories, setMemories]    = useState<Memory[]>([])
  const [diary, setDiary]          = useState<DiaryEntry[]>([])
  const [chatInput, setChatInput]  = useState('')
  const [meetingId]                = useState(generateMeetingId)
  const [userFurColor]             = useState<'red-brown'>('red-brown')

  const chatEndRef = useRef<HTMLDivElement>(null)

  // Derive fox state
  const foxState: FoxState = isRecording ? 'listening'
    : isBusy      ? 'thinking'
    : caliResponse ? 'speaking'
    : 'idle'

  // Teleprompter word rendering
  const words = caliResponse ? caliResponse.split(' ') : []

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [store.messages])

  // Load memories & diary on mount
  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/auth/signin'); return }

      const [{ data: mems }, { data: d }] = await Promise.all([
        supabase.from('memories').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(20),
        supabase.from('diary_entries').select('*').eq('user_id', user.id).order('entry_date', { ascending: false }).limit(10),
      ])
      setMemories(mems || [])
      setDiary(d || [])
    }
    load()
  }, [])

  const handleEndCall = async () => {
    await endCall()
    router.push('/call/summary')
  }

  const handleLangSwitch = (code: string, name: string) => {
    store.setLanguage(code, name)
    setShowLangMenu(false)
  }

  const handleChatSend = async () => {
    if (!chatInput.trim() || isBusy) return
    const text = chatInput.trim()
    setChatInput('')

    // Reuse voice message handler
    store.addMessage({
      id: crypto.randomUUID(),
      conversation_id: store.conversationId || '',
      user_id: '',
      role: 'user',
      content: text,
      created_at: new Date().toISOString(),
    })
    // The voice hook handles the AI call; for text we trigger manually
    store.setBusy(true)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) return
      const res = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${session.access_token}` },
        body: JSON.stringify({ message: text, conversationId: store.conversationId, language: store.languageCode, messages: store.messages.slice(-8) }),
      })
      const { response } = await res.json()
      store.addMessage({
        id: crypto.randomUUID(),
        conversation_id: store.conversationId || '',
        user_id: '',
        role: 'assistant',
        content: response,
        created_at: new Date().toISOString(),
      })
    } finally {
      store.setBusy(false)
    }
  }

  const currentLang = getLanguage(store.languageCode)
  const emotionInfo = EMOTION_LABELS[currentEmotion] || EMOTION_LABELS.curious

  return (
    <div className="flex h-screen bg-navy overflow-hidden">

      {/* ══════════════════════════════════════════════
          LEFT: Video stage
      ══════════════════════════════════════════════ */}
      <div className="flex-1 relative flex flex-col min-w-0">

        {/* Aurora + tree bg */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="aurora-1" style={{ opacity: isCallActive ? 1 : 0.5, transition: 'opacity 0.5s' }} />
          <div className="aurora-2" style={{ opacity: isCallActive ? 1 : 0.5, transition: 'opacity 0.5s' }} />
          {/* Subtle grid */}
          <div className="absolute inset-0 opacity-3"
            style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,.03) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.03) 1px,transparent 1px)', backgroundSize: '40px 40px' }} />
          {/* Tree silhouettes */}
          <svg className="tree-silhouette left-0 opacity-8" width="140" height="220" viewBox="0 0 180 300">
            <path d="M 90 300 L 90 180 L 40 180 L 90 100 L 50 100 L 90 30 L 130 100 L 90 100 L 140 180 L 90 180" fill="white"/>
          </svg>
          <svg className="tree-silhouette right-0 opacity-8" width="140" height="220" viewBox="0 0 180 300" style={{ transform: 'scaleX(-1)' }}>
            <path d="M 90 300 L 90 180 L 40 180 L 90 100 L 50 100 L 90 30 L 130 100 L 90 100 L 140 180 L 90 180" fill="white"/>
          </svg>
        </div>

        {/* ── Top bar ──────────────────────────────── */}
        <div className="relative z-10 flex items-center justify-between px-5 py-3 border-b border-white/5">
          <span className="font-display text-lg text-fox-gradient font-semibold">Cali'O</span>

          <div className="flex items-center gap-3">
            <span className="pill text-xs">{meetingId}</span>

            {/* Language switcher */}
            <div className="relative">
              <button onClick={() => setShowLangMenu(v => !v)}
                className="pill text-xs gap-1.5 cursor-pointer hover:border-white/25 transition-colors">
                <span>{currentLang.flag}</span>
                <span>{currentLang.name}</span>
                <span className="text-white/30">▾</span>
              </button>
              {showLangMenu && (
                <div className="absolute top-full mt-2 right-0 w-56 card p-2 z-50 max-h-72 overflow-y-auto">
                  {LANGUAGES.map(l => (
                    <button key={l.code} onClick={() => handleLangSwitch(l.code, l.name)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2 transition-colors ${
                        l.code === store.languageCode ? 'bg-fox/15 text-fox-light' : 'text-white/70 hover:bg-white/5'
                      }`}>
                      <span>{l.flag}</span><span>{l.name}</span>
                      <span className="text-white/30 text-xs ml-auto">{l.native}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Streak */}
            <span className="pill text-xs">🔥 {store.streak}</span>

            {/* Timer */}
            <span className="font-mono text-sm text-white/50">{formatTimer(sessionTimer)}</span>
          </div>
        </div>

        {/* ── Fox Stage ────────────────────────────── */}
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center">

          {/* Status badge */}
          <div className="absolute top-4 left-1/2 -translate-x-1/2">
            <div className="pill text-xs gap-1.5">
              <div className={`dot-pulse ${
                isRecording ? 'dot-red' : isBusy ? 'dot-olive' : caliResponse ? 'dot-amber' : 'dot-fox'
              }`} />
              {isRecording ? 'Listening… speak naturally'
                : isBusy      ? 'Cali is thinking…'
                : caliResponse ? 'Cali is speaking…'
                : isCallActive ? "Your AI Companion · Ready"
                : "Start the call below"}
            </div>
          </div>

          {/* Emotion pill */}
          <div className="absolute top-4 right-4">
            <div className={`pill text-xs ${emotionInfo.cls}`}>
              {emotionInfo.label}
            </div>
          </div>

          {/* Fox + ripples */}
          <div className="relative flex items-center justify-center my-8">
            {/* Ripple rings (visible when speaking) */}
            {caliResponse && (
              <>
                <div className="ripple-ring animate-ripple"   style={{ width: 360, height: 360, top: '50%', left: '50%', transform: 'translate(-50%,-50%)' }} />
                <div className="ripple-ring animate-ripple-2" style={{ width: 360, height: 360, top: '50%', left: '50%', transform: 'translate(-50%,-50%)' }} />
                <div className="ripple-ring animate-ripple-3" style={{ width: 360, height: 360, top: '50%', left: '50%', transform: 'translate(-50%,-50%)' }} />
              </>
            )}

            {/* Wave bars */}
            {caliResponse && (
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 flex items-end gap-1">
                {WAVE_HEIGHTS.map((h, i) => (
                  <div
                    key={i}
                    className="wave-bar animate-wave"
                    style={{ height: `${h}px`, animationDelay: `${WAVE_DELAYS[i]}s` }}
                  />
                ))}
              </div>
            )}

            <FoxAvatar state={foxState} size="large" text={caliResponse} furColor={userFurColor} />
          </div>

          {/* Teleprompter */}
          <div className="w-full max-w-lg px-6 space-y-2">
            {/* User speech */}
            {interimText && (
              <div className="card p-3 text-sm">
                <span className="text-teal/60 text-xs font-medium mr-2">You</span>
                <span className="text-white/70">{interimText}</span>
              </div>
            )}
            {/* Cali response */}
            {caliResponse && (
              <div className="card p-3 text-sm leading-relaxed">
                <span className="text-fox/60 text-xs font-medium mr-2">Cali</span>
                {words.map((word, i) => (
                  <span key={i} className={`
                    ${i < store.wordIndex ? 'word-spoken' : i === store.wordIndex ? 'word-current' : 'word-future'}
                  `}>
                    {word}{' '}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* You tile */}
          <div className="absolute bottom-20 right-6 w-28 h-20 rounded-xl border border-white/10 bg-navy-700 flex items-center justify-center">
            <div className="text-center">
              <div className="text-2xl mb-1">👤</div>
              <div className="text-white/30 text-xs">You</div>
            </div>
          </div>
        </div>

        {/* ── Captions bar ─────────────────────────── */}
        <div className="relative z-10 px-6 py-2 border-t border-white/5 text-center">
          <p className="text-white/25 text-xs">
            {caliResponse || interimText || 'Captions will appear here during conversation…'}
          </p>
        </div>

        {/* ── Control bar ──────────────────────────── */}
        <div className="relative z-10 flex items-center justify-center gap-4 py-4 border-t border-white/5">
          {/* Mic */}
          <button
            onClick={isCallActive ? startListening : undefined}
            disabled={!isCallActive || isBusy}
            className={`w-14 h-14 rounded-full flex items-center justify-center text-xl transition-all ${
              isRecording
                ? 'bg-red-500 animate-pulse text-white'
                : 'bg-teal/15 text-teal hover:bg-teal/25 disabled:opacity-30'
            }`}
          >
            {isRecording ? '🔴' : '🎙️'}
          </button>

          {/* Mute */}
          <button onClick={toggleMute}
            className={`w-12 h-12 rounded-full flex items-center justify-center text-lg transition-all ${
              isMuted ? 'bg-white/10 text-white/40' : 'bg-white/5 text-white/60 hover:bg-white/10'
            }`}>
            {isMuted ? '🔇' : '🔊'}
          </button>

          {/* Start / End call */}
          {!isCallActive ? (
            <button onClick={startCall}
              className="w-16 h-16 rounded-full bg-teal flex items-center justify-center text-2xl text-white shadow-glow-teal hover:scale-105 transition-all">
              📞
            </button>
          ) : (
            <button onClick={handleEndCall}
              className="w-16 h-16 rounded-full bg-red-500 flex items-center justify-center text-2xl text-white hover:bg-red-600 hover:scale-105 transition-all">
              📵
            </button>
          )}

          {/* Topics */}
          <button onClick={() => router.push('/topics')}
            className="w-12 h-12 rounded-full bg-white/5 text-white/60 hover:bg-white/10 flex items-center justify-center text-lg transition-all">
            📖
          </button>

          {/* Sidebar toggle */}
          <button onClick={() => setSidebar(v => v === 'chat' ? 'memory' : 'chat')}
            className="w-12 h-12 rounded-full bg-white/5 text-white/60 hover:bg-white/10 flex items-center justify-center text-lg transition-all">
            💬
          </button>
        </div>
      </div>

      {/* ══════════════════════════════════════════════
          RIGHT: Sidebar — Chat / Memory / Diary
      ══════════════════════════════════════════════ */}
      <div className="w-80 flex flex-col border-l border-white/5 flex-shrink-0">

        {/* Tab bar */}
        <div className="flex border-b border-white/5">
          {(['chat', 'memory', 'diary'] as const).map(tab => (
            <button key={tab} onClick={() => setSidebar(tab)}
              className={`flex-1 py-3 text-xs font-semibold capitalize transition-colors ${
                sidebar === tab ? 'text-fox border-b-2 border-fox' : 'text-white/30 hover:text-white/60'
              }`}>
              {tab === 'chat' ? '💬 Chat' : tab === 'memory' ? '🧠 Memory' : '📓 Diary'}
            </button>
          ))}
        </div>

        {/* ── Chat tab ─────────────────────────────── */}
        {sidebar === 'chat' && (
          <>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {store.messages.length === 0 && (
                <div className="text-center text-white/20 text-sm pt-8">
                  <div className="text-3xl mb-2">🦊</div>
                  Start a call or type a message
                </div>
              )}
              {store.messages.map(m => (
                <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] rounded-xl px-3 py-2 text-sm leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-gradient-to-br from-teal/80 to-blue-500/80 text-white'
                      : 'bg-white/5 border border-white/8 text-white/80'
                  }`}>
                    {m.content}
                  </div>
                </div>
              ))}
              {isBusy && (
                <div className="flex justify-start">
                  <div className="bg-white/5 border border-white/8 rounded-xl px-4 py-2 text-white/40 text-sm">
                    Cali is typing…
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>
            {/* Chat input */}
            <div className="p-3 border-t border-white/5 flex gap-2">
              <input
                className="input-field text-sm py-2.5"
                placeholder="Type a message…"
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleChatSend()}
              />
              <button onClick={handleChatSend} disabled={isBusy || !chatInput.trim()}
                className="w-10 h-10 rounded-xl bg-fox/80 hover:bg-fox flex items-center justify-center text-white disabled:opacity-30 flex-shrink-0">
                →
              </button>
            </div>
          </>
        )}

        {/* ── Memory tab ───────────────────────────── */}
        {sidebar === 'memory' && (
          <div className="flex-1 overflow-y-auto p-4">
            <p className="text-white/30 text-xs mb-4">What Cali remembers about you</p>
            {memories.length === 0 ? (
              <div className="text-center text-white/20 text-sm pt-8">
                <div className="text-3xl mb-2">🧠</div>
                Memories form as you chat
              </div>
            ) : (
              <div className="space-y-3">
                {memories.map(m => (
                  <div key={m.id} className="card p-3">
                    <div className="flex items-start gap-2">
                      <span className="text-lg flex-shrink-0">
                        {{ career:'💼', travel:'✈️', routine:'🌅', interests:'⭐', emotions:'💛', dates:'📅', relationships:'❤️', general:'📝' }[m.category] || '📝'}
                      </span>
                      <div>
                        <p className="text-white text-sm font-medium">{m.title}</p>
                        <p className="text-white/50 text-xs mt-0.5 leading-relaxed">{m.description}</p>
                        <p className="text-white/20 text-xs mt-1">{new Date(m.created_at).toLocaleDateString()}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── Diary tab ────────────────────────────── */}
        {sidebar === 'diary' && (
          <div className="flex-1 overflow-y-auto p-4">
            <p className="text-white/30 text-xs mb-4">Cali's diary entries</p>
            {diary.length === 0 ? (
              <div className="text-center text-white/20 text-sm pt-8">
                <div className="text-3xl mb-2">📓</div>
                Diary entries appear weekly
              </div>
            ) : (
              <div className="space-y-4">
                {diary.map(d => (
                  <div key={d.id} className="card p-4">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-white/40 text-xs">{new Date(d.entry_date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
                      <span className="text-base">{{ reflective:'🌙', warm:'☀️', curious:'🦊', content:'😌', hopeful:'🌱' }[d.mood || ''] || '🦊'}</span>
                    </div>
                    <p className="font-display italic text-white/70 text-sm leading-relaxed">{d.content}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
