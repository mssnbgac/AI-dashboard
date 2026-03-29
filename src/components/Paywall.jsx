import React, { useState } from 'react'

const FEATURES = [
  'Unlimited AI agent conversations',
  'GPT-4o powered responses',
  'Full analytics & revenue tracking',
  'Multi-language support (15 languages)',
  'Priority support',
  'Export data as CSV',
]

export default function Paywall({ session, onSuccess }) {
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')

  const checkout = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/create-checkout', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ email: session?.email, userId: session?.id }),
      })
      const data = await res.json()
      if (data.error) { setError(data.error); return }
      window.location.href = data.url
    } catch {
      setError('Failed to start checkout. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 32 }}>
      <div style={{ maxWidth: 440, width: '100%' }}>
        {/* Badge */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 24 }}>
          <span style={{ padding: '4px 14px', borderRadius: 999, fontSize: 12, fontWeight: 700, background: 'rgba(99,102,241,0.15)', color: '#a5b4fc', border: '1px solid rgba(99,102,241,0.3)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            Pro Plan
          </span>
        </div>

        {/* Heading */}
        <h2 style={{ color: '#f1f5f9', fontSize: 28, fontWeight: 800, textAlign: 'center', margin: '0 0 8px', letterSpacing: '-0.02em' }}>
          Unlock NeuralOps Pro
        </h2>
        <p style={{ color: '#475569', fontSize: 15, textAlign: 'center', margin: '0 0 32px' }}>
          Connect real AI agents, track revenue, and scale your automation.
        </p>

        {/* Price */}
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <span style={{ color: '#f1f5f9', fontSize: 48, fontWeight: 800, letterSpacing: '-0.04em' }}>$29</span>
          <span style={{ color: '#475569', fontSize: 16 }}>/month</span>
          <p style={{ color: '#334155', fontSize: 12, marginTop: 4 }}>Cancel anytime · No contracts</p>
        </div>

        {/* Features */}
        <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 16, padding: '20px 24px', marginBottom: 24 }}>
          {FEATURES.map(f => (
            <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                <polyline points="20 6 9 17 4 12"/>
              </svg>
              <span style={{ color: '#94a3b8', fontSize: 14 }}>{f}</span>
            </div>
          ))}
        </div>

        {/* CTA */}
        {error && <p style={{ color: '#f87171', fontSize: 13, textAlign: 'center', marginBottom: 12 }}>{error}</p>}
        <button
          onClick={checkout}
          disabled={loading}
          style={{ width: '100%', padding: '14px', borderRadius: 14, border: 'none', background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', color: 'white', fontSize: 16, fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1, boxShadow: '0 4px 20px rgba(99,102,241,0.45)', transition: 'all 200ms' }}
        >
          {loading ? 'Redirecting to checkout…' : 'Start Pro — $29/month'}
        </button>

        <p style={{ color: '#334155', fontSize: 12, textAlign: 'center', marginTop: 14 }}>
          Secured by Stripe · 256-bit SSL encryption
        </p>
      </div>
    </div>
  )
}
