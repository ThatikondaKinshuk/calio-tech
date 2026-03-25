'use client'
// src/app/onboarding/page.tsx

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import FoxAvatar from '@/components/FoxAvatar'
import { FEATURED_LANGUAGES, LANGUAGES } from '@/lib/languages'
import { useAppStore } from '@/lib/store'
import { createClient } from '@/lib/supabase'

const STEPS = ['language', 'microphone', 'explore'] as const
type Step = typeof STEPS[number]

export default function OnboardingPage() {
  const router = useRouter()
  const supabase = createClient()
  const { setLanguage } = useAppStore()

  const [step, setStep] = useState<Step>('language')
  const [selectedLang, setSelectedLang] = useState('en-US')
  const [micEnabled, setMicEnabled] = useState(false)
  const [micLoading, setMicLoading] = useState(false)

  const stepIndex = STEPS.indexOf(step)
  const featuredLangs = FEATURED_LANGUAGES.map(code => LANGUAGES.find(l => l.code === code)!)

  const handleEnableMic = async () => {
    setMicLoading(true)
    try {
      await navigator.mediaDevices.getUserMedia({ audio: true })
      setMicEnabled(true)
    } catch {
      setMicEnabled(false)
    }
    setMicLoading(false)
  }

  const handleNext = async () => {
    if (step === 'language') {
      const lang = LANGUAGES.find(l => l.code === selectedLang)!
      setLanguage(selectedLang, lang.name)
      // Save preference
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        await supabase.from('users').update({ preferred_language: selectedLang }).eq('id', user.id)
      }
      setStep('microphone')
    } else if (step === 'microphone') {
      setStep('explore')
    } else {
      router.push('/dashboard')
    }
  }

  const handleSkip = () => router.push('/dashboard')

  return (
    <div className="min-h-screen bg-navy flex items-center justify-center p-6 relative overflow-hidden">
      <div className="aurora-container"><div className="aurora-1" /><div className="aurora-2" /></div>

      {/* Skip button */}
      <button onClick={handleSkip}
        className="absolute top-6 right-6 text-white/30 hover:text-white/60 text-sm transition-colors z-10">
        Skip Tour
      </button>

      <div className="relative z-10 w-full max-w-lg">
        {/* Progress dots */}
        <div className="flex items-center justify-center gap-2 mb-10">
          {STEPS.map((s, i) => (
            <div
              key={s}
              className={`h-2 rounded-full transition-all duration-300 ${
                i === stepIndex ? 'w-8 bg-fox' : i < stepIndex ? 'w-2 bg-fox/40' : 'w-2 bg-white/15'
              }`}
            />
          ))}
        </div>

        {/* ── Step 1: Language ──────────────────────── */}
        {step === 'language' && (
          <div className="card p-8 animate-in">
            <div className="w-12 h-12 rounded-xl bg-teal/20 flex items-center justify-center text-2xl mb-4">🌍</div>
            <h2 className="font-display text-2xl text-white mb-2">Choose Your Language</h2>
            <p className="text-white/50 text-sm mb-8">Select your preferred conversation language</p>

            <div className="grid grid-cols-3 gap-3 mb-8">
              {featuredLangs.map(lang => (
                <button
                  key={lang.code}
                  onClick={() => setSelectedLang(lang.code)}
                  className={`p-4 rounded-xl border text-center transition-all ${
                    selectedLang === lang.code
                      ? 'border-teal bg-teal/10 text-white'
                      : 'border-white/10 bg-white/3 text-white/60 hover:border-white/25'
                  }`}
                >
                  <div className="text-2xl mb-1">{lang.flag}</div>
                  <div className="text-xs font-medium">{lang.code.split('-')[0].toUpperCase()}</div>
                  <div className="text-xs text-white/40 mt-0.5">{lang.name}</div>
                </button>
              ))}
            </div>

            <p className="text-white/30 text-xs text-center mb-6">
              You can change this anytime in settings
            </p>

            <button onClick={handleNext} className="btn-fox w-full py-4">
              Next →
            </button>
          </div>
        )}

        {/* ── Step 2: Microphone ────────────────────── */}
        {step === 'microphone' && (
          <div className="card p-8 animate-in text-center">
            <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center text-2xl mb-4 mx-auto">🎙️</div>
            <h2 className="font-display text-2xl text-white mb-2">Enable Microphone</h2>
            <p className="text-white/50 text-sm mb-10">Allow microphone access for voice conversations</p>

            <button
              onClick={handleEnableMic}
              disabled={micLoading}
              className={`w-32 h-32 rounded-full mx-auto mb-8 flex flex-col items-center justify-center gap-2 border-2 transition-all ${
                micEnabled
                  ? 'border-teal bg-teal/10 text-teal'
                  : 'border-white/20 bg-white/5 text-white/40 hover:border-white/40'
              }`}
            >
              <span className="text-4xl">{micLoading ? '⏳' : micEnabled ? '✓' : '🎙️'}</span>
              <span className="text-xs font-medium">{micEnabled ? 'Enabled ✓' : 'Enable'}</span>
            </button>

            <div className="flex gap-3">
              <button onClick={() => setStep('language')} className="btn-outline flex-1 py-3.5">
                ← Back
              </button>
              <button onClick={handleNext} className="btn-fox flex-1 py-3.5">
                Next →
              </button>
            </div>
          </div>
        )}

        {/* ── Step 3: Explore ───────────────────────── */}
        {step === 'explore' && (
          <div className="card p-8 animate-in">
            <div className="flex justify-center mb-6">
              <FoxAvatar state="idle" size="medium" />
            </div>
            <h2 className="font-display text-2xl text-white text-center mb-2">You're all set!</h2>
            <p className="text-white/50 text-sm text-center mb-8">
              Cali is ready to meet you. Your 4-day free trial starts now.
            </p>

            <div className="grid grid-cols-2 gap-3 mb-8">
              {[
                ['🎙️', 'Voice Conversations'],
                ['💬', 'Conversation Topics'],
                ['🎯', 'Goals & Challenges'],
                ['🏆', 'Achievements'],
                ['📚', 'History'],
                ['🎁', 'Year Wrapped'],
              ].map(([icon, label]) => (
                <div key={label} className="flex items-center gap-2 p-3 rounded-xl bg-white/3 border border-white/8">
                  <span>{icon}</span>
                  <span className="text-white/70 text-sm">{label}</span>
                </div>
              ))}
            </div>

            {/* Journey timeline */}
            <div className="flex items-center justify-between mb-8 text-xs text-white/30 overflow-x-auto pb-2">
              {['Welcome', 'Set Goals', 'Talk Daily', 'Earn Badges', 'Track Progress', 'Share'].map((t, i, arr) => (
                <div key={t} className="flex items-center gap-1 flex-shrink-0">
                  <div className={`w-2 h-2 rounded-full ${i === 0 ? 'bg-fox' : 'bg-white/20'}`} />
                  <span>{t}</span>
                  {i < arr.length - 1 && <span className="mx-1">→</span>}
                </div>
              ))}
            </div>

            <button onClick={handleNext} className="btn-fox w-full py-4 text-base">
              Start Your First Conversation →
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
