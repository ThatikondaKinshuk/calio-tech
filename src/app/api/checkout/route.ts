// src/app/api/checkout/route.ts
import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { createServerSupabaseClient } from '@/lib/supabase'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2024-04-10' })

const PRICE_MAP: Record<string, string> = {
  student: process.env.STRIPE_PRICE_STUDENT!,
  starter: process.env.STRIPE_PRICE_STARTER!,
  plus:    process.env.STRIPE_PRICE_PLUS!,
}

export async function POST(req: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { plan } = await req.json()
    const priceId = PRICE_MAP[plan]
    if (!priceId) return NextResponse.json({ error: 'Invalid plan' }, { status: 400 })

    const { data: profile } = await supabase
      .from('users').select('stripe_customer_id, email').eq('id', user.id).single()

    const userProfile = profile as { stripe_customer_id?: string | null; email?: string | null } | null

    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      customer: userProfile?.stripe_customer_id || undefined,
      customer_email: userProfile?.stripe_customer_id ? undefined : userProfile?.email || user.email,
      line_items: [{ price: priceId, quantity: 1 }],
      metadata: { user_id: user.id, plan },
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?upgraded=true`,
      cancel_url:  `${process.env.NEXT_PUBLIC_APP_URL}/pricing`,
      allow_promotion_codes: true,
    })

    return NextResponse.json({ url: session.url })
  } catch (err) {
    console.error('Checkout error:', err)
    return NextResponse.json({ error: 'Checkout failed' }, { status: 500 })
  }
}
