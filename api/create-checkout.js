// Creates a Stripe Checkout session for the $29/month plan
export const config = { runtime: 'edge' }

export default async function handler(req) {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405 })
  }

  const stripeKey = process.env.STRIPE_SECRET_KEY
  if (!stripeKey) {
    return new Response(JSON.stringify({ error: 'Stripe not configured.' }), { status: 500 })
  }

  let body
  try { body = await req.json() } catch {
    return new Response(JSON.stringify({ error: 'Invalid request body.' }), { status: 400 })
  }

  const { email, userId } = body
  if (!email) return new Response(JSON.stringify({ error: 'Email required.' }), { status: 400 })

  const origin = req.headers.get('origin') || 'https://neuralops.app'

  // Build Stripe checkout session via REST API (no SDK needed in edge runtime)
  const params = new URLSearchParams({
    'mode':                                 'subscription',
    'customer_email':                       email,
    'line_items[0][price]':                 process.env.STRIPE_PRICE_ID || '',
    'line_items[0][quantity]':              '1',
    'success_url':                          `${origin}/?payment=success&session_id={CHECKOUT_SESSION_ID}`,
    'cancel_url':                           `${origin}/?payment=cancelled`,
    'metadata[userId]':                     userId || '',
    'subscription_data[metadata][userId]':  userId || '',
    'allow_promotion_codes':                'true',
  })

  try {
    const res = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method:  'POST',
      headers: {
        'Authorization': `Bearer ${stripeKey}`,
        'Content-Type':  'application/x-www-form-urlencoded',
      },
      body: params.toString(),
    })

    const data = await res.json()
    if (!res.ok) {
      return new Response(JSON.stringify({ error: data?.error?.message || 'Stripe error' }), { status: res.status })
    }

    return new Response(JSON.stringify({ url: data.url }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (e) {
    return new Response(JSON.stringify({ error: 'Failed to create checkout session.' }), { status: 502 })
  }
}
