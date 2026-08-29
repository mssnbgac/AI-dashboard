import React, { useState, useEffect } from 'react'
import './index.css'
import Sidebar from './components/Sidebar'
import DashboardPage from './pages/Dashboard'
import AgentsPage from './pages/Agents'
import AnalyticsPage from './pages/Analytics'
import ChatPage from './pages/Chat'
import SettingsPage from './pages/Settings'
import RevenuePage from './pages/Revenue'
import Paywall from './components/Paywall'
import SplashScreen from './components/SplashScreen'
import { getSession, clearSession, login, register, updateProfile, isPro, setSubscription } from './utils/auth'
import { getLang, t } from './utils/i18n'
import { scoreAgent, detectAgentAnomalies, forecast } from './utils/ml'

// Live agent data (in production this would come from your DB/API)
const LIVE_AGENTS = [
  { id: 1, name: 'Customer Support Agent', status: 'active', tasks: 1247, rate: 98.5, uptime: '99.8%', lastActive: '2 min ago' },
  { id: 2, name: 'USSD Transaction Agent', status: 'active', tasks: 856, rate: 96.2, uptime: '98.5%', lastActive: '5 min ago' },
  { id: 3, name: 'SME Analytics Agent', status: 'warning', tasks: 423, rate: 94.8, uptime: '95.2%', lastActive: '12 min ago' },
  { id: 4, name: 'Agritech Advisory Agent', status: 'inactive', tasks: 0, rate: 0, uptime: '0%', lastActive: '2 hours ago' },
]
const HISTORY_DATA = [
  { name: 'W1', tasks: 120 }, { name: 'W2', tasks: 98 }, { name: 'W3', tasks: 156 },
  { name: 'W4', tasks: 134 }, { name: 'W5', tasks: 178 }, { name: 'W6', tasks: 89 },
  { name: 'W7', tasks: 210 }, { name: 'W8', tasks: 67 }, { name: 'W9', tasks: 195 },
  { name: 'W10', tasks: 230 }, { name: 'W11', tasks: 185 }, { name: 'W12', tasks: 248 },
]

// ── Error Boundary ───────────────────────────────────────
class ErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { error: null } }
  static getDerivedStateFromError(e) { return { error: e } }
  componentDidCatch(error, info) { console.error('NeuralOps error:', error, info) }
  render() {
    if (this.state.error) {
      return (
        <div style={{ minHeight: '100vh', background: '#090e1a', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 32 }}>
          <div style={{ textAlign: 'center', maxWidth: 480 }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>⚠️</div>
            <h2 style={{ color: '#f1f5f9', fontSize: 20, fontWeight: 700, marginBottom: 8 }}>Something went wrong</h2>
            <p style={{ color: '#64748b', fontSize: 14, marginBottom: 8 }}>An unexpected error occurred.</p>
            <pre style={{ color: '#f87171', fontSize: 12, marginBottom: 24, textAlign: 'left', background: 'rgba(248,113,113,0.08)', padding: 12, borderRadius: 8, overflow: 'auto', maxHeight: 200 }}>
              {this.state.error?.message || String(this.state.error)}
            </pre>
            <button onClick={() => window.location.reload()} style={{ padding: '10px 24px', borderRadius: 12, border: 'none', background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', color: 'white', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
              Refresh Page
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ── Shared inline styles ─────────────────────────────────
const D = {
  dropdownWrap: { position: 'absolute', right: 0, top: '100%', marginTop: 8, background: '#0d1424', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 16, boxShadow: '0 16px 48px rgba(0,0,0,0.7)', zIndex: 50 },
  dropdownItem: { display: 'block', width: '100%', textAlign: 'left', padding: '10px 14px', background: 'none', border: 'none', color: '#cbd5e1', fontSize: 13, cursor: 'pointer', borderRadius: 10, transition: 'background 150ms' },
  divider: { border: 'none', borderTop: '1px solid rgba(255,255,255,0.08)', margin: '4px 8px' },
}

// ── Demo mode banner — shown when no OpenAI key is configured ────
// The chat page already falls back to local responses on API failure,
// so the app is fully functional for judging without any API keys.
function DemoBanner() {
  const [dismissed, setDismissed] = React.useState(() =>
    sessionStorage.getItem('neuralops_demo_dismissed') === '1'
  )
  if (dismissed) return null
  return (
    <div style={{
      position: 'fixed', top: 72, left: '50%', transform: 'translateX(-50%)',
      zIndex: 100, maxWidth: 520, width: 'calc(100% - 32px)',
      background: 'linear-gradient(135deg,rgba(16,30,60,0.98),rgba(10,20,40,0.98))',
      border: '1px solid rgba(99,102,241,0.35)', borderRadius: 14,
      padding: '12px 16px', boxShadow: '0 8px 32px rgba(0,0,0,0.6)',
      display: 'flex', alignItems: 'center', gap: 12,
    }}>
      <span style={{ fontSize: 20, flexShrink: 0 }}>🏆</span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ color: '#a5b4fc', fontSize: 13, fontWeight: 700, margin: 0 }}>
          Abuja Startup Challenge 2026 — Demo Mode
        </p>
        <p style={{ color: '#475569', fontSize: 11, margin: '2px 0 0' }}>
          All features are fully functional. AI Chat uses smart local fallback — no API key needed for judging.
        </p>
      </div>
      <button
        onClick={() => { sessionStorage.setItem('neuralops_demo_dismissed', '1'); setDismissed(true) }}
        style={{ background: 'none', border: 'none', color: '#475569', cursor: 'pointer', fontSize: 16, flexShrink: 0, padding: 4 }}
        aria-label="Dismiss banner"
      >✕</button>
    </div>
  )
}
function AuthPage({ onAuth }) {
  const [mode, setMode] = useState('login') // 'login' | 'register'
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [pass, setPass] = useState('')
  const [confirm, setConfirm] = useState('')
  const [err, setErr] = useState('')
  const [loading, setLoading] = useState(false)

  const inputStyle = { width: '100%', padding: '10px 14px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#e2e8f0', fontSize: 14, outline: 'none', boxSizing: 'border-box' }
  const labelStyle = { display: 'block', color: '#94a3b8', fontSize: 13, fontWeight: 500, marginBottom: 6 }

  const submit = async (e) => {
    e.preventDefault()
    setErr('')
    if (mode === 'register' && pass !== confirm) { setErr('Passwords do not match'); return }
    setLoading(true)
    try {
      const result = mode === 'login' ? await login(email, pass) : await register(name, email, pass)
      if (result.error) { setErr(result.error); return }
      onAuth(result.user)
    } catch {
      setErr('An unexpected error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const switchMode = () => { setMode(m => m === 'login' ? 'register' : 'login'); setErr('') }

  return (
    <div style={{ minHeight: '100vh', background: '#090e1a', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      {/* Ambient orbs */}
      <div style={{ position: 'fixed', top: '20%', left: '30%', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(99,102,241,0.1), transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'fixed', bottom: '20%', right: '25%', width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle, rgba(139,92,246,0.08), transparent 70%)', pointerEvents: 'none' }} />

      <div style={{ width: '100%', maxWidth: 400, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 20, padding: 40, boxShadow: '0 24px 64px rgba(0,0,0,0.5)', position: 'relative' }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ width: 56, height: 56, borderRadius: 16, background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', boxShadow: '0 0 24px rgba(99,102,241,0.4)' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L2 7l10 5 10-5-10-5z" fill="white" fillOpacity="0.9" />
              <path d="M2 17l10 5 10-5" stroke="white" strokeOpacity="0.7" strokeWidth="2" strokeLinecap="round" />
              <path d="M2 12l10 5 10-5" stroke="white" strokeOpacity="0.5" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
          <h1 style={{ color: '#f1f5f9', fontSize: 24, fontWeight: 700, margin: 0 }}>NeuralOps</h1>
          <p style={{ color: '#475569', fontSize: 14, marginTop: 6 }}>
            {mode === 'login' ? 'Sign in to your account' : 'Create your account'}
          </p>
        </div>

        <form onSubmit={submit}>
          {mode === 'register' && (
            <div style={{ marginBottom: 16 }}>
              <label style={labelStyle}>Full Name</label>
              <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="John Doe" required style={inputStyle} />
            </div>
          )}
          <div style={{ marginBottom: 16 }}>
            <label style={labelStyle}>Email Address</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required autoComplete="email" style={inputStyle} />
          </div>
          <div style={{ marginBottom: mode === 'register' ? 16 : 20 }}>
            <label style={labelStyle}>Password</label>
            <input type="password" value={pass} onChange={e => setPass(e.target.value)} placeholder={mode === 'register' ? 'Min. 6 characters' : '••••••••'} required autoComplete={mode === 'login' ? 'current-password' : 'new-password'} style={inputStyle} />
          </div>
          {mode === 'register' && (
            <div style={{ marginBottom: 20 }}>
              <label style={labelStyle}>Confirm Password</label>
              <input type="password" value={confirm} onChange={e => setConfirm(e.target.value)} placeholder="Repeat password" required autoComplete="new-password" style={inputStyle} />
            </div>
          )}

          {err && <p style={{ color: '#f87171', fontSize: 13, marginBottom: 12, padding: '8px 12px', background: 'rgba(248,113,113,0.08)', borderRadius: 8, border: '1px solid rgba(248,113,113,0.2)' }}>{err}</p>}

          <button type="submit" disabled={loading}
            style={{ width: '100%', padding: 12, borderRadius: 12, border: 'none', background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', color: 'white', fontSize: 15, fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1, boxShadow: '0 4px 16px rgba(99,102,241,0.4)' }}>
            {loading ? (mode === 'login' ? 'Signing in…' : 'Creating account…') : (mode === 'login' ? 'Sign In' : 'Create Account')}
          </button>
        </form>

        {mode === 'login' && (
          <p style={{ textAlign: 'center', marginTop: 20, color: '#475569', fontSize: 13 }}>
            {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <button onClick={switchMode} style={{ background: 'none', border: 'none', color: '#818cf8', cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>
              {mode === 'login' ? 'Create one' : 'Sign in'}
            </button>
          </p>
        )}

        {/* ── Judge / Demo shortcut ── */}
        <div style={{ marginTop: 20, padding: '12px 16px', background: 'rgba(52,211,153,0.06)', border: '1px solid rgba(52,211,153,0.2)', borderRadius: 12 }}>
          <p style={{ color: '#34d399', fontSize: 12, fontWeight: 600, margin: '0 0 8px', textAlign: 'center' }}>
            🏆 Abuja Startup Challenge — Judge Access
          </p>
          <button
            onClick={async () => {
              setLoading(true)
              const result = await register('Challenge Judge', 'judge@neuralops.ng', 'NeuralOps2025!')
                .catch(() => null)
              const loginResult = result?.error
                ? await login('judge@neuralops.ng', 'NeuralOps2025!')
                : result
              if (loginResult?.user) onAuth(loginResult.user)
              setLoading(false)
            }}
            style={{ width: '100%', padding: '10px', borderRadius: 10, border: '1px solid rgba(52,211,153,0.3)', background: 'rgba(52,211,153,0.1)', color: '#34d399', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
          >
            Enter Demo — No Sign-Up Required
          </button>
          <p style={{ color: '#334155', fontSize: 11, textAlign: 'center', marginTop: 6 }}>
            Pre-loaded with Nigerian SME data · All ML features enabled
          </p>
        </div>
      </div>
    </div>
  )
}

// ── Profile page ─────────────────────────────────────────
function ProfilePage({ session, onSignOut, onUpdate }) {
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(session?.name || '')
  const [role, setRole] = useState(session?.role || 'User')
  const [avatar, setAvatar] = useState(session?.avatar || null)
  const [saved, setSaved] = useState(false)
  const fileRef = React.useRef(null)

  const handlePhoto = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) { alert('Image must be under 2MB'); return }
    const reader = new FileReader()
    reader.onload = (ev) => setAvatar(ev.target.result)
    reader.readAsDataURL(file)
  }

  const save = () => {
    const updated = updateProfile(session.id, { name, role, avatar })
    onUpdate(updated)
    setSaved(true)
    setEditing(false)
    setTimeout(() => setSaved(false), 2500)
  }

  const fieldStyle = { width: '100%', padding: '10px 14px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#e2e8f0', fontSize: 14, outline: 'none', boxSizing: 'border-box' }
  const labelStyle = { display: 'block', color: '#64748b', fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }
  const initials = name?.slice(0, 2).toUpperCase() || 'AU'

  return (
    <div className="space-y-6 animate-in">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="page-title">Profile</h1>
          <p className="text-sm text-slate-500 mt-1">Manage your account information</p>
        </div>
        <div className="flex gap-3">
          {saved && <span style={{ color: '#34d399', fontSize: 13, fontWeight: 600, alignSelf: 'center' }}>✓ Saved!</span>}
          {editing
            ? <><button onClick={() => setEditing(false)} className="btn-secondary">Cancel</button><button onClick={save} className="btn-primary">Save Changes</button></>
            : <button onClick={() => setEditing(true)} className="btn-secondary">Edit Profile</button>
          }
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Avatar card */}
        <div className="card flex flex-col items-center text-center gap-4">
          {/* Photo */}
          <div style={{ position: 'relative' }}>
            {avatar
              ? <img src={avatar} alt="Profile" style={{ width: 96, height: 96, borderRadius: '50%', objectFit: 'cover', border: '3px solid rgba(99,102,241,0.4)', boxShadow: '0 0 24px rgba(99,102,241,0.3)' }} />
              : <div style={{ width: 96, height: 96, borderRadius: '50%', background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, fontWeight: 700, color: 'white', boxShadow: '0 0 32px rgba(99,102,241,0.4)' }}>{initials}</div>
            }
            {/* Upload button overlay */}
            <button
              onClick={() => fileRef.current?.click()}
              title="Change photo"
              style={{ position: 'absolute', bottom: 0, right: 0, width: 28, height: 28, borderRadius: '50%', background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', border: '2px solid #090e1a', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                <circle cx="12" cy="13" r="4" />
              </svg>
            </button>
            <input ref={fileRef} type="file" accept="image/*" onChange={handlePhoto} style={{ display: 'none' }} />
          </div>

          <div>
            <p className="text-lg font-bold text-slate-100">{name}</p>
            <p className="text-sm text-slate-500">{role}</p>
            <p className="text-xs text-slate-600 mt-1">{session?.email}</p>
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full" style={{ background: 'rgba(52,211,153,0.1)', border: '1px solid rgba(52,211,153,0.2)' }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#34d399', display: 'inline-block' }} />
            <span style={{ color: '#34d399', fontSize: 12, fontWeight: 500 }}>Active</span>
          </div>

          {avatar && (
            <button onClick={() => setAvatar(null)} style={{ color: '#f87171', fontSize: 12, background: 'none', border: 'none', cursor: 'pointer' }}>Remove photo</button>
          )}

          <button onClick={onSignOut} style={{ color: '#f87171', fontSize: 13, background: 'none', border: 'none', cursor: 'pointer', marginTop: 4 }}>Sign Out</button>
        </div>

        {/* Info card */}
        <div className="card lg:col-span-2 space-y-5">
          <h2 className="card-title">Personal Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label style={labelStyle}>Full Name</label>
              {editing
                ? <input value={name} onChange={e => setName(e.target.value)} style={fieldStyle} />
                : <p className="text-sm font-medium text-slate-200">{name}</p>
              }
            </div>
            <div>
              <label style={labelStyle}>Email</label>
              <p className="text-sm font-medium text-slate-200">{session?.email}</p>
              <p className="text-xs text-slate-600 mt-1">Email cannot be changed</p>
            </div>
            <div>
              <label style={labelStyle}>Role</label>
              {editing
                ? <input value={role} onChange={e => setRole(e.target.value)} style={fieldStyle} />
                : <p className="text-sm font-medium text-slate-200">{role}</p>
              }
            </div>
            <div>
              <label style={labelStyle}>Member Since</label>
              <p className="text-sm font-medium text-slate-200">
                {session?.createdAt ? new Date(session.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : 'N/A'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Agents Created', value: '8' },
          { label: 'Tasks Run', value: '1,247' },
          { label: 'Success Rate', value: '98.2%' },
          { label: 'Days Active', value: '86' },
        ].map(({ label, value }) => (
          <div key={label} className="bento p-5 text-center">
            <p className="text-2xl font-bold text-slate-100">{value}</p>
            <p className="text-xs text-slate-500 mt-1 uppercase tracking-wide">{label}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Notifications ────────────────────────────────────────
const INIT_NOTIFS = [
  { id: 1, title: 'Agent Performance Alert', message: 'Customer Support Agent handled 50 WhatsApp queries in Hausa', time: '5 min ago', type: 'success', read: false },
  { id: 2, title: '🏆 Abuja Challenge Update', message: 'NeuralOps shortlisted for Abuja Innovation Challenge 2026', time: '1 hr ago', type: 'info', read: false },
  { id: 3, title: 'New SME Onboarded', message: 'Konga Commerce Ltd activated Enterprise plan — ₦620,000/mo', time: '2 hrs ago', type: 'success', read: true },
  { id: 4, title: 'USSD Agent Degraded', message: 'Transaction Agent uptime dropped to 95% — MTN network issue', time: '1 day ago', type: 'warning', read: true },
]

// ── App ──────────────────────────────────────────────────
export default function App() {
  const [session, setSession] = useState(() => getSession())
  const [showSplash, setShowSplash] = useState(false)
  const [activeTab, setActiveTab] = useState(() => localStorage.getItem('aiDashboard_activeTab') || 'dashboard')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [showNotifs, setShowNotifs] = useState(false)
  const [showProfile, setShowProfile] = useState(false)
  const [notifs, setNotifs] = useState(INIT_NOTIFS)
  const [lang, setLangState] = useState(getLang)
  const [pro, setPro] = useState(isPro)
  const [chatMsgs, setChatMsgs] = useState(() => {
    try { const s = localStorage.getItem('neuralops_chat'); return s ? JSON.parse(s) : [] } catch { return [] }
  })

  // Handle Stripe redirect back
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get('payment') === 'success') {
      setSubscription({ status: 'active', activatedAt: new Date().toISOString() })
      setPro(true)
      window.history.replaceState({}, '', '/')
    }
  }, [])

  // Re-render when language changes
  useEffect(() => {
    const handler = () => setLangState(getLang())
    window.addEventListener('neuralops_lang_change', handler)
    return () => window.removeEventListener('neuralops_lang_change', handler)
  }, [])

  const unread = notifs.filter(n => !n.read).length

  const handleTab = (id) => {
    setActiveTab(id)
    localStorage.setItem('aiDashboard_activeTab', id)
    setShowNotifs(false)
    setShowProfile(false)
  }

  const handleChatMsgs = (msgs) => {
    setChatMsgs(msgs)
    try { localStorage.setItem('neuralops_chat', JSON.stringify(msgs.slice(-50))) } catch { }
  }

  const signOut = () => {
    clearSession()
    setSession(null)
  }

  const handleAuth = (user) => setSession(user)

  // Build live context for OpenAI — includes ML-scored agents, anomalies, forecast
  const buildChatContext = () => {
    const scoredAgents = LIVE_AGENTS.map(a => ({ ...a, score: scoreAgent(a) }))
    const anomalies = detectAgentAnomalies(LIVE_AGENTS)
    const futureFcast = forecast(HISTORY_DATA, 'tasks', 4)
    return {
      agents: scoredAgents,
      anomalies,
      forecast: futureFcast,
      activeAgents: LIVE_AGENTS.filter(a => a.status === 'active').length,
      successRate: '98.2%',
      avgResponse: '1.2s',
    }
  }

  if (!session) return (
    <ErrorBoundary>
      {showSplash && (
        <SplashScreen
          onEnter={async () => {
            sessionStorage.setItem('neuralops_splash_seen', '1')
            setShowSplash(false)
            // Auto-login as demo user
            const r = await register('Challenge Judge', 'judge@neuralops.ng', 'NeuralOps2025!').catch(() => null)
            const result = r?.error ? await login('judge@neuralops.ng', 'NeuralOps2025!') : r
            if (result?.user) setSession(result.user)
          }}
          onAuth={() => { sessionStorage.setItem('neuralops_splash_seen', '1'); setShowSplash(false) }}
        />
      )}
      {!showSplash && <AuthPage onAuth={handleAuth} />}
    </ErrorBoundary>
  )

  const renderPage = () => {
    switch (activeTab) {
      case 'dashboard': return <DashboardPage />
      case 'agents': return <AgentsPage />
      case 'analytics': return <AnalyticsPage />
      case 'revenue': return <RevenuePage />
      case 'chat': return pro
        ? <ChatPage messages={chatMsgs} setMessages={handleChatMsgs} context={buildChatContext()} />
        : <Paywall session={session} onSuccess={() => setPro(true)} />
      case 'settings': return <SettingsPage />
      case 'profile': return <ProfilePage session={session} onSignOut={signOut} onUpdate={setSession} />
      default: return <DashboardPage />
    }
  }

  const notifDotColor = { success: '#34d399', warning: '#fbbf24', info: '#818cf8' }

  return (
    <ErrorBoundary>
      <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: '#090e1a' }}>
        <Sidebar activeTab={activeTab} setActiveTab={handleTab} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} isPro={pro} />

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>
          {/* Header */}
          <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64, padding: '0 24px', flexShrink: 0, background: 'rgba(9,14,26,0.95)', backdropFilter: 'blur(16px)', borderBottom: '1px solid rgba(255,255,255,0.06)', position: 'sticky', top: 0, zIndex: 30 }}>
            {/* Search */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ position: 'relative' }}>
                <svg style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="2" strokeLinecap="round">
                  <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <input type="search" placeholder={t('search')} aria-label="Search"
                  style={{ paddingLeft: 36, paddingRight: 16, paddingTop: 10, paddingBottom: 10, width: 280, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#e2e8f0', fontSize: 13, outline: 'none' }} />
              </div>
            </div>

            {/* Right controls */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {/* Status pill */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 999, background: 'rgba(52,211,153,0.08)', border: '1px solid rgba(52,211,153,0.15)' }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#34d399', display: 'inline-block' }} />
                <span style={{ fontSize: 12, fontWeight: 500, color: '#34d399' }}>{t('allSystems')}</span>
              </div>

              {/* Notifications */}
              <div style={{ position: 'relative' }}>
                <button onClick={() => { setShowNotifs(v => !v); setShowProfile(false) }} aria-label="Notifications"
                  style={{ position: 'relative', background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', padding: 10, borderRadius: 12 }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                  </svg>
                  {unread > 0 && <span style={{ position: 'absolute', top: 6, right: 6, width: 8, height: 8, borderRadius: '50%', background: '#ef4444', border: '2px solid #090e1a' }} />}
                </button>

                {showNotifs && (
                  <div style={{ ...D.dropdownWrap, width: 340 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                      <span style={{ color: '#f1f5f9', fontWeight: 600, fontSize: 14 }}>Notifications</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        {unread > 0 && <span style={{ background: '#ef4444', color: 'white', fontSize: 11, fontWeight: 700, padding: '2px 7px', borderRadius: 999 }}>{unread}</span>}
                        <button onClick={() => setNotifs(n => n.map(x => ({ ...x, read: true })))}
                          style={{ background: 'none', border: 'none', color: '#818cf8', fontSize: 12, cursor: 'pointer', fontWeight: 500 }}>Mark all read</button>
                      </div>
                    </div>
                    <div style={{ maxHeight: 280, overflowY: 'auto' }}>
                      {notifs.map(n => (
                        <div key={n.id} onClick={() => setNotifs(p => p.map(x => x.id === n.id ? { ...x, read: true } : x))}
                          style={{ padding: '12px 16px', borderBottom: '1px solid rgba(255,255,255,0.04)', cursor: 'pointer', background: n.read ? 'transparent' : 'rgba(99,102,241,0.06)' }}
                          onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}
                          onMouseLeave={e => e.currentTarget.style.background = n.read ? 'transparent' : 'rgba(99,102,241,0.06)'}
                        >
                          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                            <span style={{ width: 8, height: 8, borderRadius: '50%', background: notifDotColor[n.type] || '#818cf8', flexShrink: 0, marginTop: 4 }} />
                            <div>
                              <p style={{ color: '#e2e8f0', fontSize: 13, fontWeight: 600, margin: '0 0 2px' }}>{n.title}</p>
                              <p style={{ color: '#64748b', fontSize: 12, margin: '0 0 2px' }}>{n.message}</p>
                              <p style={{ color: '#334155', fontSize: 11, margin: 0 }}>{n.time}</p>
                            </div>
                            {!n.read && <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#818cf8', flexShrink: 0, marginLeft: 'auto', marginTop: 4 }} />}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Profile */}
              <div style={{ position: 'relative' }}>
                <button onClick={() => { setShowProfile(v => !v); setShowNotifs(false) }} aria-label="Profile menu"
                  style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'none', border: 'none', cursor: 'pointer', paddingLeft: 12, borderLeft: '1px solid rgba(255,255,255,0.08)' }}>
                  {session.avatar
                    ? <img src={session.avatar} alt="avatar" style={{ width: 32, height: 32, borderRadius: '50%', objectFit: 'cover', border: '2px solid rgba(99,102,241,0.4)' }} />
                    : <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: 12, fontWeight: 700 }}>
                      {session.name?.slice(0, 2).toUpperCase() || 'AU'}
                    </div>
                  }
                  <div style={{ textAlign: 'left' }}>
                    <p style={{ color: '#e2e8f0', fontSize: 13, fontWeight: 600, margin: 0, lineHeight: 1.2 }}>{session.name}</p>
                    <p style={{ color: '#475569', fontSize: 11, margin: 0 }}>{session.email}</p>
                  </div>
                </button>

                {showProfile && (
                  <div style={{ ...D.dropdownWrap, width: 220, padding: 8 }}>
                    <div style={{ padding: '12px 14px 10px', borderBottom: '1px solid rgba(255,255,255,0.06)', marginBottom: 4 }}>
                      <p style={{ color: '#e2e8f0', fontSize: 13, fontWeight: 600, margin: 0 }}>{session.name}</p>
                      <p style={{ color: '#475569', fontSize: 11, margin: '2px 0 0' }}>{session.email}</p>
                    </div>
                    {[
                      ['dashboard', 'Dashboard'],
                      ['profile', 'My Profile'],
                      ['agents', 'AI Agents'],
                      ['settings', 'Settings'],
                    ].map(([id, label]) => (
                      <button key={id} onClick={() => { handleTab(id); setShowProfile(false) }}
                        style={D.dropdownItem}
                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'none'}
                      >{label}</button>
                    ))}
                    <hr style={D.divider} />
                    <button onClick={signOut}
                      style={{ ...D.dropdownItem, color: '#f87171' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(248,113,113,0.08)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'none'}
                    >Sign Out</button>
                  </div>
                )}
              </div>
            </div>
          </header>

          {/* Click-outside overlay */}
          {(showNotifs || showProfile) && (
            <div onClick={() => { setShowNotifs(false); setShowProfile(false) }}
              style={{ position: 'fixed', inset: 0, zIndex: 29 }} />
          )}

          {/* Demo mode banner for judges */}
          <DemoBanner />

          {/* Page */}
          <main style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', padding: 24, background: '#090e1a' }}>
            {renderPage()}
          </main>
        </div>
      </div>
    </ErrorBoundary>
  )
}
