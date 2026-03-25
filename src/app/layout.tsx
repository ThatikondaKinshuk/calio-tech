// src/app/layout.tsx
import type { Metadata } from 'next'
import '@/styles/globals.css'

export const metadata: Metadata = {
  title: "Cali'O — Your AI Companion",
  description: "Meet Cali, your AI companion who speaks 100+ languages the way people actually speak them. Not textbook Tamil. Not formal Hindi. The real, warm, colloquial version.",
  keywords: ['AI companion', 'language learning', 'multilingual AI', 'voice AI', 'Tamil', 'Hindi', 'Arabic'],
  openGraph: {
    title: "Cali'O — Your AI Companion",
    description: 'An AI companion for the 4.2 billion people the AI industry forgot about.',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="antialiased bg-navy min-h-screen">
        {children}
      </body>
    </html>
  )
}
