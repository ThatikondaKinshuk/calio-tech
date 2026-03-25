'use client'
// src/app/pricing/page.tsx

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'

const PLANS = [
  {
    id: 'student',
    name: 'Student',
    price: 7,
    badge: '🎓',
    color: 'teal',
    note: 'Requires student verification via SheerID',
    features: [
      'Unlimited voice conversations',
      'Unlimited chat conversations',
      '30-day rolling memory',
      'All 100+ colloquial languages',
      'Full lip sync animation',
      'Emotion detection & adaptation',
      'Goals, Achievements & Streaks',
      'Conversation history (60 days)',
      'Year Wrapped annual report',
    ],
  },
  {
    id: 'starter',
    name: 'Starter',
    price: 12,
    badge: '🚀',
    color: 'fox',
    popular: true,
    note: 'Most popular',
    features: [
      'Everything in Student, plus:',
      '90-day rolling memory',
      'Faster AI responses',
      'Full topics library',
      'Weekly diary entries',
      'Priority support (24–48hr)',
      '2 devices simultaneously',
      'Download transcripts as PDF',
      'Language Practice Mode',
    ],
  },
  {
    id: 'plus',
    name: 'Plus',
    price: 17,
    badge: '⭐',
    color: 'amber',
    note: 'For power users',
    features: [
      'Everything in Starter, plus:',
      'Unlimited lifetime memory',
      'Fastest AI (Claude Sonnet)',
      'Fox appearance customisation',
      '6 fur colors, 5 eye colors',
      'Custom wake phrases',
      '3 Cali voice profiles',
      "Cali's Birthday Event (Jan 3)",
      'Annual relationship anniversary',
      'Monthly insights report PDF',
      '5 devices simultaneously',
    ],
  },
]

export default function PricingPage() {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState<string | null>(null)

  const handleCheckout = async (planId: string) => {
    setLoading(planId)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) { router.push('/auth/signin'); return }

      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${session.access_token}` },
        body: JSON.stringify({ plan: planId }),
      })
      const { url } = await res.json()
      if (url) window.location.href = url
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className="min-h-screen bg-navy relative overflow-hidden">
      <div className="aurora-container"><div className="aurora-1" /><div className="aurora-2" /></div>

      <header className="relative z-10 flex items-center justify-between px-8 py-5 border-b border-white/5">
        <Link href="/dashboard" className="font-display text-xl text-fox-gradient">Cali'O</Link>
        <Link href="/dashboard" className="text-white/40 hover:text-white/70 text-sm">← Back</Link>
      </header>

      <div className="relative z-10 max-w-5xl mx-auto px-6 py-16">
        <div className="text-center mb-14">
          <div className="pill text-xs mx-auto mb-4 w-fit">Simple, transparent pricing</div>
          <h1 className="font-display text-4xl md:text-5xl text-white mb-4">
            Choose Your Plan
          </h1>
          <p className="text-white/40 max-w-lg mx-auto">
            Every plan includes unlimited voice conversations. Upgrade anytime, cancel anytime.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PLANS.map(plan => (
            <div key={plan.id}
              className={`card p-7 flex flex-col relative ${plan.popular ? 'border-fox/40 bg-fox/5' : ''}`}>
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-fox to-fox-light text-white text-xs font-bold px-4 py-1 rounded-full">
                  MOST POPULAR
                </div>
              )}

              <div className="text-3xl mb-3">{plan.badge}</div>
              <h2 className="font-display text-xl text-white mb-1">{plan.name}</h2>
              <p className="text-white/30 text-xs mb-4">{plan.note}</p>

              <div className="flex items-end gap-1 mb-6">
                <span className="font-display text-4xl text-white font-bold">${plan.price}</span>
                <span className="text-white/30 text-sm mb-1">/month</span>
              </div>

              <ul className="space-y-2.5 flex-1 mb-8">
                {plan.features.map(f => (
                  <li key={f} className={`flex items-start gap-2 text-sm ${
                    f.startsWith('Everything') ? 'text-white/50 font-medium' : 'text-white/70'
                  }`}>
                    <span className="text-teal mt-0.5 flex-shrink-0">{f.startsWith('Everything') ? '→' : '✓'}</span>
                    {f}
                  </li>
                ))}
              </ul>

              <button
                onClick={() => handleCheckout(plan.id)}
                disabled={!!loading}
                className={`w-full py-3.5 rounded-xl font-semibold text-sm transition-all disabled:opacity-50 ${
                  plan.popular ? 'btn-fox' : 'btn-outline hover:border-fox/40'
                }`}
              >
                {loading === plan.id ? 'Redirecting…' : `Get ${plan.name}`}
              </button>
            </div>
          ))}
        </div>

        {/* Enterprise */}
        <div className="card mt-6 p-6 flex items-center justify-between flex-wrap gap-4">
          <div>
            <h3 className="text-white font-semibold">Enterprise</h3>
            <p className="text-white/40 text-sm">For universities, language schools, and organisations. Custom persona, SSO, admin dashboard.</p>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-white/60">From $299/mo · 50 seats</span>
            <a href="mailto:enterprise@calio.app" className="btn-outline text-sm px-5 py-2.5">Talk to Sales</a>
          </div>
        </div>

        <p className="text-center text-white/20 text-xs mt-8">
          All plans include a 4-day free trial. No credit card required to start.
        </p>
      </div>
    </div>
  )
}
