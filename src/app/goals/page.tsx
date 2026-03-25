'use client'
// src/app/goals/page.tsx

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'

const ACTIVE_GOALS = [
  { id: 'streak_30',  icon: '🔥', title: '30-Day Streak',  desc: 'Talk with Cali every day for 30 days', reward: 'Streak Master Badge', total: 30, badge: '🔥' },
  { id: 'polyglot_5', icon: '🌍', title: 'Polyglot Path',  desc: 'Have conversations in 5 different languages', reward: 'Language Expert Badge', total: 5, badge: '🌍' },
  { id: 'deep_3',     icon: '🤔', title: 'Deep Dive',      desc: 'Have 3 conversations lasting over 30 minutes', reward: 'Deep Thinker Badge', total: 3, badge: '🤔' },
]

const WEEKLY_CHALLENGES = [
  { title: 'Weekend Warrior', difficulty: 'MEDIUM', desc: 'Complete 5 conversations this weekend', reward: '500 XP + Special Badge', days: 2 },
  { title: 'Early Bird',      difficulty: 'EASY',   desc: 'Have 3 morning conversations before 9 AM', reward: '300 XP', days: 4 },
  { title: 'Topic Explorer',  difficulty: 'HARD',   desc: 'Try 10 different conversation topics', reward: '1000 XP + Explorer Badge', days: 4 },
]

const MILESTONES = [
  { label: 'First Call',        icon: '🌟', done: false },
  { label: '10 Conversations',  icon: '💬', done: false },
  { label: '100 Conversations', icon: '💯', done: false },
  { label: '250 Conversations', icon: '🔒', done: false },
  { label: '500 Conversations', icon: '🔒', done: false },
]

const DIFF_COLORS: Record<string, string> = {
  EASY:   'text-teal border-teal/30 bg-teal/10',
  MEDIUM: 'text-amber border-amber/30 bg-amber/10',
  HARD:   'text-red-400 border-red-400/30 bg-red-400/10',
}

export default function GoalsPage() {
  const router = useRouter()
  const supabase = createClient()
  const [convCount, setConvCount] = useState(0)
  const [streak, setStreak] = useState(0)

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/auth/signin'); return }
      const [{ count }, { data: s }] = await Promise.all([
        supabase.from('conversations').select('*', { count: 'exact', head: true }).eq('user_id', user.id),
        supabase.from('streaks').select('current_streak').eq('user_id', user.id).single(),
      ])
      setConvCount(count || 0)
      const streakRow = s as { current_streak?: number } | null
      setStreak(streakRow?.current_streak || 0)
    }
    load()
  }, [])

  const milestones = MILESTONES.map((m, i) => ({
    ...m,
    done: i === 0 ? convCount >= 1 : i === 1 ? convCount >= 10 : convCount >= [1,10,100,250,500][i],
  }))

  return (
    <div className="min-h-screen bg-navy">
      <header className="flex items-center gap-4 px-6 py-4 border-b border-white/5">
        <Link href="/dashboard" className="text-white/40 hover:text-white/70">←</Link>
        <div>
          <h1 className="text-white font-semibold">Goals & Challenges</h1>
          <p className="text-white/40 text-xs">Track your progress and stay motivated</p>
        </div>
        <button className="ml-auto w-9 h-9 rounded-xl bg-fox/15 text-fox flex items-center justify-center text-lg hover:bg-fox/25 transition-colors">
          +
        </button>
      </header>

      <div className="max-w-2xl mx-auto px-6 py-6 space-y-8">

        {/* Active Goals */}
        <section>
          <h2 className="text-white/60 text-sm font-medium uppercase tracking-wide mb-4">Active Goals</h2>
          <div className="space-y-4">
            {ACTIVE_GOALS.map(goal => {
              const current = goal.id === 'streak_30' ? streak
                : goal.id === 'deep_3' ? Math.min(goal.total, Math.floor(convCount / 5))
                : Math.min(goal.total, 1)
              const pct = Math.min(100, (current / goal.total) * 100)
              return (
                <div key={goal.id} className="card p-5">
                  <div className="flex items-start gap-3 mb-4">
                    <span className="text-2xl">{goal.icon}</span>
                    <div className="flex-1">
                      <h3 className="text-white font-medium">{goal.title}</h3>
                      <p className="text-white/40 text-sm">{goal.desc}</p>
                      <p className="text-fox/70 text-xs mt-1">🎖️ {goal.reward}</p>
                    </div>
                  </div>
                  <div className="progress-bar mb-2">
                    <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="flex justify-between text-xs text-white/30">
                    <span>{current}/{goal.total}</span>
                    <span>{Math.round(pct)}%</span>
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {/* Weekly Challenges */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white/60 text-sm font-medium uppercase tracking-wide">Weekly Challenges</h2>
            <span className="text-white/30 text-xs">Resets in 3 days</span>
          </div>
          <div className="space-y-3">
            {WEEKLY_CHALLENGES.map(c => (
              <div key={c.title} className="card p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-white text-sm font-medium">{c.title}</h3>
                      <span className={`pill text-xs ${DIFF_COLORS[c.difficulty]}`}>{c.difficulty}</span>
                    </div>
                    <p className="text-white/40 text-xs">{c.desc}</p>
                    <p className="text-amber/70 text-xs mt-1">🎁 {c.reward}</p>
                  </div>
                  <div className="text-white/20 text-xs text-right flex-shrink-0">
                    {c.days}d left
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Milestones */}
        <section>
          <h2 className="text-white/60 text-sm font-medium uppercase tracking-wide mb-4">Milestones</h2>
          <div className="space-y-3">
            {milestones.map((m, i) => (
              <div key={m.label} className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
                m.done ? 'border-fox/30 bg-fox/5' : 'border-white/5 opacity-40'
              }`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm flex-shrink-0 ${
                  m.done ? 'bg-fox/20 text-fox' : 'bg-white/5 text-white/20'
                }`}>
                  {m.done ? '✓' : '○'}
                </div>
                <span className={`text-sm ${m.done ? 'text-white' : 'text-white/40'}`}>{m.label}</span>
                {m.done && <span className="ml-auto text-lg">{m.icon}</span>}
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
