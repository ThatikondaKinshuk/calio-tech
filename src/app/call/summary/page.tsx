'use client'
// src/app/call/summary/page.tsx

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import FoxAvatar from '@/components/FoxAvatar'
import { useAppStore } from '@/lib/store'
import { formatTimer } from '@/hooks/useVoiceCall'
import { getLanguage } from '@/lib/languages'
import { createClient } from '@/lib/supabase'

export default function SummaryPage() {
  const router = useRouter()
  const supabase = createClient()
  const store = useAppStore()

  const [memories, setMemories] = useState(0)
  const [streak, setStreak] = useState(0)

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/auth/signin'); return }
      const [{ count }, { data: s }] = await Promise.all([
        supabase.from('memories').select('*', { count: 'exact', head: true }).eq('user_id', user.id),
        supabase.from('streaks').select('current_streak').eq('user_id', user.id).single(),
      ])
      setMemories(count || 0)
      const streakRow = s as { current_streak?: number } | null
      setStreak(streakRow?.current_streak || 0)
    }
    load()
  }, [])

  const lang = getLanguage(store.languageCode)
  const exchanges = store.messages.length
  const duration  = store.sessionTimer

  const topics = ['Career', 'Daily life', 'Goals'].slice(0, exchanges > 4 ? 3 : 1)

  return (
    <div className="min-h-screen bg-navy flex items-center justify-center p-6 relative overflow-hidden">
      <div className="aurora-container"><div className="aurora-1" /><div className="aurora-2" /></div>

      <div className="relative z-10 w-full max-w-md animate-in">
        <div className="card p-8 text-center">
          {/* Fox */}
          <div className="flex justify-center mb-4">
            <FoxAvatar state="idle" size="small" />
          </div>

          <h1 className="font-display text-2xl text-white mb-1">Great conversation! 🎉</h1>
          <p className="text-white/40 text-sm mb-8">Thank you for spending time with me today</p>

          {/* Stats */}
          <div className="card bg-white/3 p-5 mb-6 text-left space-y-3">
            {[
              { icon: '⏱️', label: 'Duration',          value: formatTimer(duration) },
              { icon: '💬', label: 'Exchanges',          value: `${exchanges} turns` },
              { icon: '🌍', label: 'Language',           value: `${lang.flag} ${lang.name}` },
              { icon: '🏷️', label: 'Topics discussed',  value: topics.join(', ') || 'Free chat' },
              { icon: '🧠', label: 'Memories saved',     value: `${memories} total` },
              { icon: '🔥', label: 'Streak maintained',  value: `${streak} days` },
            ].map(({ icon, label, value }) => (
              <div key={label} className="flex items-center justify-between">
                <span className="text-white/40 text-sm flex items-center gap-2">
                  <span>{icon}</span>{label}
                </span>
                <span className="text-white text-sm font-medium">{value}</span>
              </div>
            ))}
          </div>

          {/* Buttons */}
          <div className="flex gap-3">
            <Link href="/call" className="btn-fox flex-1 py-3.5 text-sm flex items-center justify-center gap-2">
              📞 Call Again
            </Link>
            <Link href="/wrapped" className="btn-outline flex-1 py-3.5 text-sm flex items-center justify-center gap-2">
              📊 View My Year
            </Link>
          </div>

          <Link href="/dashboard" className="block mt-4 text-white/30 text-sm hover:text-white/60 transition-colors">
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  )
}
