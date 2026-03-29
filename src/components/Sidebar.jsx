import React, { useState, useEffect } from 'react'
import { getLang, t } from '../utils/i18n'

const BASE_NAV = [
  { id: 'dashboard', labelKey: 'dashboard' },
  { id: 'agents',    labelKey: 'agents'    },
  { id: 'analytics', labelKey: 'analytics' },
  { id: 'revenue',   labelKey: 'revenue'   },
  { id: 'chat',      labelKey: 'chat'      },
  { id: 'settings',  labelKey: 'settings'  },
]

export default function Sidebar({ activeTab, setActiveTab, mobileOpen, setMobileOpen, isPro }) {
  const [collapsed, setCollapsed] = useState(false)
  const [, forceUpdate] = useState(0)
  const w = collapsed ? 72 : 256

  // Re-render when language changes
  useEffect(() => {
    const handler = () => forceUpdate(n => n + 1)
    window.addEventListener('neuralops_lang_change', handler)
    return () => window.removeEventListener('neuralops_lang_change', handler)
  }, [])

  const NAV = BASE_NAV.map(item => ({ ...item, label: t(item.labelKey) }))

  return (
    <>
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          style={{ position: 'fixed', inset: 0, zIndex: 40, background: 'rgba(0,0,0,0.7)' }}
        />
      )}

      <aside
        aria-label="Main navigation"
        style={{
          width: w, minWidth: w, height: '100vh', flexShrink: 0,
          display: 'flex', flexDirection: 'column',
          background: 'linear-gradient(180deg,#0a1020 0%,#0d1830 50%,#0a1020 100%)',
          borderRight: '1px solid rgba(255,255,255,0.06)',
          boxShadow: '4px 0 32px rgba(0,0,0,0.5)',
          transition: 'width 300ms ease, min-width 300ms ease',
        }}
      >
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64, padding: '0 16px', borderBottom: '1px solid rgba(255,255,255,0.06)', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, overflow: 'hidden' }}>
            <div style={{ width: 36, height: 36, borderRadius: 12, background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 0 16px rgba(99,102,241,0.4)' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M12 2L2 7l10 5 10-5-10-5z" fill="white" fillOpacity="0.9"/>
                <path d="M2 17l10 5 10-5" stroke="white" strokeOpacity="0.7" strokeWidth="2" strokeLinecap="round"/>
                <path d="M2 12l10 5 10-5" stroke="white" strokeOpacity="0.5" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </div>
            {!collapsed && <span style={{ color: 'white', fontWeight: 700, fontSize: 16, whiteSpace: 'nowrap' }}>NeuralOps</span>}
          </div>
          <button
            onClick={() => setCollapsed(c => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            style={{ background: 'none', border: 'none', color: '#475569', cursor: 'pointer', padding: 6, borderRadius: 8 }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              {collapsed
                ? <polyline points="9 18 15 12 9 6"/>
                : <polyline points="15 18 9 12 15 6"/>
              }
            </svg>
          </button>
        </div>

        {/* Nav label */}
        {!collapsed && (
          <div style={{ padding: '20px 16px 8px' }}>
            <p style={{ color: '#334155', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.15em', margin: 0 }}>Navigation</p>
          </div>
        )}

        {/* Nav items */}
        <nav style={{ flex: 1, padding: 8, overflowY: 'auto' }}>
          {NAV.map(({ id, label }) => {
            const active = activeTab === id
            return (
              <button
                key={id}
                onClick={() => { setActiveTab(id); setMobileOpen(false) }}
                aria-current={active ? 'page' : undefined}
                title={collapsed ? label : undefined}
                style={{
                  display: 'flex', alignItems: 'center',
                  gap: collapsed ? 0 : 12,
                  justifyContent: collapsed ? 'center' : 'flex-start',
                  width: '100%',
                  padding: collapsed ? '10px 0' : '10px 12px',
                  marginBottom: 2, borderRadius: 12,
                  border: active ? '1px solid rgba(99,102,241,0.25)' : '1px solid transparent',
                  background: active ? 'rgba(99,102,241,0.15)' : 'transparent',
                  color: active ? '#a5b4fc' : '#475569',
                  fontSize: 14, fontWeight: active ? 600 : 500,
                  cursor: 'pointer', transition: 'all 200ms ease',
                  boxShadow: active ? '0 0 16px rgba(99,102,241,0.15)' : 'none',
                }}
                onMouseEnter={e => { if (!active) { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.color = '#e2e8f0' } }}
                onMouseLeave={e => { if (!active) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#475569' } }}
              >
                <span style={{ flexShrink: 0, color: active ? '#818cf8' : 'inherit', fontSize: 16 }}>
                  {id === 'dashboard' && '⊞'}
                  {id === 'agents'    && '◈'}
                  {id === 'analytics' && '◎'}
                  {id === 'revenue'   && '◑'}
                  {id === 'chat'      && '◉'}
                  {id === 'settings'  && '◧'}
                </span>
                {!collapsed && <span style={{ whiteSpace: 'nowrap' }}>{label}</span>}
                {!collapsed && id === 'chat' && !isPro && (
                  <span style={{ marginLeft: 'auto', fontSize: 10, padding: '1px 6px', borderRadius: 999, background: 'rgba(99,102,241,0.2)', color: '#a5b4fc', border: '1px solid rgba(99,102,241,0.3)', fontWeight: 700, flexShrink: 0 }}>PRO</span>
                )}
                {!collapsed && active && id !== 'chat' && (
                  <span style={{ marginLeft: 'auto', width: 6, height: 6, borderRadius: '50%', background: '#818cf8', boxShadow: '0 0 8px rgba(129,140,248,0.8)', flexShrink: 0 }} />
                )}
              </button>
            )
          })}
        </nav>

        {/* Divider */}
        <div style={{ height: 1, background: 'rgba(255,255,255,0.06)', margin: '0 12px' }} />

        {/* User card */}
        <div style={{ padding: 12, flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 12, borderRadius: 12, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', overflow: 'hidden' }}>
            <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: 12, fontWeight: 700, flexShrink: 0 }}>AU</div>
            {!collapsed && (
              <div style={{ minWidth: 0 }}>
                <p style={{ color: '#e2e8f0', fontSize: 13, fontWeight: 600, margin: 0, lineHeight: 1.3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Admin User</p>
                <p style={{ color: '#475569', fontSize: 11, margin: 0 }}>admin@example.com</p>
              </div>
            )}
            {!collapsed && <div style={{ marginLeft: 'auto', width: 8, height: 8, borderRadius: '50%', background: '#34d399', boxShadow: '0 0 8px rgba(52,211,153,0.8)', flexShrink: 0 }} />}
          </div>
        </div>
      </aside>
    </>
  )
}
