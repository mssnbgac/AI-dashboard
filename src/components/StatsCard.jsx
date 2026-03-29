import React from 'react'

const config = {
  blue:   { icon: 'stat-icon-blue',   from: 'rgba(59,130,246,0.08)',  to: 'rgba(99,102,241,0.04)',  border: 'rgba(99,102,241,0.15)'  },
  green:  { icon: 'stat-icon-green',  from: 'rgba(16,185,129,0.08)',  to: 'rgba(5,150,105,0.04)',   border: 'rgba(16,185,129,0.15)'  },
  purple: { icon: 'stat-icon-purple', from: 'rgba(139,92,246,0.08)',  to: 'rgba(124,58,237,0.04)',  border: 'rgba(139,92,246,0.15)'  },
  orange: { icon: 'stat-icon-orange', from: 'rgba(245,158,11,0.08)',  to: 'rgba(239,68,68,0.04)',   border: 'rgba(245,158,11,0.15)'  },
}

export default function StatsCard({ title, value, change, changeType, icon: Icon, color }) {
  const c = config[color] || config.blue
  const isPositive = changeType === 'positive'

  return (
    <article
      className="bento p-6 group"
      style={{ background: `linear-gradient(135deg, ${c.from} 0%, ${c.to} 100%)`, borderColor: c.border }}
      aria-label={`${title}: ${value}`}
    >
      <div className="flex items-start justify-between mb-4">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest">{title}</p>
        <div className={c.icon} aria-hidden="true">
          <Icon className="h-5 w-5" />
        </div>
      </div>

      <p className="text-3xl font-bold text-slate-100 tracking-tight mb-3">{value}</p>

      <div className="flex items-center gap-2">
        <span className={isPositive ? 'trend-up' : 'trend-down'} aria-label={`${isPositive ? 'Up' : 'Down'} ${change}`}>
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {isPositive
              ? <><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></>
              : <><polyline points="23 18 13.5 8.5 8.5 13.5 1 6"/><polyline points="17 18 23 18 23 12"/></>
            }
          </svg>
          {change}
        </span>
        <span className="text-xs text-slate-600">vs last month</span>
      </div>
    </article>
  )
}
