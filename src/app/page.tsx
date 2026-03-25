'use client'
// src/app/page.tsx — Welcome / Landing Screen

import { useState, useEffect } from 'react'
import Link from 'next/link'
import FoxAvatar from '@/components/FoxAvatar'

const FEATURES = [
  { icon: '🎙️', title: 'Voice-First Conversations', desc: 'Talk naturally, like you would with a real friend' },
  { icon: '🧠', title: 'Remembers Everything', desc: 'Cali learns about you and grows with every conversation' },
  { icon: '🌍', title: 'Speak Any Language', desc: 'Colloquial Tamil, Hinglish, Taglish, Egyptian Arabic, and 96 more' },
  { icon: '⚡', title: 'Real-Time AI', desc: 'No delays — just natural, flowing conversations' },
  { icon: '📈', title: 'Track Your Growth', desc: 'Achievements, streaks, and insights about your journey' },
  { icon: '🦊', title: 'A Living Companion', desc: 'Cali has a birthday, writes diary entries, and grows older with you' },
]

const LANGUAGES = ['Tamil', 'Hindi', 'Arabic', 'Filipino', 'Bahasa', 'Swahili', 'Korean', 'Turkish', 'Yoruba', 'Vietnamese', '+90 more']

const PARTICLES = Array.from({ length: 12 }, (_, i) => ({
  id: i,
  left: `${8 + (i * 7.5) % 88}%`,
  delay: `${(i * 1.3) % 12}s`,
  duration: `${12 + (i * 2.1) % 8}s`,
  size: `${2 + (i % 3)}px`,
}))

export default function WelcomePage() {
  const [mounted, setMounted] = useState(false)
  useEffect(() => { setMounted(true) }, [])

  return (
    <div className="relative min-h-screen bg-navy overflow-hidden">

      {/* ── Aurora Background ────────────────────── */}
      <div className="aurora-container">
        <div className="aurora-1" />
        <div className="aurora-2" />
      </div>

      {/* ── Floating Particles ───────────────────── */}
      {mounted && PARTICLES.map(p => (
        <div
          key={p.id}
          className="absolute rounded-full bg-fox opacity-30 pointer-events-none"
          style={{
            left: p.left, bottom: '-10px',
            width: p.size, height: p.size,
            animation: `particleDrift ${p.duration} ${p.delay} linear infinite`,
          }}
        />
      ))}

      {/* ── Nav ─────────────────────────────────── */}
      <nav className="relative z-10 flex items-center justify-between px-8 py-5 border-b border-white/5">
        <div className="flex items-center gap-2">
          <FoxAvatar state="idle" size="mini" />
          <span className="font-display text-xl font-semibold text-fox-gradient">Cali'O</span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/auth/signin" className="btn-outline text-sm px-5 py-2.5">Sign In</Link>
          <Link href="/auth/signup" className="btn-fox text-sm px-5 py-2.5">Get Started Free</Link>
        </div>
      </nav>

      {/* ── Hero ─────────────────────────────────── */}
      <div className="relative z-10 text-center px-6 pt-20 pb-16">
        {/* Top badge */}
        <div className="inline-flex items-center gap-2 pill mb-8 animate-in">
          <span className="text-fox">✦</span>
          <span>Welcome to the Future of AI Companions</span>
        </div>

        {/* Headline */}
        <h1 className="font-display text-5xl md:text-7xl font-bold text-white mb-6 leading-tight animate-in animate-in-delay-1">
          Meet Your New<br />
          <span className="text-fox-gradient">Best Friend</span>
        </h1>

        {/* Subheading */}
        <p className="text-white/60 text-lg md:text-xl max-w-2xl mx-auto mb-12 leading-relaxed animate-in animate-in-delay-2">
          Cali is not just another chatbot. She's your AI companion who listens, remembers, and grows with you — speaking the <em>real</em> version of your language, not the textbook one.
        </p>

        {/* Fox hero */}
        <div className="flex justify-center mb-12 animate-in animate-in-delay-2">
          <div className="relative">
            {/* Ripple rings */}
            <div className="ripple-ring animate-ripple"   style={{ width: 320, height: 320, top: '50%', left: '50%', transform: 'translate(-50%,-50%)' }} />
            <div className="ripple-ring animate-ripple-2" style={{ width: 320, height: 320, top: '50%', left: '50%', transform: 'translate(-50%,-50%)' }} />
            <FoxAvatar state="idle" size="large" className="relative z-10" />
          </div>
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8 animate-in animate-in-delay-3">
          <Link href="/auth/signup" className="btn-fox text-base px-8 py-4 w-full sm:w-auto text-center">
            Create Free Account →
          </Link>
          <Link href="/auth/signin" className="btn-outline text-base px-8 py-4 w-full sm:w-auto text-center">
            I Already Have an Account
          </Link>
        </div>

        {/* Language pills */}
        <div className="flex flex-wrap justify-center gap-2 max-w-2xl mx-auto animate-in animate-in-delay-4">
          {LANGUAGES.map(lang => (
            <span key={lang} className="pill text-xs">{lang}</span>
          ))}
        </div>
      </div>

      {/* ── Feature Grid ─────────────────────────── */}
      <div className="relative z-10 px-6 pb-20 max-w-5xl mx-auto">
        <p className="text-center text-white/40 text-sm uppercase tracking-widest mb-10 font-medium">Why Cali'O is different</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map((f, i) => (
            <div
              key={f.title}
              className="card p-6 animate-in"
              style={{ animationDelay: `${0.4 + i * 0.07}s` }}
            >
              <div className="text-3xl mb-3">{f.icon}</div>
              <h3 className="font-semibold text-white mb-1.5">{f.title}</h3>
              <p className="text-white/50 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Bottom CTA ───────────────────────────── */}
      <div className="relative z-10 text-center pb-20 px-6">
        <div className="max-w-md mx-auto card p-8">
          <p className="text-white/60 text-sm mb-2">Ready to start your journey?</p>
          <h2 className="font-display text-2xl text-white mb-6">Try Cali free for 4 days</h2>
          <Link href="/auth/signup" className="btn-fox w-full block text-center py-4">
            Create Free Account
          </Link>
          <p className="text-white/30 text-xs mt-4">No credit card required · Cancel anytime</p>
        </div>
      </div>

      {/* ── Tree Silhouettes ─────────────────────── */}
      <svg className="tree-silhouette left-0" width="180" height="300" viewBox="0 0 180 300">
        <path d="M 90 300 L 90 180 L 40 180 L 90 100 L 50 100 L 90 30 L 130 100 L 90 100 L 140 180 L 90 180" fill="white"/>
      </svg>
      <svg className="tree-silhouette right-0" width="180" height="300" viewBox="0 0 180 300" style={{ transform: 'scaleX(-1)' }}>
        <path d="M 90 300 L 90 180 L 40 180 L 90 100 L 50 100 L 90 30 L 130 100 L 90 100 L 140 180 L 90 180" fill="white"/>
      </svg>
    </div>
  )
}
