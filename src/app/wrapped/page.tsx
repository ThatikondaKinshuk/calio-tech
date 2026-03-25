'use client'
// src/app/wrapped/page.tsx

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'
import { formatTimer } from '@/hooks/useVoiceCall'

export default function WrappedPage() {
  const router = useRouter()
  const supabase = createClient()
  const [stats, setStats] = useState<{
    conversations: number
    totalSeconds: number
    languages: number
    longestStreak: number
    memories: number
    topLanguage: string
  } | null>(null)

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/auth/signin'); return }

      const [{ data: convos, count }, { data: streak }, { count: memCount }] = await Promise.all([
        supabase.from('conversations').select('duration_seconds, language', { count: 'exact' }).eq('user_id', user.id),
        supabase.from('streaks').select('longest_streak').eq('user_id', user.id).single(),
        supabase.from('memories').select('*', { count: 'exact', head: true }).eq('user_id', user.id),
      ])

      const langCounts: Record<string, number> = {}
      let totalSeconds = 0
      for (const c of convos || []) {
        totalSeconds += c.duration_seconds || 0
        langCounts[c.language] = (langCounts[c.language] || 0) + 1
      }

      const topLanguage = Object.entries(langCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'en-US'

      setStats({
        conversations: count || 0,
        totalSeconds,
        languages: Object.keys(langCounts).length,
        longestStreak: streak?.longest_streak || 0,
        memories: memCount || 0,
        topLanguage,
      })
    }
    load()
  }, [])

  return (
    <div className="min-h-screen bg-navy relative overflow-hidden">
      <div className="aurora-container"><div className="aurora-1" /><div className="aurora-2" /></div>

      <header className="relative z-10 flex items-center gap-4 px-6 py-4 border-b border-white/5">
        <Link href="/dashboard" className="text-white/40 hover:text-white/70">←</Link>
        <div className="pill text-xs mx-auto">2026 Year in Review</div>
      </header>

      <div className="relative z-10 max-w-lg mx-auto px-6 py-8 text-center">
        <h1 className="font-display text-4xl text-white mb-2">Your Year with Cali</h1>
        <p className="text-white/40 mb-10">A journey of conversations, growth, and friendship</p>

        {/* Stats grid */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          {[
            { icon: '💬', label: 'Total Conversations', value: stats?.conversations ?? '—' },
            { icon: '⏱️', label: 'Hours Spent',         value: stats ? formatTimer(stats.totalSeconds) : '—' },
            { icon: '🌍', label: 'Languages Used',      value: stats?.languages ?? '—' },
            { icon: '🔥', label: 'Longest Streak',      value: stats ? `${stats.longestStreak} days` : '—' },
          ].map(s => (
            <div key={s.label} className="card p-5">
              <div className="text-2xl mb-2">{s.icon}</div>
              <div className="font-display text-2xl text-white font-bold">{s.value}</div>
              <div className="text-white/30 text-xs mt-1">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Highlights */}
        <div className="card p-6 text-left mb-6">
          <h2 className="text-white/60 text-xs uppercase tracking-wide font-medium mb-4">Your Highlights</h2>
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <span className="text-xl">🏆</span>
              <div>
                <p className="text-white text-sm font-medium">Memories Created</p>
                <p className="text-white/40 text-xs">{stats?.memories || 0} unique memories saved by Cali</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-xl">⭐</span>
              <div>
                <p className="text-white text-sm font-medium">Favorite Time to Chat</p>
                <p className="text-white/40 text-xs">Morning conversations (8–10 AM)</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-xl">🌍</span>
              <div>
                <p className="text-white text-sm font-medium">Most Used Language</p>
                <p className="text-white/40 text-xs">{stats?.topLanguage || 'English'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-3">
          <button className="btn-fox flex-1 py-3.5 flex items-center justify-center gap-2 text-sm">
            📤 Share Your Year
          </button>
          <button className="btn-outline flex-1 py-3.5 flex items-center justify-center gap-2 text-sm">
            ⬇️ Download Report
          </button>
        </div>
      </div>
    </div>
  )
}
