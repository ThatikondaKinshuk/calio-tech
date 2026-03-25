'use client'
// src/app/auth/signup/page.tsx

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import FoxAvatar from '@/components/FoxAvatar'
import { createClient } from '@/lib/supabase'

const COUNTRY_CODES = [
  { code: '+1',  country: 'US', flag: '🇺🇸' },
  { code: '+44', country: 'GB', flag: '🇬🇧' },
  { code: '+91', country: 'IN', flag: '🇮🇳' },
  { code: '+92', country: 'PK', flag: '🇵🇰' },
  { code: '+234',country: 'NG', flag: '🇳🇬' },
  { code: '+254',country: 'KE', flag: '🇰🇪' },
  { code: '+20', country: 'EG', flag: '🇪🇬' },
  { code: '+62', country: 'ID', flag: '🇮🇩' },
  { code: '+63', country: 'PH', flag: '🇵🇭' },
  { code: '+82', country: 'KR', flag: '🇰🇷' },
  { code: '+55', country: 'BR', flag: '🇧🇷' },
  { code: '+33', country: 'FR', flag: '🇫🇷' },
  { code: '+49', country: 'DE', flag: '🇩🇪' },
  { code: '+81', country: 'JP', flag: '🇯🇵' },
  { code: '+86', country: 'CN', flag: '🇨🇳' },
]

export default function SignUpPage() {
  const router = useRouter()
  const supabase = createClient()

  const [tab, setTab] = useState<'signup' | 'login'>('signup')
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '', phone: '', countryCode: '+1' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.firstName.trim()) e.firstName = 'First name is required'
    if (!form.lastName.trim())  e.lastName  = 'Last name is required'
    if (!form.email.includes('@')) e.email = 'Enter a valid email address'
    if (form.password.length < 8 || !/\d/.test(form.password))
      e.password = 'Password must be at least 8 characters and include a number'
    return e
  }

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }

    setLoading(true)
    setErrors({})

    const { error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        data: {
          full_name: `${form.firstName} ${form.lastName}`,
        },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    })

    if (error) {
      if (error.message.includes('already registered')) {
        setErrors({ email: 'An account with this email already exists' })
      } else {
        setErrors({ general: error.message })
      }
      setLoading(false)
      return
    }

    router.push('/onboarding')
  }

  const handleGoogleSignIn = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    })
  }

  const f = (key: string) => (val: string) => setForm(prev => ({ ...prev, [key]: val }))

  return (
    <div className="min-h-screen bg-navy flex">
      {/* ── Left panel ────────────────────────────── */}
      <div className="hidden lg:flex flex-col items-center justify-center flex-1 relative overflow-hidden px-12">
        <div className="aurora-container"><div className="aurora-1" /><div className="aurora-2" /></div>
        <div className="relative z-10 text-center">
          <div className="w-40 h-40 mx-auto mb-6 rounded-full border-2 border-fox/50 flex items-center justify-center bg-fox/10">
            <FoxAvatar state="idle" size="medium" />
          </div>
          <h2 className="font-display text-3xl text-white mb-3">Welcome to Cali'O</h2>
          <p className="text-white/50 text-sm max-w-xs leading-relaxed">
            Your AI companion who speaks your language the way your people actually speak it.
          </p>
          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mt-10">
            {[['100+', 'Languages'], ['4.2B', 'Users for'], ['∞', 'Memories']].map(([val, label]) => (
              <div key={label} className="card p-4 text-center">
                <div className="text-fox font-display text-xl font-bold">{val}</div>
                <div className="text-white/40 text-xs mt-1">{label}</div>
              </div>
            ))}
          </div>
        </div>
        {/* Tree silhouettes */}
        <svg className="tree-silhouette left-0" width="120" height="200" viewBox="0 0 180 300">
          <path d="M 90 300 L 90 180 L 40 180 L 90 100 L 50 100 L 90 30 L 130 100 L 90 100 L 140 180 L 90 180" fill="white"/>
        </svg>
        <svg className="tree-silhouette right-0" width="120" height="200" viewBox="0 0 180 300" style={{ transform: 'scaleX(-1)' }}>
          <path d="M 90 300 L 90 180 L 40 180 L 90 100 L 50 100 L 90 30 L 130 100 L 90 100 L 140 180 L 90 180" fill="white"/>
        </svg>
      </div>

      {/* ── Right panel (form) ────────────────────── */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          {/* Tab switcher */}
          <div className="flex rounded-xl overflow-hidden border border-white/10 mb-8">
            {(['login', 'signup'] as const).map(t => (
              <button
                key={t}
                onClick={() => t === 'login' ? router.push('/auth/signin') : setTab('signup')}
                className={`flex-1 py-3 text-sm font-semibold transition-all ${
                  tab === t
                    ? 'bg-gradient-to-r from-fox to-fox-light text-white'
                    : 'text-white/40 hover:text-white/70'
                }`}
              >
                {t === 'login' ? 'Login' : 'Sign Up'}
              </button>
            ))}
          </div>

          <h1 className="font-display text-2xl text-white mb-2">Create your account</h1>
          <p className="text-white/40 text-sm mb-8">4-day free trial · No credit card required</p>

          {errors.general && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-xl p-4 mb-6">
              {errors.general}
            </div>
          )}

          <form onSubmit={handleSignUp} className="space-y-4">
            {/* Name row */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <input className={`input-field ${errors.firstName ? 'border-red-500/50' : ''}`}
                  placeholder="First Name" value={form.firstName} onChange={e => f('firstName')(e.target.value)} />
                {errors.firstName && <p className="text-red-400 text-xs mt-1">{errors.firstName}</p>}
              </div>
              <div>
                <input className={`input-field ${errors.lastName ? 'border-red-500/50' : ''}`}
                  placeholder="Last Name" value={form.lastName} onChange={e => f('lastName')(e.target.value)} />
                {errors.lastName && <p className="text-red-400 text-xs mt-1">{errors.lastName}</p>}
              </div>
            </div>

            {/* Phone */}
            <div className="flex gap-2">
              <select
                className="input-field w-28 flex-shrink-0"
                value={form.countryCode}
                onChange={e => f('countryCode')(e.target.value)}
              >
                {COUNTRY_CODES.map(c => (
                  <option key={c.code} value={c.code}>{c.flag} {c.code}</option>
                ))}
              </select>
              <input className="input-field" placeholder="Phone Number (optional)"
                value={form.phone} onChange={e => f('phone')(e.target.value)} />
            </div>

            {/* Email */}
            <div>
              <input
                type="email"
                className={`input-field ${errors.email ? 'border-red-500/50' : ''}`}
                placeholder="Email Address"
                value={form.email}
                onChange={e => f('email')(e.target.value)}
              />
              {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
            </div>

            {/* Password */}
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                className={`input-field pr-12 ${errors.password ? 'border-red-500/50' : ''}`}
                placeholder="Password (min 8 chars, 1 number)"
                value={form.password}
                onChange={e => f('password')(e.target.value)}
              />
              <button type="button" onClick={() => setShowPass(v => !v)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 text-sm">
                {showPass ? '🙈' : '👁️'}
              </button>
              {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password}</p>}
            </div>

            <button type="submit" disabled={loading}
              className="btn-fox w-full py-4 text-base disabled:opacity-50 disabled:cursor-not-allowed">
              {loading ? 'Creating account...' : 'Sign Up →'}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-4 my-6">
            <div className="flex-1 h-px bg-white/10" />
            <span className="text-white/30 text-sm">or</span>
            <div className="flex-1 h-px bg-white/10" />
          </div>

          {/* Google OAuth */}
          <button onClick={handleGoogleSignIn}
            className="btn-outline w-full py-3.5 flex items-center justify-center gap-3 text-sm">
            <svg width="18" height="18" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continue with Google
          </button>

          <p className="text-center text-white/30 text-sm mt-6">
            Already have an account?{' '}
            <Link href="/auth/signin" className="text-teal hover:text-teal/80">Login</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
