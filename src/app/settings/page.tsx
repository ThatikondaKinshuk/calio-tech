'use client'
// src/app/settings/page.tsx

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import FoxAvatar from '@/components/FoxAvatar'
import { createClient } from '@/lib/supabase'
import { FEATURED_LANGUAGES, LANGUAGES } from '@/lib/languages'
import { useAppStore } from '@/lib/store'
import type { Database } from '@/lib/supabase'

type User = Database['public']['Tables']['users']['Row']

const FUR_OPTIONS = [
  { value: 'red-brown',      label: 'Red-Brown', color: '#d4620a' },
  { value: 'arctic-white',   label: 'Arctic White', color: '#e8e4df' },
  { value: 'midnight-black', label: 'Midnight Black', color: '#2d2d2d' },
  { value: 'sunset-orange',  label: 'Sunset Orange', color: '#e8520a' },
  { value: 'forest-green',   label: 'Forest Green', color: '#3a7a3a' },
  { value: 'lilac',          label: 'Lilac', color: '#9a70c0' },
]

const EYE_OPTIONS = [
  { value: 'amber',      color: '#f5a623' },
  { value: 'jade-green', color: '#3dba7a' },
  { value: 'sky-blue',   color: '#4a9fd4' },
  { value: 'violet',     color: '#9a60d0' },
  { value: 'silver',     color: '#c0c8d8' },
]

export default function SettingsPage() {
  const router = useRouter()
  const supabase = createClient()
  const { setLanguage } = useAppStore()

  const [user, setUser] = useState<User | null>(null)
  const [convCount, setConvCount] = useState(0)
  const [streak, setStreak] = useState(0)
  const [totalTime, setTotalTime] = useState(0)
  const [notifs, setNotifs] = useState(true)
  const [saveHistory, setSaveHistory] = useState(true)
  const [deleteConfirm, setDeleteConfirm] = useState('')
  const [saved, setSaved] = useState(false)
  const [planLabel, setPlanLabel] = useState('')

  useEffect(() => {
    async function load() {
      const { data: { user: authUser } } = await supabase.auth.getUser()
      if (!authUser) { router.push('/auth/signin'); return }
      const [{ data: profile }, { count }, { data: streakData }, { data: convos }] = await Promise.all([
        supabase.from('users').select('*').eq('id', authUser.id).single(),
        supabase.from('conversations').select('*', { count: 'exact', head: true }).eq('user_id', authUser.id),
        supabase.from('streaks').select('current_streak').eq('user_id', authUser.id).single(),
        supabase.from('conversations').select('duration_seconds').eq('user_id', authUser.id),
      ])
      setUser(profile)
      setConvCount(count || 0)
      setStreak(streakData?.current_streak || 0)
      setTotalTime((convos || []).reduce((sum, c) => sum + (c.duration_seconds || 0), 0))
      setPlanLabel({ trial:'Free Trial', student:'Student', starter:'Starter', plus:'Plus', enterprise:'Enterprise' }[profile?.plan || 'trial'])
    }
    load()
  }, [])

  const handleSavePrefs = async (updates: Partial<User>) => {
    if (!user) return
    await supabase.from('users').update(updates).eq('id', user.id)
    setUser(prev => prev ? { ...prev, ...updates } : prev)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleDeleteMemories = async () => {
    if (deleteConfirm !== 'DELETE') return
    const { data: { user: authUser } } = await supabase.auth.getUser()
    if (!authUser) return
    await supabase.from('memories').delete().eq('user_id', authUser.id).eq('is_permanent', false)
    setDeleteConfirm('')
    alert('All non-permanent memories deleted.')
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/')
  }

  if (!user) return (
    <div className="min-h-screen bg-navy flex items-center justify-center">
      <p className="text-white/30">Loading…</p>
    </div>
  )

  const firstName = user.full_name?.split(' ')[0] || 'You'

  return (
    <div className="min-h-screen bg-navy">
      <header className="flex items-center gap-4 px-6 py-4 border-b border-white/5">
        <Link href="/dashboard" className="text-white/40 hover:text-white/70">←</Link>
        <h1 className="text-white font-semibold">Profile & Settings</h1>
        {saved && <span className="ml-auto text-teal text-sm">✓ Saved</span>}
      </header>

      <div className="max-w-2xl mx-auto px-6 py-6 space-y-6">

        {/* Profile card */}
        <div className="card p-6">
          <div className="flex items-center gap-4 mb-5">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-fox to-amber flex items-center justify-center text-2xl font-bold text-white">
              {firstName[0]?.toUpperCase()}
            </div>
            <div>
              <h2 className="text-white font-semibold">{user.full_name || 'User'}</h2>
              <p className="text-white/40 text-sm">Member since {new Date(user.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</p>
              <span className="pill text-xs mt-1 inline-block">{planLabel}</span>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {[['Conversations', convCount], ['Day Streak', streak], ['Minutes', Math.round(totalTime/60)]].map(([label, val]) => (
              <div key={label as string} className="text-center p-3 rounded-xl bg-white/3">
                <div className="text-white font-bold text-lg">{val}</div>
                <div className="text-white/30 text-xs">{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Account */}
        <div className="card p-5 space-y-3">
          <h2 className="text-white/60 text-xs uppercase tracking-wide font-medium">Account</h2>
          <button className="w-full text-left px-3 py-3 rounded-xl hover:bg-white/5 flex items-center justify-between text-sm text-white/70 transition-colors">
            Edit Profile
            <span className="text-white/20">›</span>
          </button>
          <button className="w-full text-left px-3 py-3 rounded-xl hover:bg-white/5 flex items-center justify-between text-sm text-white/70 transition-colors">
            Email Settings
            <span className="text-white/20">›</span>
          </button>
          <Link href="/pricing"
            className="w-full text-left px-3 py-3 rounded-xl hover:bg-white/5 flex items-center justify-between text-sm text-white/70 transition-colors block">
            Manage Subscription
            <span className="text-white/20">›</span>
          </Link>
        </div>

        {/* Fox Appearance — Plus only */}
        {user.plan === 'plus' && (
          <div className="card p-5 space-y-4">
            <h2 className="text-white/60 text-xs uppercase tracking-wide font-medium">Fox Appearance</h2>
            <div className="flex justify-center">
              <FoxAvatar state="idle" size="medium"
                furColor={user.fox_fur_color as 'red-brown'}
                eyeColor={user.fox_eye_color as 'amber'} />
            </div>
            {/* Fur color */}
            <div>
              <p className="text-white/40 text-xs mb-2">Fur Color</p>
              <div className="flex gap-2 flex-wrap">
                {FUR_OPTIONS.map(f => (
                  <button key={f.value} onClick={() => handleSavePrefs({ fox_fur_color: f.value })}
                    title={f.label}
                    className={`w-8 h-8 rounded-full border-2 transition-all ${user.fox_fur_color === f.value ? 'border-white scale-110' : 'border-transparent'}`}
                    style={{ background: f.color }} />
                ))}
              </div>
            </div>
            {/* Eye color */}
            <div>
              <p className="text-white/40 text-xs mb-2">Eye Color</p>
              <div className="flex gap-2">
                {EYE_OPTIONS.map(e => (
                  <button key={e.value} onClick={() => handleSavePrefs({ fox_eye_color: e.value })}
                    className={`w-8 h-8 rounded-full border-2 transition-all ${user.fox_eye_color === e.value ? 'border-white scale-110' : 'border-transparent'}`}
                    style={{ background: e.color }} />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Preferences */}
        <div className="card p-5 space-y-4">
          <h2 className="text-white/60 text-xs uppercase tracking-wide font-medium">Preferences</h2>
          {/* Language */}
          <div>
            <p className="text-white/60 text-sm mb-3">Default Language</p>
            <div className="grid grid-cols-3 gap-2">
              {FEATURED_LANGUAGES.map(code => {
                const lang = LANGUAGES.find(l => l.code === code)!
                return (
                  <button key={code}
                    onClick={() => { setLanguage(code, lang.name); handleSavePrefs({ preferred_language: code }) }}
                    className={`p-3 rounded-xl border text-center transition-all text-xs ${
                      user.preferred_language === code ? 'border-teal bg-teal/10 text-white' : 'border-white/8 text-white/50 hover:border-white/20'
                    }`}>
                    <div className="text-xl mb-0.5">{lang.flag}</div>
                    {lang.name}
                  </button>
                )
              })}
            </div>
          </div>
          {/* Notifications toggle */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/70 text-sm">Notifications</p>
              <p className="text-white/30 text-xs">Daily reminders and updates</p>
            </div>
            <button onClick={() => setNotifs(v => !v)}
              className={`w-12 h-6 rounded-full transition-all relative ${notifs ? 'bg-teal' : 'bg-white/15'}`}>
              <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-all ${notifs ? 'left-7' : 'left-1'}`} />
            </button>
          </div>
        </div>

        {/* Privacy */}
        <div className="card p-5 space-y-3">
          <h2 className="text-white/60 text-xs uppercase tracking-wide font-medium">Privacy & Data</h2>
          <div className="flex items-center justify-between py-2">
            <p className="text-white/70 text-sm">Save conversation history</p>
            <button onClick={() => setSaveHistory(v => !v)}
              className={`w-12 h-6 rounded-full transition-all relative ${saveHistory ? 'bg-teal' : 'bg-white/15'}`}>
              <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-all ${saveHistory ? 'left-7' : 'left-1'}`} />
            </button>
          </div>
          <div className="border-t border-white/5 pt-3">
            <p className="text-white/60 text-sm mb-2">Delete All Memories</p>
            <p className="text-white/30 text-xs mb-3">This action cannot be undone. Type DELETE to confirm.</p>
            <div className="flex gap-2">
              <input className="input-field text-sm py-2" placeholder='Type "DELETE"'
                value={deleteConfirm} onChange={e => setDeleteConfirm(e.target.value)} />
              <button onClick={handleDeleteMemories} disabled={deleteConfirm !== 'DELETE'}
                className="px-4 py-2 rounded-xl bg-red-500/15 text-red-400 text-sm border border-red-500/30 disabled:opacity-30 hover:bg-red-500/25 transition-colors flex-shrink-0">
                Delete
              </button>
            </div>
          </div>
        </div>

        {/* Sign out */}
        <button onClick={handleSignOut}
          className="btn-outline w-full py-4 text-sm flex items-center justify-center gap-2 text-white/50 hover:text-white/80">
          Sign Out →
        </button>
        <p className="text-center text-white/15 text-xs">Cali'O v1.0.0</p>
      </div>
    </div>
  )
}
