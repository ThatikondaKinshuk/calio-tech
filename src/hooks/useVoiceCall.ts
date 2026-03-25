'use client'
// src/hooks/useVoiceCall.ts
// Orchestrates: STT → emotion detection → AI call → TTS → lip sync

import { useCallback, useEffect, useRef } from 'react'
import { useAppStore, detectEmotion } from '@/lib/store'
import { createClient } from '@/lib/supabase'

// Extend Window for SpeechRecognition
declare global {
  interface Window {
    SpeechRecognition: typeof SpeechRecognition
    webkitSpeechRecognition: typeof SpeechRecognition
  }
}

export function useVoiceCall() {
  const store = useAppStore()
  const recognitionRef = useRef<SpeechRecognition | null>(null)
  const synthRef       = useRef<SpeechSynthesisUtterance | null>(null)
  const timerRef       = useRef<ReturnType<typeof setInterval> | null>(null)
  const supabase = createClient()

  // ── Session timer ────────────────────────────────────
  useEffect(() => {
    if (store.isCallActive) {
      timerRef.current = setInterval(() => store.incrementTimer(), 1000)
    } else {
      if (timerRef.current) clearInterval(timerRef.current)
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [store.isCallActive])

  // ── Start speech recognition ─────────────────────────
  const startListening = useCallback(() => {
    if (store.isBusy || !store.isCallActive) return

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      console.warn('SpeechRecognition not supported in this browser')
      return
    }

    // Cancel any ongoing speech
    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel()
    }

    const recognition = new SpeechRecognition()
    recognition.continuous      = false
    recognition.interimResults  = true
    recognition.lang            = store.languageCode
    recognitionRef.current      = recognition

    recognition.onstart = () => {
      store.setRecording(true)
      store.setInterimText('')
    }

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interim = ''
      let final   = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          final += event.results[i][0].transcript
        } else {
          interim += event.results[i][0].transcript
        }
      }
      store.setInterimText(interim || final)
      if (final) {
        store.setRecording(false)
        handleUserMessage(final)
      }
    }

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      console.error('STT error:', event.error)
      store.setRecording(false)
      if (event.error !== 'aborted') {
        // Retry listening after brief pause
        setTimeout(() => { if (store.isCallActive) startListening() }, 500)
      }
    }

    recognition.onend = () => {
      store.setRecording(false)
    }

    try { recognition.start() } catch (_) { store.setRecording(false) }
  }, [store.isCallActive, store.isBusy, store.languageCode])

  // ── Handle user message ──────────────────────────────
  const handleUserMessage = useCallback(async (text: string) => {
    if (!text.trim() || store.isBusy) return
    store.setBusy(true)
    store.setInterimText('')

    const emotion = detectEmotion(text)
    store.setEmotion(emotion)

    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) return

      // ── Create conversation if first message ───────
      let convId = store.conversationId
      if (!convId) {
        const { data: convo } = await supabase
          .from('conversations')
          .insert({ user_id: session.user.id, language: store.languageCode, title: text.slice(0, 60) })
          .select()
          .single()
        convId = convo?.id || null
        store.setConversationId(convId)
      }

      // ── Add 300ms "thinking" delay for naturalness ──
      await new Promise(r => setTimeout(r, 300 + Math.random() * 400))

      // ── Call AI via Edge Function ──────────────────
      const res = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          message:        text,
          conversationId: convId,
          language:       store.languageCode,
          messages:       store.messages.slice(-8),
        }),
      })

      if (!res.ok) {
        const err = await res.json()
        if (err.error === 'rate_limit') {
          speakText("You've been so chatty today! Take a little break and come back soon 💛")
          return
        }
        throw new Error(`AI call failed: ${res.status}`)
      }

      const { response: aiText } = await res.json()
      store.setCaliResponse(aiText)
      speakText(aiText)

    } catch (err) {
      console.error('Message handling error:', err)
      speakText("Something went a bit sideways on my end. Try again? 🦊")
    } finally {
      store.setBusy(false)
    }
  }, [store, supabase])

  // ── Speak text via SpeechSynthesis ──────────────────
  const speakText = useCallback((text: string) => {
    if (store.isMuted) {
      store.setCaliResponse(text)
      // Auto-restart listening after reading time
      setTimeout(() => { if (store.isCallActive) startListening() }, text.length * 50)
      return
    }

    window.speechSynthesis.cancel()

    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang  = store.languageCode
    utterance.rate  = 0.9
    utterance.pitch = 1.1
    utterance.volume = 1.0

    // Pick a voice if available
    const voices = window.speechSynthesis.getVoices()
    const langVoice = voices.find(v => v.lang === store.languageCode)
      || voices.find(v => v.lang.startsWith(store.languageCode.split('-')[0]))
    if (langVoice) utterance.voice = langVoice

    utterance.onend = () => {
      store.setCaliResponse('')
      // 500ms pause then restart listening
      setTimeout(() => { if (store.isCallActive && !store.isBusy) startListening() }, 500)
    }

    utterance.onerror = (e) => {
      console.error('TTS error:', e)
      setTimeout(() => { if (store.isCallActive) startListening() }, 500)
    }

    synthRef.current = utterance
    window.speechSynthesis.speak(utterance)
  }, [store, startListening])

  // ── Start call ───────────────────────────────────────
  const startCall = useCallback(async () => {
    store.setCallActive(true)
    store.resetTimer()
    store.clearMessages()

    // Request mic permission
    try {
      await navigator.mediaDevices.getUserMedia({ audio: true })
    } catch (err) {
      console.warn('Mic permission denied:', err)
    }

    // Greet user with language's colloquial greeting after brief delay
    setTimeout(() => {
      const greetings: Record<string, string> = {
        'en-US': "Hey! So good to hear from you! What's going on? 😊",
        'ta-IN': "Enna pa, sollu! Nalla irukkiya? 🦊",
        'hi-IN': "Bol na yaar, kya scene hai! 🦊",
        'es-MX': "¡Oye! ¿Qué onda? ¡Qué bueno escucharte! 🦊",
        'fr-FR': "Alors, quoi de neuf? Je suis contente de t'entendre! 🦊",
      }
      const greeting = greetings[store.languageCode] || greetings['en-US']
      store.setCaliResponse(greeting)
      speakText(greeting)
    }, 600)
  }, [store, speakText])

  // ── End call ─────────────────────────────────────────
  const endCall = useCallback(async () => {
    window.speechSynthesis.cancel()
    recognitionRef.current?.stop()
    store.setCallActive(false)
    store.setRecording(false)
    store.setBusy(false)
    store.setCaliResponse('')

    // Save memories in background
    if (store.conversationId && store.messages.length > 0) {
      const { data: { session } } = await supabase.auth.getSession()
      if (session) {
        fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/memory-save`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({ conversationId: store.conversationId, messages: store.messages }),
        }).catch(console.error)
      }
    }
  }, [store, supabase])

  // ── Toggle mute ──────────────────────────────────────
  const toggleMute = useCallback(() => {
    const newMuted = !store.isMuted
    store.setMuted(newMuted)
    if (newMuted) window.speechSynthesis.cancel()
  }, [store])

  return {
    startCall,
    endCall,
    startListening,
    speakText,
    toggleMute,
    isCallActive: store.isCallActive,
    isRecording:  store.isRecording,
    isBusy:       store.isBusy,
    isMuted:      store.isMuted,
    sessionTimer: store.sessionTimer,
    caliResponse: store.caliResponse,
    interimText:  store.interimText,
    currentEmotion: store.currentEmotion,
  }
}

// ── Format timer MM:SS ────────────────────────────────────
export function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0')
  const s = (seconds % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}
