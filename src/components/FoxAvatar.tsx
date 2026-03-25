'use client'
// src/components/FoxAvatar.tsx
// The animated Cali fox SVG — heart of the product.

import { useEffect, useRef, useState } from 'react'
import { LipSyncEngine, type MouthShape, MOUTH_SHAPES } from '@/lib/lipSync'

export type FoxState = 'idle' | 'listening' | 'thinking' | 'speaking'
export type FurColor = 'red-brown' | 'arctic-white' | 'midnight-black' | 'sunset-orange' | 'forest-green' | 'lilac'
export type EyeColor = 'amber' | 'jade-green' | 'sky-blue' | 'violet' | 'silver'

const FUR_COLORS: Record<FurColor, { body: string; bodyLight: string; ear: string; tail: string }> = {
  'red-brown':      { body: '#d4620a', bodyLight: '#e8903a', ear: '#a03c0a', tail: '#c45520' },
  'arctic-white':   { body: '#e8e4df', bodyLight: '#f5f2ee', ear: '#c8c4bf', tail: '#d8d4cf' },
  'midnight-black': { body: '#2d2d2d', bodyLight: '#444444', ear: '#1a1a1a', tail: '#383838' },
  'sunset-orange':  { body: '#e8520a', bodyLight: '#ff7a2a', ear: '#b83a08', tail: '#d44510' },
  'forest-green':   { body: '#3a7a3a', bodyLight: '#5aaa5a', ear: '#2a5a2a', tail: '#4a8a4a' },
  'lilac':          { body: '#9a70c0', bodyLight: '#b890e0', ear: '#7a50a0', tail: '#8a60b0' },
}

const EYE_COLORS: Record<EyeColor, string> = {
  'amber':      '#f5a623',
  'jade-green': '#3dba7a',
  'sky-blue':   '#4a9fd4',
  'violet':     '#9a60d0',
  'silver':     '#c0c8d8',
}

interface FoxAvatarProps {
  state: FoxState
  text?: string          // text being spoken (for lip sync)
  size?: 'small' | 'medium' | 'large' | 'mini'
  furColor?: FurColor
  eyeColor?: EyeColor
  className?: string
}

const SIZES = {
  mini:   { width: 32,  height: 38 },
  small:  { width: 80,  height: 95 },
  medium: { width: 160, height: 190 },
  large:  { width: 280, height: 330 },
}

export default function FoxAvatar({
  state = 'idle',
  text,
  size = 'large',
  furColor = 'red-brown',
  eyeColor = 'amber',
  className = '',
}: FoxAvatarProps) {
  const [mouthShape, setMouthShape] = useState<MouthShape>('SMILE')
  const [isBlinking, setIsBlinking] = useState(false)
  const lipSyncRef = useRef<LipSyncEngine | null>(null)
  const dims = SIZES[size]
  const fur  = FUR_COLORS[furColor]
  const eye  = EYE_COLORS[eyeColor]

  // Lip sync
  useEffect(() => {
    if (!lipSyncRef.current) {
      lipSyncRef.current = new LipSyncEngine(setMouthShape)
    }
    if (state === 'speaking' && text) {
      lipSyncRef.current.start(text)
    } else {
      lipSyncRef.current.stop()
    }
    return () => { lipSyncRef.current?.stop() }
  }, [state, text])

  // Blink timer
  useEffect(() => {
    const blink = () => {
      setIsBlinking(true)
      setTimeout(() => setIsBlinking(false), 180)
    }
    const timer = setInterval(blink, 5500)
    return () => clearInterval(timer)
  }, [])

  const mouthPath = MOUTH_SHAPES[mouthShape]
  const showLowerLip = ['A', 'E', 'O'].includes(mouthShape)
  const showTongue   = ['A', 'O'].includes(mouthShape)

  // Animation classes based on state
  const bodyClass    = state === 'speaking' ? 'animate-fox-breathe' : 'animate-fox-breathe'
  const floatClass   = 'animate-fox-float'
  const tailClass    = state === 'thinking' ? '[animation-duration:2s]' : ''
  const glowOpacity  = state === 'speaking' ? 0.55 : 0.35
  const glowRadius   = state === 'speaking' ? 55 : 35

  if (size === 'mini') {
    return (
      <svg width={dims.width} height={dims.height} viewBox="0 0 32 38" className={className}>
        <defs>
          <radialGradient id="eyeGrad-mini" cx="50%" cy="40%">
            <stop offset="0%" stopColor={eye} />
            <stop offset="100%" stopColor={eye} stopOpacity="0.7" />
          </radialGradient>
        </defs>
        {/* Simplified mini fox */}
        <ellipse cx="16" cy="24" rx="11" ry="13" fill={fur.body} />
        <ellipse cx="16" cy="28" rx="7" ry="8" fill="#f5e6d3" />
        {/* Left ear */}
        <polygon points="7,14 4,4 12,10" fill={fur.body} />
        <polygon points="8,13 6,6 11,10" fill={fur.ear} opacity="0.6" />
        {/* Right ear */}
        <polygon points="25,14 28,4 20,10" fill={fur.body} />
        <polygon points="24,13 26,6 21,10" fill={fur.ear} opacity="0.6" />
        {/* Eyes */}
        <circle cx="12" cy="19" r="2.5" fill="url(#eyeGrad-mini)" />
        <circle cx="20" cy="19" r="2.5" fill="url(#eyeGrad-mini)" />
        <circle cx="12.8" cy="18.2" r="0.8" fill="white" opacity="0.9" />
        <circle cx="20.8" cy="18.2" r="0.8" fill="white" opacity="0.9" />
        {/* Nose */}
        <ellipse cx="16" cy="24" rx="2" ry="1.5" fill="#2c1810" />
        {/* Smile */}
        <path d="M 13 26.5 Q 16 29 19 26.5" stroke="#2c1810" strokeWidth="0.8" fill="none" />
      </svg>
    )
  }

  return (
    <svg
      width={dims.width}
      height={dims.height}
      viewBox="0 0 280 330"
      className={`${floatClass} ${bodyClass} ${className}`}
      style={{ filter: `drop-shadow(0 ${glowRadius}px ${glowRadius * 0.7}px rgba(${fur.body === '#d4620a' ? '212,98,10' : '150,150,150'},${glowOpacity}))` }}
    >
      <defs>
        <linearGradient id={`foxBody-${size}`}  x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%"   stopColor={fur.bodyLight} />
          <stop offset="100%" stopColor={fur.body} />
        </linearGradient>
        <linearGradient id={`foxBelly-${size}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%"   stopColor="#f5e6d3" />
          <stop offset="100%" stopColor="#ffe0b8" />
        </linearGradient>
        <linearGradient id={`foxEar-${size}`}   x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%"   stopColor={fur.ear} />
          <stop offset="100%" stopColor={fur.body} />
        </linearGradient>
        <radialGradient id={`foxEye-${size}`}   cx="40%" cy="35%">
          <stop offset="0%"   stopColor={eye} />
          <stop offset="80%"  stopColor={eye} stopOpacity="0.8" />
          <stop offset="100%" stopColor="#2c1a0a" />
        </radialGradient>
        <radialGradient id={`foxNose-${size}`}  cx="40%" cy="35%">
          <stop offset="0%"   stopColor="#4a2c1a" />
          <stop offset="100%" stopColor="#2c1810" />
        </radialGradient>
        <radialGradient id={`foxGlow-${size}`}  cx="50%" cy="50%">
          <stop offset="0%"   stopColor={fur.body} stopOpacity="0.4" />
          <stop offset="100%" stopColor={fur.body} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`foxBlush-${size}`} cx="50%" cy="50%">
          <stop offset="0%"   stopColor="#ff9060" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#ff9060" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* ── Stage ambient glow ─────────────────────── */}
      <ellipse
        cx="140" cy="200"
        rx={state === 'speaking' ? 145 : 110}
        ry={state === 'speaking' ? 145 : 110}
        fill={`url(#foxGlow-${size})`}
        opacity={state === 'speaking' ? 0.8 : 0.4}
        style={{ transition: 'rx 0.5s ease, ry 0.5s ease, opacity 0.5s ease' }}
      />

      {/* ── Tail ──────────────────────────────────── */}
      <g className={`animate-fox-tail ${tailClass}`} style={{ transformOrigin: '90px 230px' }}>
        <ellipse cx="70" cy="265" rx="45" ry="22" fill={`url(#foxBody-${size})`} transform="rotate(-20, 70, 265)" />
        <ellipse cx="45" cy="278" rx="22" ry="14" fill="#f5e6d3" transform="rotate(-20, 45, 278)" />
      </g>

      {/* ── Body ──────────────────────────────────── */}
      <ellipse cx="140" cy="220" rx="72" ry="80" fill={`url(#foxBody-${size})`} />
      {/* Belly */}
      <ellipse cx="140" cy="230" rx="44" ry="55" fill={`url(#foxBelly-${size})`} />

      {/* ── Left Ear ──────────────────────────────── */}
      <g className="animate-fox-ear-l" style={{ transformOrigin: '95px 110px' }}>
        <polygon points="80,120 65,60 115,108" fill={`url(#foxBody-${size})`} />
        <polygon points="85,118 72,70 108,110" fill={`url(#foxEar-${size})`} opacity="0.75" />
      </g>

      {/* ── Right Ear ─────────────────────────────── */}
      <g className="animate-fox-ear-r" style={{ transformOrigin: '185px 110px' }}>
        <polygon points="200,120 215,60 165,108" fill={`url(#foxBody-${size})`} />
        <polygon points="195,118 208,70 172,110" fill={`url(#foxEar-${size})`} opacity="0.75" />
      </g>

      {/* ── Head ──────────────────────────────────── */}
      <ellipse cx="140" cy="148" rx="72" ry="68" fill={`url(#foxBody-${size})`} />

      {/* ── Muzzle ────────────────────────────────── */}
      <ellipse cx="140" cy="170" rx="35" ry="28" fill={`url(#foxBelly-${size})`} />

      {/* ── Blush cheeks ──────────────────────────── */}
      <ellipse cx="100" cy="162" rx="18" ry="12" fill={`url(#foxBlush-${size})`}
        className={state === 'speaking' ? 'animate-glow-pulse' : ''} />
      <ellipse cx="180" cy="162" rx="18" ry="12" fill={`url(#foxBlush-${size})`}
        className={state === 'speaking' ? 'animate-glow-pulse' : ''} />

      {/* ── Left Eye ──────────────────────────────── */}
      <g style={{ transform: isBlinking ? 'scaleY(0.05)' : 'scaleY(1)', transformOrigin: '108px 148px', transition: 'transform 0.06s ease' }}>
        <circle cx="108" cy="148" r="14" fill="#1a0a00" />
        <circle cx="108" cy="148" r="11" fill={`url(#foxEye-${size})`} />
        <circle cx="108" cy="148" r="5"  fill="#1a0a00" />
        <circle cx="111" cy="144" r="3.5" fill="white" opacity="0.9" />
        <circle cx="105" cy="152" r="1.5" fill="white" opacity="0.5" />
      </g>

      {/* ── Right Eye ─────────────────────────────── */}
      <g style={{ transform: isBlinking ? 'scaleY(0.05)' : 'scaleY(1)', transformOrigin: '172px 148px', transition: 'transform 0.06s 0.02s ease' }}>
        <circle cx="172" cy="148" r="14" fill="#1a0a00" />
        <circle cx="172" cy="148" r="11" fill={`url(#foxEye-${size})`} />
        <circle cx="172" cy="148" r="5"  fill="#1a0a00" />
        <circle cx="175" cy="144" r="3.5" fill="white" opacity="0.9" />
        <circle cx="169" cy="152" r="1.5" fill="white" opacity="0.5" />
      </g>

      {/* ── Nose ──────────────────────────────────── */}
      <ellipse cx="140" cy="162" rx="9" ry="6.5" fill={`url(#foxNose-${size})`} />
      <ellipse cx="138" cy="160" rx="3" ry="2"   fill="white" opacity="0.35" />

      {/* ── Whiskers ──────────────────────────────── */}
      <line x1="105" y1="168" x2="70"  y2="163" stroke="#2c1810" strokeWidth="1.2" opacity="0.6" />
      <line x1="105" y1="172" x2="70"  y2="172" stroke="#2c1810" strokeWidth="1.2" opacity="0.6" />
      <line x1="175" y1="168" x2="210" y2="163" stroke="#2c1810" strokeWidth="1.2" opacity="0.6" />
      <line x1="175" y1="172" x2="210" y2="172" stroke="#2c1810" strokeWidth="1.2" opacity="0.6" />

      {/* ── Mouth ─────────────────────────────────── */}
      <path
        id="mouth-path"
        d={mouthPath}
        stroke="#2c1810"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
        style={{ transition: 'd 0.06s ease-out' }}
      />
      {/* Lower lip (visible on open vowels) */}
      <path
        id="lower-lip"
        d="M 122 176 Q 140 182 158 176"
        stroke="#c45520"
        strokeWidth="1.5"
        fill="none"
        opacity={showLowerLip ? 0.7 : 0}
        style={{ transition: 'opacity 0.06s ease' }}
      />
      {/* Tongue */}
      <ellipse
        id="tongue"
        cx="140" cy="177" rx="10" ry="6"
        fill="#e06040"
        opacity={showTongue ? 0.7 : 0}
        style={{ transition: 'opacity 0.06s ease' }}
      />
    </svg>
  )
}
