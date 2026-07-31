import React, { useState } from 'react'

const FEATURES = [
  { icon: '🤖', title: 'AI Agent Management',    desc: 'Deploy agents that work on WhatsApp, USSD & SMS — in Hausa, Yoruba and Igbo' },
  { icon: '📊', title: 'Naira Revenue Tracking', desc: 'Full ₦ NGN dashboard with ML forecasting, anomaly detection and CSV export' },
  { icon: '🧠', title: 'Real Machine Learning',  desc: 'Adam optimizer, k-means clustering, neural scoring — not just rule-based bots' },
  { icon: '📱', title: '3G Optimised',           desc: 'Built for Nigeria\'s network reality — works on MTN, Airtel, Glo and 9Mobile' },
]

const STATS = [
  { value: '₦15K', label: '/month', sub: 'vs $200 global tools' },
  { value: '18',   label: 'languages', sub: 'incl. Hausa, Yoruba, Igbo' },
  { value: '80%',  label: 'cost cut', sub: 'on manual operations' },
]

export default function SplashScreen({ onEnter, onAuth }) {
  const [dismissed, setDismissed] = useState(false)

  if (dismissed) return null

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 200,
      background: '#090e1a',
      display: 'flex', flexDirection: 'column',
      overflowY: 'auto',
    }}>
      {/* Ambient orbs */}
      <div style={{ position: 'fixed', top: '10%', left: '20%', width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(circle, rgba(99,102,241,0.12), transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'fixed', bottom: '5%', right: '15%', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(52,211,153,0.07), transparent 70%)', pointerEvents: 'none' }} />

      <div style={{ maxWidth: 680, width: '100%', margin: '0 auto', padding: '40px 24px 60px' }}>

        {/* Challenge badge */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 32 }}>
          <span style={{ padding: '5px 14px', borderRadius: 999, fontSize: 12, fontWeight: 700, background: 'rgba(52,211,153,0.12)', color: '#34d399', border: '1px solid rgba(52,211,153,0.25)', letterSpacing: '0.06em' }}>
            🏆 Abuja Startup Innovation Challenge 2026 — AI Category
          </span>
        </div>

        {/* Logo + headline */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{ width: 72, height: 72, borderRadius: 22, background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', boxShadow: '0 0 40px rgba(99,102,241,0.4)' }}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L2 7l10 5 10-5-10-5z" fill="white" fillOpacity="0.9"/>
              <path d="M2 17l10 5 10-5" stroke="white" strokeOpacity="0.7" strokeWidth="2" strokeLinecap="round"/>
              <path d="M2 12l10 5 10-5" stroke="white" strokeOpacity="0.5" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </div>
          <h1 style={{ color: '#f1f5f9', fontSize: 36, fontWeight: 900, margin: '0 0 10px', letterSpacing: '-0.03em', lineHeight: 1.1 }}>
            NeuralOps
          </h1>
          <p style={{ color: '#818cf8', fontSize: 17, fontWeight: 600, margin: '0 0 12px' }}>
            AI Automation for Nigerian Businesses
          </p>
          <p style={{ color: '#475569', fontSize: 14, margin: 0, lineHeight: 1.6, maxWidth: 460, marginLeft: 'auto', marginRight: 'auto' }}>
            The first AI agent management platform built in <strong style={{ color: '#94a3b8' }}>Abuja</strong>, priced for Nigeria,
            speaking <strong style={{ color: '#94a3b8' }}>Hausa, Yoruba & Igbo</strong> — powered by real machine learning.
          </p>
        </div>

        {/* Stats row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12, marginBottom: 32 }}>
          {STATS.map(({ value, label, sub }) => (
            <div key={label} style={{ textAlign: 'center', padding: '16px 12px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 14 }}>
              <p style={{ color: '#f1f5f9', fontSize: 26, fontWeight: 900, margin: 0, letterSpacing: '-0.02em' }}>{value}</p>
              <p style={{ color: '#818cf8', fontSize: 12, fontWeight: 700, margin: '2px 0 0' }}>{label}</p>
              <p style={{ color: '#334155', fontSize: 11, margin: '3px 0 0' }}>{sub}</p>
            </div>
          ))}
        </div>

        {/* Feature grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 10, marginBottom: 32 }}>
          {FEATURES.map(({ icon, title, desc }) => (
            <div key={title} style={{ padding: '16px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 14 }}>
              <p style={{ fontSize: 22, margin: '0 0 8px' }}>{icon}</p>
              <p style={{ color: '#e2e8f0', fontSize: 13, fontWeight: 700, margin: '0 0 5px' }}>{title}</p>
              <p style={{ color: '#475569', fontSize: 12, margin: 0, lineHeight: 1.5 }}>{desc}</p>
            </div>
          ))}
        </div>

        {/* Problem statement */}
        <div style={{ padding: '16px 20px', background: 'rgba(248,113,113,0.06)', border: '1px solid rgba(248,113,113,0.2)', borderRadius: 14, marginBottom: 28, textAlign: 'center' }}>
          <p style={{ color: '#fca5a5', fontSize: 13, fontWeight: 600, margin: '0 0 4px' }}>
            ₦2.1 trillion lost annually by Nigerian businesses to manual operations
          </p>
          <p style={{ color: '#475569', fontSize: 12, margin: 0 }}>
            87% of SMEs have no automated support · Existing global tools cost $50–200/mo · None speak Nigerian languages
          </p>
        </div>

        {/* CTA buttons */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button
            onClick={async () => {
              setDismissed(true)
              onEnter()
            }}
            style={{ width: '100%', padding: '15px', borderRadius: 14, border: 'none', background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', color: 'white', fontSize: 16, fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 24px rgba(99,102,241,0.5)', transition: 'all 200ms' }}
            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
          >
            🚀 Enter Live Demo
          </button>
          <button
            onClick={() => setDismissed(true)}
            style={{ width: '100%', padding: '14px', borderRadius: 14, border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.04)', color: '#94a3b8', fontSize: 14, fontWeight: 600, cursor: 'pointer', transition: 'all 200ms' }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = '#e2e8f0' }}
            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.color = '#94a3b8' }}
          >
            Sign In / Create Account
          </button>
        </div>

        {/* Footer */}
        <p style={{ color: '#1e3a5f', fontSize: 11, textAlign: 'center', marginTop: 24 }}>
          Built in Abuja, Nigeria · SDG 8 · SDG 9 · SDG 17 · MIT License
        </p>
      </div>
    </div>
  )
}
