'use client'
// src/app/topics/page.tsx

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

const FILTERS = ['All Topics', 'Personal Growth', 'Career', 'Learning', 'Wellness', 'Creative', 'Casual Chat']

const TOPICS = [
  { icon: '☀️', title: 'Morning Motivation',      desc: 'Start your day with energy',              time: '5-10',  popular: true,  category: 'Personal Growth' },
  { icon: '💼', title: 'Career Goals Discussion', desc: 'Talk through your professional path',      time: '10-20', popular: true,  category: 'Career'          },
  { icon: '🌍', title: 'Language Practice',        desc: 'Sharpen your skills in any language',     time: '10-20', popular: false, category: 'Learning'        },
  { icon: '😌', title: 'Stress Relief Chat',       desc: 'Unwind and decompress with Cali',         time: '5-15',  popular: true,  category: 'Wellness'        },
  { icon: '💡', title: 'Creative Brainstorming',   desc: 'Explore ideas and unlock creativity',     time: '10-20', popular: false, category: 'Creative'        },
  { icon: '🗓️', title: 'Weekend Plans',           desc: 'Figure out your perfect weekend',         time: '5-10',  popular: false, category: 'Casual Chat'     },
  { icon: '📖', title: 'Book Discussion',          desc: 'Dive into a book you love or want to',   time: '15-25', popular: false, category: 'Learning'        },
  { icon: '🧘', title: 'Mindfulness Practice',    desc: 'Guided reflection and calm',              time: '5-15',  popular: true,  category: 'Wellness'        },
  { icon: '🔍', title: 'Problem Solving',          desc: 'Work through challenges together',        time: '10-20', popular: false, category: 'Personal Growth' },
  { icon: '✈️', title: 'Travel Dreams',           desc: 'Plan adventures or reminisce',            time: '10-20', popular: false, category: 'Casual Chat'     },
  { icon: '🎨', title: 'Creative Writing',         desc: 'Co-write a story or poem',               time: '15-30', popular: false, category: 'Creative'        },
  { icon: '🎯', title: 'Goal Setting',             desc: 'Define and refine your ambitions',        time: '10-20', popular: true,  category: 'Personal Growth' },
]

export default function TopicsPage() {
  const router = useRouter()
  const [activeFilter, setActiveFilter] = useState('All Topics')
  const [search, setSearch] = useState('')

  const filtered = TOPICS.filter(t =>
    (activeFilter === 'All Topics' || t.category === activeFilter) &&
    (!search || t.title.toLowerCase().includes(search.toLowerCase()))
  )

  const trending = TOPICS.filter(t => t.popular)

  const handleStart = (topic: typeof TOPICS[0]) => {
    // Store the topic prompt and navigate to call
    sessionStorage.setItem('cali_topic', topic.title)
    router.push('/call')
  }

  return (
    <div className="min-h-screen bg-navy">
      <header className="flex items-center gap-4 px-6 py-4 border-b border-white/5">
        <Link href="/dashboard" className="text-white/40 hover:text-white/70">←</Link>
        <div>
          <h1 className="text-white font-semibold">Conversation Topics</h1>
          <p className="text-white/40 text-xs">Choose what you'd like to talk about</p>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-6 py-6">
        {/* Search */}
        <input
          className="input-field mb-4"
          placeholder="Search topics…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        {/* Filters */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-6 scrollbar-none">
          {FILTERS.map(f => (
            <button key={f} onClick={() => setActiveFilter(f)}
              className={`pill text-xs flex-shrink-0 cursor-pointer transition-all ${
                activeFilter === f ? 'bg-fox/20 border-fox/40 text-fox-light' : 'hover:border-white/25'
              }`}>
              {f}
            </button>
          ))}
        </div>

        {/* Trending banner */}
        {!search && activeFilter === 'All Topics' && (
          <div className="bg-gradient-to-r from-teal/15 to-blue-500/10 border border-teal/20 rounded-xl p-4 mb-6">
            <p className="text-teal text-sm font-medium">🔥 Trending Now</p>
            <p className="text-white/40 text-xs">Most popular conversations this week</p>
          </div>
        )}

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(topic => (
            <div key={topic.title}
              className="card p-5 group cursor-pointer"
              onClick={() => handleStart(topic)}
            >
              <div className="flex items-start justify-between mb-3">
                <span className="text-2xl">{topic.icon}</span>
                {topic.popular && (
                  <span className="pill text-xs text-fox border-fox/30 bg-fox/10">Popular</span>
                )}
              </div>
              <h3 className="text-white text-sm font-semibold mb-1">{topic.title}</h3>
              <p className="text-white/40 text-xs leading-relaxed mb-3">{topic.desc}</p>
              <div className="flex items-center justify-between">
                <span className="text-white/25 text-xs">⏱ {topic.time} min</span>
                <span className="text-fox text-xs opacity-0 group-hover:opacity-100 transition-opacity">Start →</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
