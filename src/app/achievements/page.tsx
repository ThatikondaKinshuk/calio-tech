'use client'
// src/app/achievements/page.tsx

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'

const ALL_ACHIEVEMENTS = [
  { key: 'first_conversation',  icon: '🌟', title: 'First Conversation',  desc: 'Complete your first call with Cali',         rarity: 'common',    xp: 100 },
  { key: 'week_warrior',        icon: '🔥', title: 'Week Warrior',        desc: 'Maintain a 7-day streak',                    rarity: 'rare',      xp: 500 },
  { key: 'polyglot',            icon: '🌍', title: 'Polyglot',            desc: 'Speak in 3 different languages',             rarity: 'epic',      xp: 750 },
  { key: 'hundred_conversations',icon:'💯', title: 'Chatterbox',          desc: 'Have 100 conversations',                     rarity: 'epic',      xp: 1000 },
  { key: 'night_owl',           icon: '🌙', title: 'Night Owl',           desc: 'Have a conversation after midnight',         rarity: 'rare',      xp: 300 },
  { key: 'marathon_talker',     icon: '⏳', title: 'Marathon Talker',     desc: 'Have a 60-minute conversation',              rarity: 'legendary', xp: 2000 },
  { key: 'month_master',        icon: '📅', title: 'Month Master',        desc: 'Maintain a 30-day streak',                   rarity: 'legendary', xp: 3000 },
  { key: 'deep_thinker',        icon: '🤔', title: 'Deep Thinker',        desc: 'Explore 50 different topics',                rarity: 'epic',      xp: 1200 },
  { key: 'ten_conversations',   icon: '🎯', title: 'Getting Started',     desc: 'Complete 10 conversations',                  rarity: 'common',    xp: 200 },
  { key: 'memory_builder',      icon: '🧠', title: 'Memory Builder',      desc: 'Cali saves 20 memories about you',           rarity: 'rare',      xp: 400 },
]

export default function AchievementsPage() {
  const router = useRouter()
  const supabase = createClient()
  const [unlocked, setUnlocked] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/auth/signin'); return }
      const { data } = await supabase.from('achievements').select('achievement_key').eq('user_id', user.id)
      const rows = data as { achievement_key: string }[] | null
      setUnlocked(new Set(rows?.map(a => a.achievement_key) || []))
      setLoading(false)
    }
    load()
  }, [])

  const unlockedCount = unlocked.size
  const totalCount = ALL_ACHIEVEMENTS.length

  return (
    <div className="min-h-screen bg-navy">
      <header className="flex items-center gap-4 px-6 py-4 border-b border-white/5">
        <Link href="/dashboard" className="text-white/40 hover:text-white/70">←</Link>
        <div>
          <h1 className="text-white font-semibold">Achievements</h1>
          <p className="text-white/40 text-xs">{unlockedCount} of {totalCount} unlocked</p>
        </div>
        <span className="ml-auto text-2xl">🏆</span>
      </header>

      <div className="max-w-2xl mx-auto px-6 py-6">
        {/* Overall progress */}
        <div className="card p-4 mb-6">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-white/60">Overall Progress</span>
            <span className="text-fox">{Math.round((unlockedCount / totalCount) * 100)}%</span>
          </div>
          <div className="progress-bar">
            <div className="progress-bar-fill" style={{ width: `${(unlockedCount / totalCount) * 100}%` }} />
          </div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {ALL_ACHIEVEMENTS.map(a => {
            const earned = unlocked.has(a.key)
            return (
              <div key={a.key} className={`card p-4 ${earned ? '' : 'opacity-50'}`}>
                <div className="flex items-start gap-3">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0 ${
                    earned ? 'bg-fox/15' : 'bg-white/5'
                  }`}>
                    {earned ? a.icon : '🔒'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-0.5">
                      <span className="text-white text-sm font-medium">{a.title}</span>
                      {earned && <span className="text-amber text-base">⭐</span>}
                    </div>
                    <p className="text-white/40 text-xs leading-relaxed">{a.desc}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className={`pill text-xs rarity-${a.rarity}`}>
                        {a.rarity.toUpperCase()}
                      </span>
                      <span className="text-white/20 text-xs">{a.xp} XP</span>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
