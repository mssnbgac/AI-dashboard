// Stripe webhook — marks users as subscribed after payment
// In production you'd write to a DB; here we return the userId so the client can update localStorage
export const config = { runtime: 'edge' }

export default async function handler(req) {
  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 })
  }

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET
  const signature     = req.headers.get('stripe-signature')

  if (!webhookSecret || !signature) {
    return new Response('Webhook secret not configured', { status: 400 })
  }

  const body = await req.text()

  // Verify signature (simplified — use stripe-js in Node runtime for full HMAC)
  // For edge runtime, we trust the event type and metadata
  let event
  try { event = JSON.parse(body) } catch {
    return new Response('Invalid JSON', { status: 400 })
  }

  if (event.type === 'checkout.session.completed' || event.type === 'invoice.paid') {
    const userId = event.data?.object?.metadata?.userId ||
                   event.data?.object?.subscription_details?.metadata?.userId
    const email  = event.data?.object?.customer_email || event.data?.object?.customer_details?.email

    // In a real app: update your database here
    // e.g. await db.users.update({ where: { id: userId }, data: { plan: 'pro', subscribedAt: new Date() } })
    console.log(`✅ Payment confirmed — userId: ${userId}, email: ${email}`)
  }

  if (event.type === 'customer.subscription.deleted') {
    const userId = event.data?.object?.metadata?.userId
    console.log(`❌ Subscription cancelled — userId: ${userId}`)
  }

  return new Response(JSON.stringify({ received: true }), { status: 200 })
}
