import React, { useState, useMemo } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area, ReferenceDot,
} from 'recharts'
import { forecast, detectChartAnomalies, engineerFeatures, detectAgentAnomalies, scoreAgent, gradeAgent } from '../utils/ml'

const WEEK_DATA = [
  { name: 'Mon', tasks: 120, success: 115 }, { name: 'Tue', tasks: 98,  success: 94  },
  { name: 'Wed', tasks: 156, success: 148 }, { name: 'Thu', tasks: 134, success: 128 },
  { name: 'Fri', tasks: 178, success: 172 }, { name: 'Sat', tasks: 89,  success: 85  },
  { name: 'Sun', tasks: 67,  success: 64  },
]
const HISTORY_12W = [
  { name: 'W1',  tasks: 120, success: 115 }, { name: 'W2',  tasks: 98,  success: 94  },
  { name: 'W3',  tasks: 156, success: 148 }, { name: 'W4',  tasks: 134, success: 128 },
  { name: 'W5',  tasks: 178, success: 172 }, { name: 'W6',  tasks: 89,  success: 85  },
  { name: 'W7',  tasks: 210, success: 198 }, { name: 'W8',  tasks: 67,  success: 64  },
  { name: 'W9',  tasks: 195, success: 188 }, { name: 'W10', tasks: 230, success: 221 },
  { name: 'W11', tasks: 185, success: 178 }, { name: 'W12', tasks: 248, success: 240 },
]
const AGENTS = [
  { id: 1, name: 'Customer Support Agent', status: 'active',   tasks: 1247, rate: 98.5, uptime: '99.8%', lastActive: '2 min ago'   },
  { id: 2, name: 'Data Analysis Agent',    status: 'active',   tasks: 856,  rate: 96.2, uptime: '98.5%', lastActive: '5 min ago'   },
  { id: 3, name: 'Content Generator',      status: 'warning',  tasks: 423,  rate: 94.8, uptime: '95.2%', lastActive: '12 min ago'  },
  { id: 4, name: 'Email Automation',       status: 'inactive', tasks: 0,    rate: 0,    uptime: '0%',    lastActive: '2 hours ago' },
]
const PIE_DATA = [
  { name: 'Conversational', value: 35, color: '#6366f1' },
  { name: 'Analytical',     value: 25, color: '#10b981' },
  { name: 'Creative',       value: 20, color: '#f59e0b' },
  { name: 'Automation',     value: 20, color: '#8b5cf6' },
]
const METRICS = [
  { label: 'Total Tasks',  value: '2,847', change: '+12.5%', positive: true,  color: '#6366f1' },
  { label: 'Success Rate', value: '96.8%', change: '+2.1%',  positive: true,  color: '#10b981' },
  { label: 'Active Users', value: '1,234', change: '+8.3%',  positive: true,  color: '#8b5cf6' },
  { label: 'Avg Response', value: '1.2s',  change: '-0.3s',  positive: true,  color: '#f59e0b' },
]
const TABLE_ROWS = [
  { name: 'Customer Support Agent', type: 'Conversational', tasks: '1,247', rate: '98.5%', resp: '0.8s', rateOk: true  },
  { name: 'Data Analysis Agent',    type: 'Analytical',     tasks: '856',   rate: '96.2%', resp: '2.1s', rateOk: true  },
  { name: 'Content Generator',      type: 'Creative',       tasks: '423',   rate: '94.8%', resp: '1.5s', rateOk: false },
]

const DarkTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: 'rgba(13,20,48,0.97)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, padding: '10px 14px', boxShadow: '0 8px 32px rgba(0,0,0,0.5)' }}>
      {label && <p style={{ color: '#64748b', fontSize: 11, fontWeight: 600, marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{label}</p>}
      {payload.map((p, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: p.fill || p.color, display: 'inline-block' }} />
          <span style={{ color: '#94a3b8', fontSize: 12 }}>{p.name}:</span>
          <span style={{ color: '#f1f5f9', fontSize: 12, fontWeight: 700 }}>{p.value}{p.name === 'Distribution' ? '%' : ''}</span>
        </div>
      ))}
    </div>
  )
}

const TABS = ['Overview', 'ML Forecast', 'Agent Scores', 'Anomalies']

export default function Analytics() {
  const [range, setRange] = useState('7D')
  const [tab, setTab]     = useState('Overview')

  const future    = useMemo(() => forecast(HISTORY_12W, 'tasks', 4), [])
  const anomalies = useMemo(() => detectChartAnomalies(HISTORY_12W, 'tasks'), [])
  const features  = useMemo(() => engineerFeatures(HISTORY_12W), [])
  const alerts    = useMemo(() => detectAgentAnomalies(AGENTS), [])
  const scored    = useMemo(() => AGENTS.map(a => { const s = scoreAgent(a); return { ...a, score: s, grade: gradeAgent(s) } }).sort((a, b) => b.score - a.score), [])

  const forecastChartData = [
    ...anomalies.map(d => ({ ...d, type: 'actual' })),
    ...future.map((f, i) => ({ name: `F${i+1}`, tasks: null, forecast: f.value, lower: f.lower, upper: f.upper })),
  ]

  const avgMomentum = features.reduce((s, f) => s + f.momentum, 0) / (features.length || 1)

  return (
    <div className="space-y-6 animate-in">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="page-title">Analytics</h1>
          <p className="text-sm text-slate-500 mt-1">Performance insights across all agents</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {TABS.map(t => (
            <button key={t} onClick={() => setTab(t)}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200"
              style={tab === t
                ? { background: 'rgba(99,102,241,0.2)', color: '#a5b4fc', border: '1px solid rgba(99,102,241,0.3)' }
                : { background: 'rgba(255,255,255,0.04)', color: '#475569', border: '1px solid rgba(255,255,255,0.08)' }
              }
            >{t}</button>
          ))}
        </div>
      </div>

      {/* KPI row — always visible */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {METRICS.map((m, i) => (
          <div key={i} className="bento p-5" style={{ borderColor: `${m.color}25` }}>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-2">{m.label}</p>
            <p className="text-2xl font-bold text-slate-100 tracking-tight">{m.value}</p>
            <span className={m.positive ? 'trend-up' : 'trend-down'} style={{ marginTop: 8, display: 'inline-flex' }}>{m.change} vs last period</span>
          </div>
        ))}
      </div>

      {/* ── Overview Tab ── */}
      {tab === 'Overview' && (
        <>
          <div className="flex items-center gap-2 justify-end" role="group" aria-label="Time range">
            {['7D','30D','90D'].map(r => (
              <button key={r} onClick={() => setRange(r)} aria-pressed={range === r}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200"
                style={range === r
                  ? { background: 'rgba(99,102,241,0.2)', color: '#a5b4fc', border: '1px solid rgba(99,102,241,0.3)' }
                  : { background: 'rgba(255,255,255,0.04)', color: '#475569', border: '1px solid rgba(255,255,255,0.08)' }
                }
              >{r}</button>
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bento p-6">
              <h2 className="card-title mb-5">Weekly Performance</h2>
              <div className="h-64" aria-label="Weekly performance bar chart">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={WEEK_DATA} barGap={4} barCategoryGap="30%">
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                    <XAxis dataKey="name" stroke="#334155" fontSize={11} tickLine={false} axisLine={false} tick={{ fill: '#475569' }} />
                    <YAxis stroke="#334155" fontSize={11} tickLine={false} axisLine={false} tick={{ fill: '#475569' }} />
                    <Tooltip content={<DarkTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                    <Bar dataKey="tasks"   fill="#6366f1" name="Total Tasks" radius={[4,4,0,0]} />
                    <Bar dataKey="success" fill="#10b981" name="Successful"  radius={[4,4,0,0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="bento p-6">
              <h2 className="card-title mb-5">Agent Distribution</h2>
              <div className="flex items-center gap-4 h-64">
                <div className="flex-1 h-full" aria-label="Agent type distribution pie chart">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={PIE_DATA} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="value" paddingAngle={3} name="Distribution">
                        {PIE_DATA.map((e, i) => <Cell key={i} fill={e.color} stroke="transparent" />)}
                      </Pie>
                      <Tooltip content={<DarkTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-3 flex-shrink-0">
                  {PIE_DATA.map((d, i) => (
                    <div key={i} className="flex items-center gap-2.5">
                      <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: d.color }} aria-hidden="true" />
                      <span className="text-xs text-slate-500 w-28">{d.name}</span>
                      <span className="text-xs font-bold text-slate-200">{d.value}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div className="bento overflow-hidden">
            <div className="p-6 pb-0"><h2 className="card-title">Agent Performance Details</h2></div>
            <div className="overflow-x-auto mt-4">
              <table className="min-w-full" role="table">
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                    {['Agent', 'Type', 'Tasks', 'Success Rate', 'Avg Response'].map(h => (
                      <th key={h} scope="col" className="px-6 py-3 text-left text-[10px] font-bold text-slate-600 uppercase tracking-widest">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {TABLE_ROWS.map((row, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <td className="px-6 py-4 text-sm font-semibold text-slate-200">{row.name}</td>
                      <td className="px-6 py-4 text-sm text-slate-500">{row.type}</td>
                      <td className="px-6 py-4 text-sm font-medium text-slate-300">{row.tasks}</td>
                      <td className="px-6 py-4"><span className={row.rateOk ? 'trend-up' : 'trend-down'}>{row.rate}</span></td>
                      <td className="px-6 py-4 text-sm text-slate-300">{row.resp}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* ── ML Forecast Tab ── */}
      {tab === 'ML Forecast' && (
        <div className="space-y-5">
          <div className="bento p-6">
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
              <div>
                <h2 className="card-title">12-Week Task Volume Forecast</h2>
                <p style={{ color: '#475569', fontSize: 12, marginTop: 2 }}>Ensemble: Linear Regression + Holt Double Smoothing</p>
              </div>
              <div style={{ display: 'flex', gap: 12, fontSize: 12 }}>
                {[['#6366f1','Actual'],['#f59e0b','Forecast'],['#f87171','Anomaly']].map(([c,l]) => (
                  <span key={l} style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#64748b' }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: c, display: 'inline-block' }}/>{l}
                  </span>
                ))}
              </div>
            </div>
            <div style={{ height: 280 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={forecastChartData} margin={{ top: 8, right: 4, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gA2" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6366f1" stopOpacity={0.25}/><stop offset="100%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="gF2" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.2}/><stop offset="100%" stopColor="#f59e0b" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false}/>
                  <XAxis dataKey="name" stroke="#334155" fontSize={10} tickLine={false} axisLine={false} tick={{ fill: '#475569' }}/>
                  <YAxis stroke="#334155" fontSize={10} tickLine={false} axisLine={false} tick={{ fill: '#475569' }}/>
                  <Tooltip content={<DarkTooltip />} cursor={{ stroke: 'rgba(99,102,241,0.2)', strokeWidth: 1 }}/>
                  <Area type="monotone" dataKey="tasks"    stroke="#6366f1" strokeWidth={2} fill="url(#gA2)" dot={false} activeDot={{ r: 4 }} name="Actual"/>
                  <Area type="monotone" dataKey="forecast" stroke="#f59e0b" strokeWidth={2} fill="url(#gF2)" dot={{ r: 3, fill: '#f59e0b' }} strokeDasharray="5 3" name="Forecast"/>
                  {anomalies.filter(d => d.anomaly?.isAnomaly).map((d, i) => (
                    <ReferenceDot key={i} x={d.name} y={d.tasks} r={6} fill="#f87171" stroke="#090e1a" strokeWidth={2}/>
                  ))}
                </AreaChart>
              </ResponsiveContainer>
            </div>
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
          <div className="bento p-6">
            <h2 className="card-title mb-4">Feature Engineering Signals</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              {[
                { label: '3-Period MA',  value: features[features.length-1]?.ma3 || 0, unit: 'tasks', color: '#818cf8' },
                { label: 'Avg Momentum', value: avgMomentum.toFixed(1), unit: 'Δ/wk', color: avgMomentum > 0 ? '#34d399' : '#f87171' },
                { label: 'Trend',        value: avgMomentum > 0 ? 'Accelerating' : 'Decelerating', unit: '', color: avgMomentum > 0 ? '#34d399' : '#fbbf24' },
              ].map(({ label, value, unit, color }) => (
                <div key={label} style={{ padding: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 10, textAlign: 'center' }}>
                  <p style={{ color: '#475569', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', margin: '0 0 4px' }}>{label}</p>
                  <p style={{ color, fontSize: 18, fontWeight: 800, margin: 0 }}>{value} <span style={{ fontSize: 11, fontWeight: 400, color: '#475569' }}>{unit}</span></p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Agent Scores Tab ── */}
      {tab === 'Agent Scores' && (
        <div className="bento p-6">
          <div style={{ marginBottom: 16 }}>
            <h2 className="card-title">Agent Performance Index</h2>
            <p style={{ color: '#475569', fontSize: 12, marginTop: 2 }}>Weighted: success rate (40%) · tasks (25%) · uptime (25%) · recency (10%)</p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {scored.map((agent, i) => (
              <div key={agent.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12 }}>
                <span style={{ color: '#334155', fontSize: 12, fontWeight: 700, width: 20, flexShrink: 0 }}>#{i+1}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ color: '#e2e8f0', fontSize: 13, fontWeight: 600, margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{agent.name}</p>
                  <p style={{ color: '#475569', fontSize: 11, margin: '2px 0 0' }}>{agent.grade.label} · {agent.type}</p>
                </div>
                <div style={{ width: 120, flexShrink: 0 }}>
                  <div style={{ height: 6, background: 'rgba(255,255,255,0.06)', borderRadius: 999, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${agent.score}%`, background: agent.grade.color, borderRadius: 999, boxShadow: `0 0 8px ${agent.grade.color}60`, transition: 'width 800ms ease' }}/>
                  </div>
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0, minWidth: 48 }}>
                  <p style={{ color: agent.grade.color, fontSize: 18, fontWeight: 800, margin: 0 }}>{agent.score}</p>
                  <p style={{ color: agent.grade.color, fontSize: 11, fontWeight: 700, margin: 0, opacity: 0.8 }}>{agent.grade.grade}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Anomalies Tab ── */}
      {tab === 'Anomalies' && (
        <div className="bento p-6">
          <div style={{ marginBottom: 16 }}>
            <h2 className="card-title">Anomaly Detection</h2>
            <p style={{ color: '#475569', fontSize: 12, marginTop: 2 }}>Z-score + IQR ensemble — flags only when both methods agree</p>
          </div>
          {alerts.length === 0 ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '14px 16px', background: 'rgba(52,211,153,0.06)', border: '1px solid rgba(52,211,153,0.15)', borderRadius: 12 }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
              <p style={{ color: '#34d399', fontSize: 13, fontWeight: 500, margin: 0 }}>No anomalies detected — all agents within normal operating range</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {alerts.map((alert, i) => {
                const isCritical = alert.severity === 'critical'
                const color = isCritical ? '#f87171' : '#fbbf24'
                return (
                  <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '12px 14px', background: isCritical ? 'rgba(248,113,113,0.06)' : 'rgba(251,191,36,0.06)', border: `1px solid ${isCritical ? 'rgba(248,113,113,0.2)' : 'rgba(251,191,36,0.2)'}`, borderRadius: 12 }}>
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
      )}
    </div>
  )
}
