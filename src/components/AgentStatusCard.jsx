import React, { useState } from 'react'

const AGENTS = [
  { id: 1, name: 'Customer Support Agent',   status: 'active',   tasks: 23, uptime: '99.8%', lastActive: '2 min ago',   type: 'Conversational' },
  { id: 2, name: 'USSD Transaction Agent',   status: 'active',   tasks: 15, uptime: '98.5%', lastActive: '5 min ago',   type: 'Automation'     },
  { id: 3, name: 'SME Analytics Agent',      status: 'warning',  tasks: 8,  uptime: '95.2%', lastActive: '12 min ago',  type: 'Analytical'     },
  { id: 4, name: 'Agritech Advisory Agent',  status: 'inactive', tasks: 0,  uptime: '0%',    lastActive: '2 hours ago', type: 'Conversational' },
]

const CFG = {
  active:   { label: 'Active',   dotBg: '#34d399', dotGlow: 'rgba(52,211,153,0.8)',  bg: 'rgba(52,211,153,0.12)',  color: '#34d399', border: 'rgba(52,211,153,0.2)'  },
  warning:  { label: 'Warning',  dotBg: '#fbbf24', dotGlow: 'rgba(251,191,36,0.8)',  bg: 'rgba(251,191,36,0.12)',  color: '#fbbf24', border: 'rgba(251,191,36,0.2)'  },
  inactive: { label: 'Inactive', dotBg: '#475569', dotGlow: 'transparent',           bg: 'rgba(71,85,105,0.15)',   color: '#64748b', border: 'rgba(71,85,105,0.2)'   },
}

export default function AgentStatusCard() {
  const [states, setStates] = useState(() =>
    Object.fromEntries(AGENTS.map(a => [a.id, a.status]))
  )
  const toggle = (id) =>
    setStates(p => ({ ...p, [id]: p[id] === 'active' ? 'inactive' : 'active' }))

  return (
    <section className="card">
      <div className="flex items-center justify-between mb-5">
        <h2 className="card-title">Agent Status</h2>
        <button className="btn-secondary text-xs py-1.5 px-3">Manage All</button>
      </div>

      <div className="space-y-2">
        {AGENTS.map((agent) => {
          const status = states[agent.id]
          const cfg = CFG[status]
          return (
            <div
              key={agent.id}
              className="flex items-center justify-between p-3.5 rounded-xl group transition-all duration-200"
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
              onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'}
              onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)'}
            >
              <div className="flex items-center gap-3">
                <div className="relative flex-shrink-0">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.2)' }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#818cf8" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="8" r="3"/>
                      <path d="M8 21v-1a4 4 0 0 1 8 0v1"/>
                    </svg>
                  </div>
                  <span
                    className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2"
                    style={{ background: cfg.dotBg, boxShadow: `0 0 6px ${cfg.dotGlow}`, borderColor: '#090e1a' }}
                  />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-200 leading-tight">{agent.name}</p>
                  <p className="text-xs text-slate-600 mt-0.5">{agent.type} · {agent.lastActive}</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="hidden sm:flex gap-5">
                  <div className="text-center">
                    <p className="text-sm font-bold text-slate-200">{agent.tasks}</p>
                    <p className="text-[10px] text-slate-600 uppercase tracking-wide">Tasks</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-bold text-slate-200">{agent.uptime}</p>
                    <p className="text-[10px] text-slate-600 uppercase tracking-wide">Uptime</p>
                  </div>
                </div>

                <span
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold"
                  style={{ background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}` }}
                >
                  {cfg.label}
                </span>

                <button
                  onClick={() => toggle(agent.id)}
                  aria-label={status === 'active' ? `Pause ${agent.name}` : `Start ${agent.name}`}
                  className="btn-ghost p-2 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  {status === 'active'
                    ? <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>
                    : <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="5,3 19,12 5,21"/></svg>
                  }
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
