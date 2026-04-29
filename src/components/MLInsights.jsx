import React, { useMemo } from 'react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceDot } from 'recharts'
import { engineerFeatures, forecast, detectChartAnomalies, detectAgentAnomalies, scoreAgent, gradeAgent } from '../utils/ml'

const HISTORY = [
  { name: 'W1',  tasks: 120, success: 115 },
  { name: 'W2',  tasks: 98,  success: 94  },
  { name: 'W3',  tasks: 156, success: 148 },
  { name: 'W4',  tasks: 134, success: 128 },
  { name: 'W5',  tasks: 178, success: 172 },
  { name: 'W6',  tasks: 89,  success: 85  },
  { name: 'W7',  tasks: 210, success: 198 },
  { name: 'W8',  tasks: 67,  success: 64  },
  { name: 'W9',  tasks: 195, success: 188 },
  { name: 'W10', tasks: 230, success: 221 },
  { name: 'W11', tasks: 185, success: 178 },
  { name: 'W12', tasks: 248, success: 240 },
]

const AGENTS = [
  { id: 1, name: 'Customer Support Agent', status: 'active',   tasks: 1247, rate: 98.5, uptime: '99.8%', lastActive: '2 min ago'   },
  { id: 2, name: 'Data Analysis Agent',    status: 'active',   tasks: 856,  rate: 96.2, uptime: '98.5%', lastActive: '5 min ago'   },
  { id: 3, name: 'Content Generator',      status: 'warning',  tasks: 423,  rate: 94.8, uptime: '95.2%', lastActive: '12 min ago'  },
  { id: 4, name: 'Email Automation',       status: 'inactive', tasks: 0,    rate: 0,    uptime: '0%',    lastActive: '2 hours ago' },
]

const DarkTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: 'rgba(13,20,48,0.97)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, padding: '10px 14px', boxShadow: '0 8px 32px rgba(0,0,0,0.5)' }}>
      <p style={{ color: '#64748b', fontSize: 11, fontWeight: 600, marginBottom: 6, textTransform: 'uppercase' }}>{label}</p>
      {payload.map((p, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: p.color || p.fill, display: 'inline-block' }} />
          <span style={{ color: '#94a3b8', fontSize: 12 }}>{p.name}:</span>
          <span style={{ color: '#f1f5f9', fontSize: 12, fontWeight: 700 }}>{p.value}</span>
        </div>
      ))}
    </div>
  )
}

// ── A. Forecast Panel ─────────────────────────────────────
function ForecastPanel() {
  const features  = useMemo(() => engineerFeatures(HISTORY), [])
  const future    = useMemo(() => forecast(HISTORY, 'tasks', 4), [])
  const anomalies = useMemo(() => detectChartAnomalies(HISTORY, 'tasks'), [])

  // Combine history + forecast for chart
  const chartData = [
    ...anomalies.map(d => ({ ...d, type: 'actual' })),
    ...future.map((f, i) => ({
      name:     `F${i + 1}`,
      tasks:    null,
      forecast: f.value,
      lower:    f.lower,
      upper:    f.upper,
      type:     'forecast',
    })),
  ]

  return (
    <div className="bento p-6">
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
        <div>
          <h2 className="card-title">Task Volume Forecast</h2>
          <p style={{ color: '#475569', fontSize: 12, marginTop: 2 }}>Ensemble model: Linear Regression + Holt Smoothing</p>
        </div>
        <div style={{ display: 'flex', gap: 12, fontSize: 12 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#64748b' }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#6366f1', display: 'inline-block' }}/>Actual
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#64748b' }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#f59e0b', display: 'inline-block' }}/>Forecast
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#64748b' }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#f87171', display: 'inline-block' }}/>Anomaly
          </span>
        </div>
      </div>

      <div style={{ height: 220 }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 8, right: 4, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="gActual" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6366f1" stopOpacity={0.25}/>
                <stop offset="100%" stopColor="#6366f1" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="gForecast" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.2}/>
                <stop offset="100%" stopColor="#f59e0b" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false}/>
            <XAxis dataKey="name" stroke="#334155" fontSize={10} tickLine={false} axisLine={false} tick={{ fill: '#475569' }}/>
            <YAxis stroke="#334155" fontSize={10} tickLine={false} axisLine={false} tick={{ fill: '#475569' }}/>
            <Tooltip content={<DarkTooltip />} cursor={{ stroke: 'rgba(99,102,241,0.2)', strokeWidth: 1 }}/>
            <Area type="monotone" dataKey="tasks"    stroke="#6366f1" strokeWidth={2} fill="url(#gActual)"   dot={false} activeDot={{ r: 4 }} name="Actual"/>
            <Area type="monotone" dataKey="forecast" stroke="#f59e0b" strokeWidth={2} fill="url(#gForecast)" dot={{ r: 3, fill: '#f59e0b' }} strokeDasharray="5 3" name="Forecast"/>
            {/* Anomaly markers */}
            {anomalies.filter(d => d.anomaly?.isAnomaly).map((d, i) => (
              <ReferenceDot key={i} x={d.name} y={d.tasks} r={6} fill="#f87171" stroke="#090e1a" strokeWidth={2}/>
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Forecast table */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginTop: 16 }}>
        {future.map(f => (
          <div key={f.step} style={{ textAlign: 'center', padding: '10px 8px', background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.15)', borderRadius: 10 }}>
            <p style={{ color: '#64748b', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', margin: '0 0 4px' }}>Period +{f.step}</p>
            <p style={{ color: '#f1f5f9', fontSize: 18, fontWeight: 800, margin: 0 }}>{f.value}</p>
            <p style={{ color: '#475569', fontSize: 10, margin: '2px 0 0' }}>{f.lower}–{f.upper}</p>
            <p style={{ color: '#f59e0b', fontSize: 10, fontWeight: 600, margin: '2px 0 0' }}>{f.confidence}% conf.</p>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── B. Agent Scoring Panel ────────────────────────────────
function AgentScoringPanel() {
  const scored = useMemo(() =>
    AGENTS.map(a => {
      const score = scoreAgent(a)
      const grade = gradeAgent(score)
      return { ...a, score, grade }
    }).sort((a, b) => b.score - a.score)
  , [])

  return (
    <div className="bento p-6">
      <div style={{ marginBottom: 16 }}>
        <h2 className="card-title">Agent Performance Index</h2>
        <p style={{ color: '#475569', fontSize: 12, marginTop: 2 }}>Weighted score: success rate (40%) · tasks (25%) · uptime (25%) · recency (10%)</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {scored.map((agent, i) => (
          <div key={agent.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12 }}>
            {/* Rank */}
            <span style={{ color: '#334155', fontSize: 12, fontWeight: 700, width: 16, flexShrink: 0 }}>#{i + 1}</span>

            {/* Name */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ color: '#e2e8f0', fontSize: 13, fontWeight: 600, margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{agent.name}</p>
              <p style={{ color: '#475569', fontSize: 11, margin: '2px 0 0' }}>{agent.grade.label}</p>
            </div>

            {/* Progress bar */}
            <div style={{ width: 100, flexShrink: 0 }}>
              <div style={{ height: 6, background: 'rgba(255,255,255,0.06)', borderRadius: 999, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${agent.score}%`, background: agent.grade.color, borderRadius: 999, boxShadow: `0 0 8px ${agent.grade.color}60`, transition: 'width 800ms ease' }}/>
              </div>
            </div>

            {/* Score + Grade */}
            <div style={{ textAlign: 'right', flexShrink: 0 }}>
              <p style={{ color: agent.grade.color, fontSize: 16, fontWeight: 800, margin: 0 }}>{agent.score}</p>
              <p style={{ color: agent.grade.color, fontSize: 11, fontWeight: 700, margin: 0, opacity: 0.8 }}>{agent.grade.grade}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── C. Anomaly Detection Panel ────────────────────────────
function AnomalyPanel() {
  const alerts   = useMemo(() => detectAgentAnomalies(AGENTS), [])
  const features = useMemo(() => engineerFeatures(HISTORY), [])

  // Feature engineering insights
  const avgMomentum = features.reduce((s, f) => s + f.momentum, 0) / features.length
  const lastMA3     = features[features.length - 1]?.ma3 || 0
  const lastActual  = features[features.length - 1]?.tasks || 0
  const trendDir    = avgMomentum > 0 ? 'accelerating' : 'decelerating'

  return (
    <div className="bento p-6">
      <div style={{ marginBottom: 16 }}>
        <h2 className="card-title">Anomaly Detection & Signals</h2>
        <p style={{ color: '#475569', fontSize: 12, marginTop: 2 }}>Z-score + IQR ensemble · only flags when both methods agree</p>
      </div>

      {/* Feature engineering signals */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 16 }}>
        {[
          { label: '3-Period MA',   value: lastMA3,                  unit: 'tasks',  color: '#818cf8' },
          { label: 'Momentum',      value: avgMomentum.toFixed(1),   unit: 'Δ/wk',   color: avgMomentum > 0 ? '#34d399' : '#f87171' },
          { label: 'Trend',         value: trendDir,                 unit: '',        color: avgMomentum > 0 ? '#34d399' : '#fbbf24' },
        ].map(({ label, value, unit, color }) => (
          <div key={label} style={{ padding: '10px 12px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 10, textAlign: 'center' }}>
            <p style={{ color: '#475569', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', margin: '0 0 4px' }}>{label}</p>
            <p style={{ color, fontSize: 15, fontWeight: 800, margin: 0 }}>{value} <span style={{ fontSize: 10, fontWeight: 400, color: '#475569' }}>{unit}</span></p>
          </div>
        ))}
      </div>

      {/* Anomaly alerts */}
      {alerts.length === 0 ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '14px 16px', background: 'rgba(52,211,153,0.06)', border: '1px solid rgba(52,211,153,0.15)', borderRadius: 12 }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
          <p style={{ color: '#34d399', fontSize: 13, fontWeight: 500, margin: 0 }}>No anomalies detected — all agents within normal operating range</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {alerts.map((alert, i) => {
            const isCritical = alert.severity === 'critical'
            const color      = isCritical ? '#f87171' : '#fbbf24'
            const bg         = isCritical ? 'rgba(248,113,113,0.06)' : 'rgba(251,191,36,0.06)'
            const border     = isCritical ? 'rgba(248,113,113,0.2)' : 'rgba(251,191,36,0.2)'
            return (
              <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '12px 14px', background: bg, border: `1px solid ${border}`, borderRadius: 12 }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" style={{ flexShrink: 0, marginTop: 1 }}><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                <div style={{ flex: 1 }}>
                  <p style={{ color, fontSize: 12, fontWeight: 700, margin: '0 0 2px' }}>{alert.agent}</p>
                  <p style={{ color: '#94a3b8', fontSize: 12, margin: 0 }}>{alert.message}</p>
                </div>
                <span style={{ color, fontSize: 10, fontWeight: 700, flexShrink: 0, padding: '2px 6px', background: `${color}15`, borderRadius: 6 }}>z={alert.zscore}</span>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ── Main export ───────────────────────────────────────────
export default function MLInsights() {
  return (
    <div className="space-y-5">
      <div>
        <h2 style={{ color: '#f1f5f9', fontSize: 18, fontWeight: 700, margin: 0 }}>AI Intelligence Layer</h2>
        <p style={{ color: '#475569', fontSize: 13, marginTop: 4 }}>Feature engineering · Ensemble forecasting · Performance scoring · Anomaly detection</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <ForecastPanel />
        <AgentScoringPanel />
      </div>
      <AnomalyPanel />
    </div>
  )
}
