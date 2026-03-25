'use client'
// src/app/history/page.tsx

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'
import { formatTimer } from '@/hooks/useVoiceCall'
import { getLanguage } from '@/lib/languages'
import type { Database } from '@/lib/supabase'

type Conversation = Database['public']['Tables']['conversations']['Row']

const MOOD_COLORS: Record<string, string> = {
  motivated:    'text-fox',
  happy:        'text-amber',
  calm:         'text-teal',
  neutral:      'text-white/40',
  thoughtful:   'text-blue-300',
  inspired:     'text-purple-300',
}

export default function HistoryPage() {
  const router = useRouter()
  const supabase = createClient()
  const [sessions, setSessions] = useState<Conversation[]>([])
  const [total, setTotal] = useState(0)
  const [totalSeconds, setTotalSeconds] = useState(0)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/auth/signin'); return }
      const { data, count } = await supabase
        .from('conversations')
        .select('*', { count: 'exact' })
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50)
      setSessions(data || [])
      setTotal(count || 0)
      setTotalSeconds((data || []).reduce((sum, c) => sum + (c.duration_seconds || 0), 0))
      setLoading(false)
    }
    load()
  }, [])

  const filtered = sessions.filter(s =>
    !search || s.title?.toLowerCase().includes(search.toLowerCase()) || s.mood_tag?.includes(search)
  )

  const avgDuration = total > 0 ? Math.round(totalSeconds / total) : 0

  return (
    <div className="min-h-screen bg-navy">
      <header className="flex items-center gap-4 px-6 py-4 border-b border-white/5">
        <Link href="/dashboard" className="text-white/40 hover:text-white/70">←</Link>
        <h1 className="text-white font-semibold">Conversation History</h1>
      </header>

      <div className="max-w-2xl mx-auto px-6 py-6">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {[
            { label: 'Total', value: total },
            { label: 'Total Time', value: formatTimer(totalSeconds) },
            { label: 'Avg Duration', value: formatTimer(avgDuration) },
          ].map(s => (
            <div key={s.label} className="card p-4 text-center">
              <div className="text-white font-bold text-lg">{s.value}</div>
              <div className="text-white/30 text-xs mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Search */}
        <input
          className="input-field mb-4"
          placeholder="Search conversations…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        {/* List */}
        {loading ? (
          <div className="text-center text-white/30 py-12">Loading…</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-4xl mb-3">💬</div>
            <p className="text-white/30 text-sm">{search ? 'No matching conversations' : 'No conversations yet. Start talking with Cali!'}</p>
            {!search && <Link href="/call" className="btn-fox mt-4 inline-block px-6 py-3 text-sm">Start a Call</Link>}
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map(s => {
              const lang = getLanguage(s.language)
              return (
                <div key={s.id} className="card p-4 cursor-pointer hover:border-fox/30">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-fox/10 flex items-center justify-center text-lg flex-shrink-0">💬</div>
                      <div className="min-w-0">
                        <p className="text-white text-sm font-medium truncate">{s.title || 'Conversation'}</p>
                        <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                          <span className="pill text-xs">{lang.flag} {lang.name}</span>
                          {s.mood_tag && <span className={`text-xs ${MOOD_COLORS[s.mood_tag] || 'text-white/30'}`}>{s.mood_tag}</span>}
                        </div>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-white/30 text-xs">{new Date(s.created_at).toLocaleDateString()}</p>
                      <div className="flex items-center gap-1 mt-0.5 justify-end">
                        <span className="text-white/20 text-xs">⏱ {formatTimer(s.duration_seconds || 0)}</span>
                        <span className="text-white/20 text-xs">· {s.exchange_count || 0} msgs</span>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
