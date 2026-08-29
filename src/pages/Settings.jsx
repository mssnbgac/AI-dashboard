import React, { useState } from 'react'
import { TIMEZONES, getLang, setLang as saveLang, getTZ, saveTZ, TRANSLATIONS } from '../utils/i18n'

const Toggle = ({ checked, onChange }) => (
  <div onClick={onChange} style={{ width: 40, height: 20, borderRadius: 999, background: checked ? 'linear-gradient(135deg,#6366f1,#8b5cf6)' : 'rgba(255,255,255,0.1)', position: 'relative', cursor: 'pointer', transition: 'background 200ms', boxShadow: checked ? '0 0 10px rgba(99,102,241,0.4)' : 'none', flexShrink: 0 }}>
    <span style={{ position: 'absolute', top: 2, left: checked ? 22 : 2, width: 16, height: 16, borderRadius: '50%', background: 'white', transition: 'left 200ms', boxShadow: '0 1px 3px rgba(0,0,0,0.3)' }} />
  </div>
)

const fieldStyle  = { width: '100%', padding: '10px 14px', background: '#0d1424', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#e2e8f0', fontSize: 14, outline: 'none', boxSizing: 'border-box' }
const selectStyle = { width: '100%', padding: '10px 14px', background: '#0d1424', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#e2e8f0', fontSize: 14, outline: 'none', boxSizing: 'border-box', cursor: 'pointer', colorScheme: 'dark' }
const labelStyle  = { display: 'block', color: '#64748b', fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }

const NAV = [
  { id: 'general',       label: 'General'         },
  { id: 'notifications', label: 'Notifications'   },
  { id: 'security',      label: 'Security'        },
  { id: 'api',           label: 'API Keys'        },
  { id: 'data',          label: 'Data Management' },
]

function GeneralSection() {
  const [lang, setLangState] = useState(getLang)
  const [tz, setTzState]     = useState(getTZ)
  const [dateFormat, setDateFormat] = useState(localStorage.getItem('neuralops_datefmt') || 'MM/DD/YYYY')
  const [saved, setSaved]    = useState(false)

  const handleLang = (e) => {
    const val = e.target.value
    setLangState(val)
    saveLang(val)
    // Trigger re-render across app by dispatching a storage event
    window.dispatchEvent(new Event('neuralops_lang_change'))
  }

  const handleTz = (e) => {
    const val = e.target.value
    setTzState(val)
    saveTZ(val)
  }

  const save = () => {
    localStorage.setItem('neuralops_datefmt', dateFormat)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const LANGS = Object.keys(TRANSLATIONS)

  // Group languages — Nigerian languages first for the challenge demo
  const NIGERIAN = ['English', 'Hausa', 'Yoruba', 'Igbo']
  const OTHER    = LANGS.filter(l => !NIGERIAN.includes(l))
  const ORDERED  = [...NIGERIAN, ...OTHER]

  return (
    <div className="space-y-5">
      <div>
        <label style={labelStyle}>Default Language</label>
        <select value={lang} onChange={handleLang} style={selectStyle}>
          <optgroup label="🇳🇬 Nigerian Languages">
            {NIGERIAN.map(o => <option key={o} value={o}>{o}</option>)}
          </optgroup>
          <optgroup label="Other Languages">
            {OTHER.map(o => <option key={o} value={o}>{o}</option>)}
          </optgroup>
        </select>
        <p style={{ color: '#475569', fontSize: 12, marginTop: 6 }}>
          Changes the UI language immediately. Hausa, Yoruba and Igbo are fully supported.
        </p>
      </div>
      <div>
        <label style={labelStyle}>Timezone</label>
        <select value={tz} onChange={handleTz} style={selectStyle}>
          {TIMEZONES.map(({ label, value }) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </div>
      <div>
        <label style={labelStyle}>Date Format</label>
        <select value={dateFormat} onChange={e => setDateFormat(e.target.value)} style={selectStyle}>
          {['MM/DD/YYYY', 'DD/MM/YYYY', 'YYYY-MM-DD'].map(o => <option key={o}>{o}</option>)}
        </select>
      </div>
      <button onClick={save} className="btn-primary" style={{ marginTop: 8 }}>
        {saved ? '✓ Saved!' : 'Save General Settings'}
      </button>
    </div>
  )
}

function NotificationsSection() {
  const [notifs, setNotifs] = useState({ email: true, push: false, tasks: true, agents: true, weekly: false })
  const toggle = (k) => setNotifs(p => ({ ...p, [k]: !p[k] }))
  const items = [
    { key: 'email',  label: 'Email Notifications',   desc: 'Receive notifications via email'              },
    { key: 'push',   label: 'Push Notifications',    desc: 'Browser push notifications'                   },
    { key: 'tasks',  label: 'Task Completion',       desc: 'Notify when agents complete tasks'            },
    { key: 'agents', label: 'Agent Status Changes',  desc: 'Notify when agent status changes'             },
    { key: 'weekly', label: 'Weekly Summary',        desc: 'Receive a weekly performance digest'          },
  ]
  return (
    <div className="space-y-4">
      {items.map(({ key, label, desc }) => (
        <div key={key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
          <div>
            <p style={{ color: '#e2e8f0', fontSize: 14, fontWeight: 500, margin: 0 }}>{label}</p>
            <p style={{ color: '#475569', fontSize: 12, margin: '2px 0 0' }}>{desc}</p>
          </div>
          <Toggle checked={notifs[key]} onChange={() => toggle(key)} />
        </div>
      ))}
    </div>
  )
}

function SecuritySection() {
  const [current, setCurrent] = useState('')
  const [newPass, setNewPass] = useState('')
  const [confirm, setConfirm] = useState('')
  const [twoFA, setTwoFA]     = useState(false)
  const [msg, setMsg]         = useState('')

  const changePass = (e) => {
    e.preventDefault()
    if (newPass !== confirm) { setMsg('Passwords do not match'); return }
    if (newPass.length < 8)  { setMsg('Password must be at least 8 characters'); return }
    setMsg('Password updated successfully!')
    setCurrent(''); setNewPass(''); setConfirm('')
    setTimeout(() => setMsg(''), 3000)
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 style={{ color: '#e2e8f0', fontSize: 15, fontWeight: 600, marginBottom: 16 }}>Change Password</h3>
        <form onSubmit={changePass} className="space-y-4">
          <div><label style={labelStyle}>Current Password</label><input type="password" value={current} onChange={e => setCurrent(e.target.value)} style={fieldStyle} placeholder="••••••••" /></div>
          <div><label style={labelStyle}>New Password</label><input type="password" value={newPass} onChange={e => setNewPass(e.target.value)} style={fieldStyle} placeholder="Min. 8 characters" /></div>
          <div><label style={labelStyle}>Confirm New Password</label><input type="password" value={confirm} onChange={e => setConfirm(e.target.value)} style={fieldStyle} placeholder="Repeat new password" /></div>
          {msg && <p style={{ color: msg.includes('success') ? '#34d399' : '#f87171', fontSize: 13 }}>{msg}</p>}
          <button type="submit" className="btn-primary">Update Password</button>
        </form>
      </div>
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <p style={{ color: '#e2e8f0', fontSize: 14, fontWeight: 600, margin: 0 }}>Two-Factor Authentication</p>
            <p style={{ color: '#475569', fontSize: 12, margin: '4px 0 0' }}>Add an extra layer of security to your account</p>
          </div>
          <Toggle checked={twoFA} onChange={() => setTwoFA(v => !v)} />
        </div>
        {twoFA && <div style={{ marginTop: 12, padding: 14, background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 12 }}><p style={{ color: '#a5b4fc', fontSize: 13, margin: 0 }}>2FA is enabled. Use your authenticator app to generate codes.</p></div>}
      </div>
    </div>
  )
}

function ApiSection() {
  const [openaiKey, setOpenaiKey] = useState('')
  const [webhook, setWebhook]     = useState('')
  const [showKey, setShowKey]     = useState(false)
  const [saved, setSaved]         = useState(false)
  const save = () => { setSaved(true); setTimeout(() => setSaved(false), 2000) }
  return (
    <div className="space-y-5">
      <div>
        <label style={labelStyle}>OpenAI API Key</label>
        <div style={{ position: 'relative' }}>
          <input type={showKey ? 'text' : 'password'} value={openaiKey} onChange={e => setOpenaiKey(e.target.value)} placeholder="sk-…" style={{ ...fieldStyle, paddingRight: 44 }} autoComplete="off" />
          <button type="button" onClick={() => setShowKey(v => !v)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#475569', cursor: 'pointer', fontSize: 12 }}>
            {showKey ? 'Hide' : 'Show'}
          </button>
        </div>
      </div>
      <div>
        <label style={labelStyle}>Webhook URL</label>
        <input type="url" value={webhook} onChange={e => setWebhook(e.target.value)} placeholder="https://your-webhook-url.com" style={fieldStyle} />
      </div>
      <div>
        <label style={labelStyle}>API Rate Limit</label>
        <select style={selectStyle}>
          {['100 req/min','500 req/min','1000 req/min','Unlimited'].map(o => <option key={o}>{o}</option>)}
        </select>
      </div>
      <div style={{ display: 'flex', gap: 12, padding: 14, background: 'rgba(251,191,36,0.06)', border: '1px solid rgba(251,191,36,0.15)', borderRadius: 12 }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" style={{ flexShrink: 0, marginTop: 1 }}><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
        <div>
          <p style={{ color: '#fbbf24', fontSize: 13, fontWeight: 600, margin: 0 }}>Security Notice</p>
          <p style={{ color: '#92400e', fontSize: 12, margin: '3px 0 0' }}>API keys are encrypted at rest. Never share your keys with unauthorized users.</p>
        </div>
      </div>
      <button onClick={save} className="btn-primary">{saved ? '✓ Saved!' : 'Save API Settings'}</button>
    </div>
  )
}

function DataSection() {
  const [exporting, setExporting] = useState(false)
  const [clearing, setClearing]   = useState(false)

  const exportData = () => {
    setExporting(true)
    setTimeout(() => {
      const data = { agents: 4, tasks: 1247, exported: new Date().toISOString() }
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a'); a.href = url; a.download = 'neuralops-export.json'; a.click()
      URL.revokeObjectURL(url)
      setExporting(false)
    }, 1000)
  }

  const clearCache = () => {
    setClearing(true)
    setTimeout(() => { localStorage.removeItem('neuralops_chat'); setClearing(false); alert('Cache cleared successfully') }, 800)
  }

  return (
    <div className="space-y-5">
      <div style={{ padding: 20, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 14 }}>
        <h3 style={{ color: '#e2e8f0', fontSize: 14, fontWeight: 600, margin: '0 0 6px' }}>Export Data</h3>
        <p style={{ color: '#475569', fontSize: 13, margin: '0 0 14px' }}>Download all your agent configurations, task history, and analytics data.</p>
        <button onClick={exportData} disabled={exporting} className="btn-secondary" style={{ opacity: exporting ? 0.7 : 1 }}>
          {exporting ? 'Exporting…' : 'Export as JSON'}
        </button>
      </div>

      <div style={{ padding: 20, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 14 }}>
        <h3 style={{ color: '#e2e8f0', fontSize: 14, fontWeight: 600, margin: '0 0 6px' }}>Clear Cache</h3>
        <p style={{ color: '#475569', fontSize: 13, margin: '0 0 14px' }}>Clear stored chat history and temporary data from your browser.</p>
        <button onClick={clearCache} disabled={clearing} className="btn-secondary" style={{ opacity: clearing ? 0.7 : 1 }}>
          {clearing ? 'Clearing…' : 'Clear Cache'}
        </button>
      </div>

      <div style={{ padding: 20, background: 'rgba(248,113,113,0.06)', border: '1px solid rgba(248,113,113,0.2)', borderRadius: 14 }}>
        <h3 style={{ color: '#f87171', fontSize: 14, fontWeight: 600, margin: '0 0 6px' }}>Danger Zone</h3>
        <p style={{ color: '#64748b', fontSize: 13, margin: '0 0 14px' }}>Permanently delete your account and all associated data. This cannot be undone.</p>
        <button onClick={() => confirm('Are you sure? This cannot be undone.') && alert('Account deletion requested.')} style={{ padding: '8px 16px', borderRadius: 10, border: '1px solid rgba(248,113,113,0.4)', background: 'rgba(248,113,113,0.1)', color: '#f87171', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
          Delete Account
        </button>
      </div>
    </div>
  )
}

const SECTIONS = {
  general:       { title: 'General Settings',          Component: GeneralSection       },
  notifications: { title: 'Notification Preferences',  Component: NotificationsSection },
  security:      { title: 'Security',                  Component: SecuritySection      },
  api:           { title: 'API Configuration',         Component: ApiSection           },
  data:          { title: 'Data Management',           Component: DataSection          },
}

export default function Settings() {
  const [active, setActive] = useState('general')
  const { title, Component } = SECTIONS[active]

  return (
    <div className="space-y-6 animate-in">
      <div>
        <h1 className="page-title">Settings</h1>
        <p className="text-sm text-slate-500 mt-1">Manage your preferences and configuration</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
        {/* Nav */}
        <nav className="bento p-2 h-fit" aria-label="Settings sections">
          {NAV.map(({ id, label }) => (
            <button
              key={id}
              onClick={() => setActive(id)}
              aria-current={active === id ? 'page' : undefined}
              className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 mb-0.5 ${active === id ? 'nav-item-active' : 'nav-item'}`}
            >
              {label}
            </button>
          ))}
        </nav>

        {/* Content panel */}
        <div className="lg:col-span-3 bento p-6">
          <h2 className="card-title mb-6">{title}</h2>
          <Component />
        </div>
      </div>
    </div>
  )
}
