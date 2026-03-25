// supabase/functions/stripe-webhook/index.ts
// Deploy: supabase functions deploy stripe-webhook
// Configure in Stripe Dashboard → Webhooks → Add endpoint
// Events to listen for: checkout.session.completed, customer.subscription.deleted

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import Stripe from 'https://esm.sh/stripe@15.7.0'

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY')!, { apiVersion: '2024-04-10' })

serve(async (req) => {
  const body = await req.text()
  const sig  = req.headers.get('stripe-signature')!
  const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET')!

  let event: Stripe.Event
  try {
    event = await stripe.webhooks.constructEventAsync(body, sig, webhookSecret)
  } catch (err) {
    return new Response(`Webhook signature failed: ${err}`, { status: 400 })
  }

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  )

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session
    const { user_id, plan } = session.metadata || {}
    if (!user_id || !plan) return new Response('Missing metadata', { status: 400 })

    // Set plan expiry 30 days from now (monthly subscription)
    const planExpiry = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()

    await supabase
      .from('users')
      .update({
        plan,
        plan_expires_at: planExpiry,
        stripe_customer_id: session.customer as string,
      })
      .eq('id', user_id)

    console.log(`✅ Plan ${plan} activated for user ${user_id}`)
  }

  if (event.type === 'customer.subscription.deleted') {
    const subscription = event.data.object as Stripe.Subscription
    const customerId = subscription.customer as string

    await supabase
      .from('users')
      .update({ plan: 'trial', plan_expires_at: null })
      .eq('stripe_customer_id', customerId)

    console.log(`⚠️ Subscription cancelled for Stripe customer ${customerId}`)
  }

  return new Response('ok', { status: 200 })
})
