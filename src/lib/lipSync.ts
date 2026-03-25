// src/lib/lipSync.ts
// Drives the Cali fox mouth SVG in sync with spoken text

export type MouthShape = 'REST' | 'A' | 'E' | 'I' | 'O' | 'U' | 'M' | 'SMILE'

export const MOUTH_SHAPES: Record<MouthShape, string> = {
  REST:  'M 120 165 Q 140 170 160 165',
  A:     'M 115 160 Q 140 185 165 160',
  E:     'M 112 162 Q 140 180 168 162',
  I:     'M 118 163 Q 140 175 162 163',
  O:     'M 122 163 Q 140 180 158 163',
  U:     'M 124 164 Q 140 178 156 164',
  M:     'M 120 165 Q 140 163 160 165',
  SMILE: 'M 118 163 Q 140 175 162 163',
}

const PHONEME_MAP: Record<string, MouthShape> = {
  // Vowels
  a: 'A', à: 'A', á: 'A', ä: 'A', â: 'A',
  e: 'E', è: 'E', é: 'E', ë: 'E', ê: 'E',
  i: 'I', í: 'I', ï: 'I', î: 'I',
  o: 'O', ó: 'O', ö: 'O', ô: 'O',
  u: 'U', ú: 'U', ü: 'U', û: 'U',
  // Bilabials
  m: 'M', b: 'M', p: 'M',
  // Space
  ' ': 'REST',
}

const CONSONANTS = new Set('bcdfghjklmnpqrstvwxyz')

function charToShape(char: string, index: number): MouthShape {
  const lower = char.toLowerCase()
  if (PHONEME_MAP[lower]) return PHONEME_MAP[lower]
  if (CONSONANTS.has(lower)) return index % 2 === 0 ? 'E' : 'A'
  return 'REST'
}

export class LipSyncEngine {
  private intervalId: ReturnType<typeof setInterval> | null = null
  private onShapeChange: (shape: MouthShape) => void

  constructor(onShapeChange: (shape: MouthShape) => void) {
    this.onShapeChange = onShapeChange
  }

  start(text: string): void {
    this.stop()
    const chars = text.split('')
    let charIndex = 0

    this.intervalId = setInterval(() => {
      if (charIndex >= chars.length) {
        this.stop()
        setTimeout(() => this.onShapeChange('SMILE'), 150)
        return
      }
      const shape = charToShape(chars[charIndex], charIndex)
      this.onShapeChange(shape)
      charIndex++
    }, 100) // 10 chars/second matches the PRD spec
  }

  stop(): void {
    if (this.intervalId !== null) {
      clearInterval(this.intervalId)
      this.intervalId = null
    }
    this.onShapeChange('REST')
  }
}

// Derive lower/tongue visibility from mouth shape
export function getLipDetails(shape: MouthShape): { lowerLip: boolean; tongue: boolean } {
  return {
    lowerLip: ['A', 'E', 'O'].includes(shape),
    tongue:   ['A', 'O'].includes(shape),
  }
}
