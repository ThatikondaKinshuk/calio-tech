// src/lib/supabase.ts
import { createBrowserClient } from '@supabase/ssr'
import { createServerClient, type CookieOptions } from '@supabase/ssr'

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          phone: string | null
          full_name: string | null
          avatar_url: string | null
          plan: 'trial' | 'student' | 'starter' | 'plus' | 'enterprise'
          plan_expires_at: string | null
          trial_started_at: string
          student_verified: boolean
          stripe_customer_id: string | null
          preferred_language: string
          fox_fur_color: string
          fox_eye_color: string
          fox_expression_preset: string
          created_at: string
          updated_at: string
        }
        Insert: Partial<Database['public']['Tables']['users']['Row']>
        Update: Partial<Database['public']['Tables']['users']['Row']>
      }
      conversations: {
        Row: {
          id: string
          user_id: string
          title: string | null
          language: string
          duration_seconds: number
          exchange_count: number
          mood_tag: string | null
          topics: string[] | null
          created_at: string
          ended_at: string | null
        }
        Insert: Partial<Database['public']['Tables']['conversations']['Row']>
        Update: Partial<Database['public']['Tables']['conversations']['Row']>
      }
      messages: {
        Row: {
          id: string
          conversation_id: string
          user_id: string
          role: 'user' | 'assistant'
          content: string
          created_at: string
        }
        Insert: Partial<Database['public']['Tables']['messages']['Row']>
        Update: Partial<Database['public']['Tables']['messages']['Row']>
      }
      memories: {
        Row: {
          id: string
          user_id: string
          category: string
          title: string
          description: string
          is_permanent: boolean
          created_at: string
          updated_at: string
        }
        Insert: Partial<Database['public']['Tables']['memories']['Row']>
        Update: Partial<Database['public']['Tables']['memories']['Row']>
      }
      diary_entries: {
        Row: {
          id: string
          user_id: string
          content: string
          mood: string | null
          entry_date: string
          created_at: string
        }
        Insert: Partial<Database['public']['Tables']['diary_entries']['Row']>
        Update: Partial<Database['public']['Tables']['diary_entries']['Row']>
      }
      achievements: {
        Row: { id: string; user_id: string; achievement_key: string; unlocked_at: string }
        Insert: Partial<Database['public']['Tables']['achievements']['Row']>
        Update: Partial<Database['public']['Tables']['achievements']['Row']>
      }
      streaks: {
        Row: { id: string; user_id: string; current_streak: number; longest_streak: number; last_conversation_date: string | null }
        Insert: Partial<Database['public']['Tables']['streaks']['Row']>
        Update: Partial<Database['public']['Tables']['streaks']['Row']>
      }
    }
  }
}

// Client-side Supabase client (browser)
export function createClient() {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )
}

// Server-side Supabase client (Next.js server components / API routes)
export async function createServerSupabaseClient() {
  const { cookies } = await import('next/headers')
  const cookieStore = cookies()
  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) { return cookieStore.get(name)?.value },
        set(name: string, value: string, options: CookieOptions) {
          try { cookieStore.set({ name, value, ...options }) } catch (_) {}
        },
        remove(name: string, options: CookieOptions) {
          try { cookieStore.set({ name, value: '', ...options }) } catch (_) {}
        },
      },
    }
  )
}
