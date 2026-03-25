'use client'
// src/app/dashboard/page.tsx

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import FoxAvatar from '@/components/FoxAvatar'
import { createClient } from '@/lib/supabase'
import { useAppStore } from '@/lib/store'
import { formatTimer } from '@/hooks/useVoiceCall'
import type { Database } from '@/lib/supabase'

type Conversation = Database['public']['Tables']['conversations']['Row']
type Streak       = Database['public']['Tables']['streaks']['Row']
type User         = Database['public']['Tables']['users']['Row']

export default function DashboardPage() {
  const router = useRouter()
  const supabase = createClient()
  const { languageName } = useAppStore()

  const [user, setUser]       = useState<User | null>(null)
  const [streak, setStreak]   = useState<Streak | null>(null)
  const [sessions, setSessions] = useState<Conversation[]>([])
  const [memCount, setMemCount] = useState(0)
  const [loading, setLoading]  = useState(true)
  const [time, setTime] = useState(new Date())

  useEffect(() => {
    const tick = setInterval(() => setTime(new Date()), 60000)
    return () => clearInterval(tick)
  }, [])

  useEffect(() => {
    async function loadDashboard() {
      const { data: { user: authUser } } = await supabase.auth.getUser()
      if (!authUser) { router.push('/auth/signin'); return }

      const [{ data: profile }, { data: streakData }, { data: convos }, { count }] = await Promise.all([
        supabase.from('users').select('*').eq('id', authUser.id).single(),
        supabase.from('streaks').select('*').eq('user_id', authUser.id).single(),
        supabase.from('conversations').select('*').eq('user_id', authUser.id).order('created_at', { ascending: false }).limit(5),
        supabase.from('memories').select('*', { count: 'exact', head: true }).eq('user_id', authUser.id),
      ])

      setUser(profile)
      setStreak(streakData)
      setSessions(convos || [])
      setMemCount(count || 0)
      setLoading(false)
    }
    loadDashboard()
  }, [])

  const greeting = () => {
    const h = time.getHours()
    if (h < 12) return 'Good morning'
    if (h < 18) return 'Good afternoon'
    return 'Good evening'
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-navy flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <FoxAvatar state="thinking" size="medium" />
          <p className="text-white/40 text-sm">Loading your space...</p>
        </div>
      </div>
    )
  }

  const firstName = user?.full_name?.split(' ')[0] || 'friend'

  return (
    <div className="min-h-screen bg-navy">
      {/* ── Top bar ────────────────────────────────── */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-white/5">
        <div>
          <p className="text-white/40 text-sm">{greeting()}, {firstName} 👋</p>
          <p className="text-white/70 text-sm font-medium">Ready to talk with Cali?</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="w-8 h-8 rounded-full flex items-center justify-center text-white/40 hover:text-white/70">❓</button>
          <Link href="/settings">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-fox to-amber flex items-center justify-center text-white text-sm font-bold cursor-pointer">
              {firstName[0]?.toUpperCase()}
            </div>
          </Link>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-6 py-6 space-y-4">

        {/* ── Trial warning ─────────────────────────── */}
        {user?.plan === 'trial' && (() => {
          const daysLeft = user.trial_started_at
            ? Math.max(0, 4 - Math.floor((Date.now() - new Date(user.trial_started_at).getTime()) / 86400000))
            : 4
          if (daysLeft <= 1) return (
            <div className="bg-amber/10 border border-amber/30 rounded-xl p-4 flex items-center justify-between">
              <p className="text-amber text-sm">🔥 Your trial ends {daysLeft === 0 ? 'today' : 'tomorrow'}!</p>
              <Link href="/pricing" className="btn-fox text-xs px-4 py-2">Upgrade</Link>
            </div>
          )
          return null
        })()}

        {/* ── Primary CTA ───────────────────────────── */}
        <Link href="/call">
          <div className="card p-5 flex items-center gap-4 cursor-pointer hover:border-fox/40 transition-all group">
            <div className="w-12 h-12 rounded-xl bg-teal/15 flex items-center justify-center text-2xl flex-shrink-0 group-hover:scale-110 transition-transform">
              📞
            </div>
            <div className="flex-1">
              <h2 className="text-white font-semibold">Talk to Cali</h2>
              <p className="text-white/40 text-sm">Start a new conversation</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-fox/20 flex items-center justify-center text-fox group-hover:bg-fox group-hover:text-white transition-all">
              →
            </div>
          </div>
        </Link>

        {/* ── Secondary grid ────────────────────────── */}
        <div className="grid grid-cols-2 gap-3">
          {[
            { href: '/topics',       icon: '💬', title: 'Topics',       desc: 'Browse conversation starters' },
            { href: '/goals',        icon: '🎯', title: 'Goals',        desc: 'Track your progress' },
            { href: '/achievements', icon: '🏆', title: 'Achievements', desc: 'View your badges' },
            { href: '/history',      icon: '📚', title: 'History',      desc: 'Past conversations' },
          ].map(item => (
            <Link key={item.href} href={item.href}>
              <div className="card p-4 cursor-pointer group">
                <div className="text-xl mb-2 group-hover:scale-110 transition-transform inline-block">{item.icon}</div>
                <div className="text-white text-sm font-medium">{item.title}</div>
                <div className="text-white/40 text-xs mt-0.5">{item.desc}</div>
              </div>
            </Link>
          ))}
        </div>

        {/* ── Activity cards ─────────────────────────── */}
        <div className="grid grid-cols-3 gap-3">
          {/* Continue */}
          <div className="card p-4 col-span-1">
            <div className="text-lg mb-2">🔄</div>
            <div className="text-white text-xs font-medium">Continue</div>
            <div className="text-white/40 text-xs mt-1 leading-tight">
              {sessions[0] ? `Last: ${sessions[0].title?.slice(0, 20) || 'Recent chat'}` : 'No chats yet'}
            </div>
          </div>
          {/* Streak */}
          <div className="card p-4 col-span-1">
            <div className="text-lg mb-2">🔥</div>
            <div className="text-white text-xs font-medium">Streak</div>
            <div className="text-amber font-bold text-xl">{streak?.current_streak || 0}</div>
            <div className="text-white/30 text-xs">days</div>
          </div>
          {/* Memories */}
          <div className="card p-4 col-span-1">
            <div className="text-lg mb-2">🧠</div>
            <div className="text-white text-xs font-medium">Memories</div>
            <div className="text-teal font-bold text-xl">{memCount}</div>
            <div className="text-white/30 text-xs">stored</div>
          </div>
        </div>

        {/* ── Recent Activity ───────────────────────── */}
        {sessions.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-white/70 text-sm font-medium">Recent Activity</h3>
              <Link href="/history" className="text-teal text-xs hover:text-teal/80">View All</Link>
            </div>
            <div className="space-y-2">
              {sessions.slice(0, 3).map(s => (
                <div key={s.id} className="card px-4 py-3 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-fox/15 flex items-center justify-center text-sm flex-shrink-0">
                    💬
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-medium truncate">{s.title || 'Conversation'}</p>
                    <p className="text-white/30 text-xs">
                      {new Date(s.created_at).toLocaleDateString()} · {formatTimer(s.duration_seconds || 0)}
                    </p>
                  </div>
                  {s.mood_tag && (
                    <span className="pill text-xs">{s.mood_tag}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Year Wrapped CTA ─────────────────────── */}
        <Link href="/wrapped">
          <div className="card p-5 bg-gradient-to-r from-fox/10 to-amber/5 border-fox/20 cursor-pointer flex items-center gap-4">
            <span className="text-3xl">🎁</span>
            <div>
              <p className="text-white font-medium">Your Year with Cali</p>
              <p className="text-white/40 text-sm">See your 2026 highlights</p>
            </div>
            <span className="ml-auto text-fox/60 text-lg">→</span>
          </div>
        </Link>

      </div>
    </div>
  )
}
