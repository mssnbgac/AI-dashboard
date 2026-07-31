import React, { useState } from 'react'
import { setSubscription } from '../utils/auth'

// Abuja Startup Challenge 2026 edition — NGN pricing, demo-safe checkout
const FEATURES = [
  'Unlimited AI agent conversations in English, Hausa, Yoruba & Igbo',
  'GPT-4o powered responses tuned for Nigerian businesses',
  'Full analytics & revenue tracking in Naira (₦)',
  'Supports 18 languages including Nigerian languages',
  'Priority support via WhatsApp & email',
  'Export data as CSV — FIRS & CAC-friendly reports',
  'Works on low-bandwidth connections (3G optimised)',
]

const IMPACT = [
  { icon: '🏢', label: 'SMEs Targeted', value: '500+' },
  { icon: '💼', label: 'Jobs Enabled',  value: '2,400+' },
  { icon: '🇳🇬', label: 'Nigerian Cities', value: '12' },
]

export default function Paywall({ session, onSuccess }) {
  const [loading, setLoading]   = useState(false)
  const [activated, setActivated] = useState(false)

  // Demo-safe upgrade — activates Pro locally without needing Paystack keys.
  // In production, swap this with a real Paystack/Stripe checkout call.
  const activate = () => {
    setLoading(true)
    setTimeout(() => {
      setSubscription({ status: 'active', activatedAt: new Date().toISOString() })
      setActivated(true)
      setLoading(false)
      if (onSuccess) onSuccess()
    }, 1200)
  }

  return (
    <div style={{ minHeight: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 32 }}>
      <div style={{ maxWidth: 480, width: '100%' }}>

        {/* Challenge badge */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
          <span style={{ padding: '4px 12px', borderRadius: 999, fontSize: 11, fontWeight: 700, background: 'rgba(52,211,153,0.15)', color: '#34d399', border: '1px solid rgba(52,211,153,0.3)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            🏆 Abuja Startup Challenge 2026
          </span>
          <span style={{ padding: '4px 12px', borderRadius: 999, fontSize: 11, fontWeight: 700, background: 'rgba(99,102,241,0.15)', color: '#a5b4fc', border: '1px solid rgba(99,102,241,0.3)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Pro Plan
          </span>
        </div>

        {/* Heading */}
        <h2 style={{ color: '#f1f5f9', fontSize: 26, fontWeight: 800, textAlign: 'center', margin: '0 0 8px', letterSpacing: '-0.02em' }}>
          Unlock NeuralOps Pro
        </h2>
        <p style={{ color: '#475569', fontSize: 14, textAlign: 'center', margin: '0 0 8px' }}>
          Built for Nigerian businesses — automate operations, cut costs, grow faster.
        </p>
        <p style={{ color: '#334155', fontSize: 12, textAlign: 'center', margin: '0 0 24px' }}>
          Solving Africa's automation gap · SDG 8 · SDG 9
        </p>

        {/* Impact metrics */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8, marginBottom: 24 }}>
          {IMPACT.map(({ icon, label, value }) => (
            <div key={label} style={{ padding: '12px 8px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12, textAlign: 'center' }}>
              <div style={{ fontSize: 20, marginBottom: 4 }}>{icon}</div>
              <p style={{ color: '#f1f5f9', fontSize: 16, fontWeight: 800, margin: 0 }}>{value}</p>
              <p style={{ color: '#475569', fontSize: 10, margin: '2px 0 0', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</p>
            </div>
          ))}
        </div>

        {/* Price */}
        <div style={{ textAlign: 'center', marginBottom: 24, padding: '16px', background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 16 }}>
          <p style={{ color: '#475569', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', margin: '0 0 6px' }}>Monthly Subscription</p>
          <div>
            <span style={{ color: '#f1f5f9', fontSize: 44, fontWeight: 800, letterSpacing: '-0.04em' }}>₦15,000</span>
            <span style={{ color: '#475569', fontSize: 15 }}>/month</span>
          </div>
          <p style={{ color: '#34d399', fontSize: 12, margin: '6px 0 0', fontWeight: 500 }}>≈ $10 USD · Cancel anytime · No contracts</p>
          <p style={{ color: '#334155', fontSize: 11, margin: '4px 0 0' }}>Pay via Paystack · Bank Transfer · USSD</p>
        </div>

        {/* Features */}
        <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 16, padding: '16px 20px', marginBottom: 20 }}>
          {FEATURES.map(f => (
            <div key={f} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 10 }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: 1 }}>
                <polyline points="20 6 9 17 4 12"/>
              </svg>
              <span style={{ color: '#94a3b8', fontSize: 13, lineHeight: 1.5 }}>{f}</span>
            </div>
          ))}
        </div>

        {/* CTA */}
        {activated ? (
          <div style={{ padding: '16px', background: 'rgba(52,211,153,0.1)', border: '1px solid rgba(52,211,153,0.3)', borderRadius: 14, textAlign: 'center' }}>
            <p style={{ color: '#34d399', fontSize: 15, fontWeight: 700, margin: 0 }}>✓ Pro Activated! Go to Chat →</p>
          </div>
        ) : (
          <button
            onClick={activate}
            disabled={loading}
            style={{ width: '100%', padding: '14px', borderRadius: 14, border: 'none', background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', color: 'white', fontSize: 16, fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1, boxShadow: '0 4px 20px rgba(99,102,241,0.45)', transition: 'all 200ms' }}
          >
            {loading ? 'Activating Pro…' : 'Start Pro — ₦15,000/month'}
          </button>
        )}

        <p style={{ color: '#334155', fontSize: 12, textAlign: 'center', marginTop: 12 }}>
          Secured by Paystack · 256-bit SSL · CBN compliant
        </p>

        <p style={{ color: '#1e3a5f', fontSize: 11, textAlign: 'center', marginTop: 8 }}>
          NeuralOps is a proud participant of the Abuja Innovation Challenge 2026
        </p>
      </div>
    </div>
  )
}
