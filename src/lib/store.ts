// src/lib/store.ts
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Database } from './supabase'

type User    = Database['public']['Tables']['users']['Row']
type Message = Database['public']['Tables']['messages']['Row']
type Memory  = Database['public']['Tables']['memories']['Row']

// ── Types ──────────────────────────────────────────────────
interface ConversationState {
  conversationId: string | null
  messages: Message[]
  isRecording: boolean
  isBusy: boolean
  isMuted: boolean
  isCallActive: boolean
  currentEmotion: 'curious' | 'empathetic' | 'joyful' | 'supportive'
  interimText: string       // live STT transcript
  caliResponse: string      // last Cali response for teleprompter
  wordIndex: number         // current teleprompter word index
}

interface AppState extends ConversationState {
  // Auth / User
  user: User | null
  isLoading: boolean

  // Language
  languageCode: string
  languageName: string

  // Session data
  streak: number
  memoryCards: Memory[]
  sessionTimer: number      // seconds elapsed in current call

  // Actions
  setUser: (user: User | null) => void
  setLoading: (loading: boolean) => void
  setLanguage: (code: string, name: string) => void
  setConversationId: (id: string | null) => void
  addMessage: (message: Message) => void
  clearMessages: () => void
  setRecording: (recording: boolean) => void
  setBusy: (busy: boolean) => void
  setMuted: (muted: boolean) => void
  setCallActive: (active: boolean) => void
  setEmotion: (emotion: AppState['currentEmotion']) => void
  setInterimText: (text: string) => void
  setCaliResponse: (text: string) => void
  setWordIndex: (index: number) => void
  setStreak: (streak: number) => void
  setMemoryCards: (cards: Memory[]) => void
  incrementTimer: () => void
  resetTimer: () => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      // Initial state
      user: null,
      isLoading: true,
      languageCode: 'en-US',
      languageName: 'English',
      conversationId: null,
      messages: [],
      isRecording: false,
      isBusy: false,
      isMuted: false,
      isCallActive: false,
      currentEmotion: 'curious',
      interimText: '',
      caliResponse: '',
      wordIndex: 0,
      streak: 0,
      memoryCards: [],
      sessionTimer: 0,

      // Actions
      setUser:           (user)     => set({ user }),
      setLoading:        (isLoading)=> set({ isLoading }),
      setLanguage:       (languageCode, languageName) => set({ languageCode, languageName }),
      setConversationId: (conversationId) => set({ conversationId }),
      addMessage:        (message)  => set((s) => ({ messages: [...s.messages, message] })),
      clearMessages:     ()         => set({ messages: [], conversationId: null }),
      setRecording:      (isRecording) => set({ isRecording }),
      setBusy:           (isBusy)   => set({ isBusy }),
      setMuted:          (isMuted)  => set({ isMuted }),
      setCallActive:     (isCallActive) => set({ isCallActive }),
      setEmotion:        (currentEmotion) => set({ currentEmotion }),
      setInterimText:    (interimText) => set({ interimText }),
      setCaliResponse:   (caliResponse) => set({ caliResponse, wordIndex: 0 }),
      setWordIndex:      (wordIndex) => set({ wordIndex }),
      setStreak:         (streak)   => set({ streak }),
      setMemoryCards:    (memoryCards) => set({ memoryCards }),
      incrementTimer:    ()         => set((s) => ({ sessionTimer: s.sessionTimer + 1 })),
      resetTimer:        ()         => set({ sessionTimer: 0 }),
    }),
    {
      name: 'calio-store',
      partialize: (state) => ({
        languageCode: state.languageCode,
        languageName: state.languageName,
      }),
    }
  )
)

// ── Emotion detection (client-side, zero cost) ────────────
const EMOTION_KEYWORDS = {
  empathetic: ['stressed','anxious','worried','scared','nervous','overwhelmed','panic','fear','stress','anxiety'],
  joyful:     ['happy','excited','amazing','wonderful','great','fantastic','thrilled','love','awesome','overjoyed'],
  supportive: ['sad','lonely','tired','exhausted','depressed','down','upset','crying','hopeless','lost'],
} as const

export function detectEmotion(text: string): AppState['currentEmotion'] {
  const lower = text.toLowerCase()
  for (const [emotion, keywords] of Object.entries(EMOTION_KEYWORDS)) {
    if (keywords.some((kw) => lower.includes(kw)))
      return emotion as AppState['currentEmotion']
  }
  return 'curious'
}
