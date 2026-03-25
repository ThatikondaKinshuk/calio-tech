'use client'
// src/app/auth/signin/page.tsx

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import FoxAvatar from '@/components/FoxAvatar'
import { createClient } from '@/lib/supabase'

export default function SignInPage() {
  const router = useRouter()
  const supabase = createClient()

  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)
  const [resetSent, setResetSent] = useState(false)

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.email || !form.password) {
      setErrors({ general: 'Please enter your email and password' })
      return
    }
    setLoading(true)
    setErrors({})

    const { error } = await supabase.auth.signInWithPassword({
      email: form.email,
      password: form.password,
    })

    if (error) {
      setErrors({ general: 'Invalid email or password. Please try again.' })
      setLoading(false)
      return
    }

    router.push('/dashboard')
  }

  const handleForgotPassword = async () => {
    if (!form.email) { setErrors({ email: 'Enter your email first' }); return }
    await supabase.auth.resetPasswordForEmail(form.email, {
      redirectTo: `${window.location.origin}/auth/reset-password`,
    })
    setResetSent(true)
  }

  const handleGoogle = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    })
  }

  return (
    <div className="min-h-screen bg-navy flex items-center justify-center p-8 relative overflow-hidden">
      <div className="aurora-container"><div className="aurora-1" /><div className="aurora-2" /></div>

      <div className="relative z-10 w-full max-w-md">
        {/* Back link */}
        <Link href="/" className="flex items-center gap-2 text-white/40 hover:text-white/70 text-sm mb-8 transition-colors">
          ← Back
        </Link>

        {/* Logo */}
        <div className="flex items-center gap-3 mb-8">
          <FoxAvatar state="idle" size="small" />
          <div>
            <h1 className="font-display text-2xl text-white">Welcome back</h1>
            <p className="text-white/40 text-sm">Cali missed you 🦊</p>
          </div>
        </div>

        {/* Tab switcher */}
        <div className="flex rounded-xl overflow-hidden border border-white/10 mb-8">
          <Link href="/auth/signin"
            className="flex-1 py-3 text-sm font-semibold text-center bg-gradient-to-r from-fox to-fox-light text-white">
            Login
          </Link>
          <Link href="/auth/signup"
            className="flex-1 py-3 text-sm font-semibold text-center text-white/40 hover:text-white/70 transition-colors">
            Sign Up
          </Link>
        </div>

        {resetSent && (
          <div className="bg-teal/10 border border-teal/30 text-teal text-sm rounded-xl p-4 mb-6">
            ✓ Password reset email sent. Check your inbox.
          </div>
        )}

        {errors.general && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-xl p-4 mb-6">
            {errors.general}
          </div>
        )}

        <form onSubmit={handleSignIn} className="space-y-4">
          <div>
            <input
              type="email"
              className={`input-field ${errors.email ? 'border-red-500/50' : ''}`}
              placeholder="Email address"
              value={form.email}
              onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
            />
            {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
          </div>

          <div className="relative">
            <input
              type={showPass ? 'text' : 'password'}
              className="input-field pr-12"
              placeholder="Password"
              value={form.password}
              onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
            />
            <button type="button" onClick={() => setShowPass(v => !v)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 text-sm">
              {showPass ? '🙈' : '👁️'}
            </button>
          </div>

          <div className="flex justify-end">
            <button type="button" onClick={handleForgotPassword}
              className="text-teal text-sm hover:text-teal/80 transition-colors">
              Forgot Password?
            </button>
          </div>

          <button type="submit" disabled={loading}
            className="btn-fox w-full py-4 text-base disabled:opacity-50">
            {loading ? 'Signing in...' : 'Sign In →'}
          </button>
        </form>

        {/* Divider */}
        <div className="flex items-center gap-4 my-6">
          <div className="flex-1 h-px bg-white/10" />
          <span className="text-white/30 text-sm">or</span>
          <div className="flex-1 h-px bg-white/10" />
        </div>

        {/* Google */}
        <button onClick={handleGoogle}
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
          New to Cali'O?{' '}
          <Link href="/auth/signup" className="text-teal hover:text-teal/80">Create account</Link>
        </p>
      </div>
    </div>
  )
}
