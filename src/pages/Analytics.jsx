import React, { useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'

const weekData = [
  { name: 'Mon', tasks: 120, success: 115 },
  { name: 'Tue', tasks: 98,  success: 94  },
  { name: 'Wed', tasks: 156, success: 148 },
  { name: 'Thu', tasks: 134, success: 128 },
  { name: 'Fri', tasks: 178, success: 172 },
  { name: 'Sat', tasks: 89,  success: 85  },
  { name: 'Sun', tasks: 67,  success: 64  },
]

const pieData = [
  { name: 'Conversational', value: 35, color: '#6366f1' },
  { name: 'Analytical',     value: 25, color: '#10b981' },
  { name: 'Creative',       value: 20, color: '#f59e0b' },
  { name: 'Automation',     value: 20, color: '#8b5cf6' },
]

const DarkTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: 'rgba(13,20,48,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, padding: '10px 14px', boxShadow: '0 8px 32px rgba(0,0,0,0.5)' }}>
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

const metrics = [
  { label: 'Total Tasks',   value: '2,847', change: '+12.5%', positive: true,  color: '#6366f1' },
  { label: 'Success Rate',  value: '96.8%', change: '+2.1%',  positive: true,  color: '#10b981' },
  { label: 'Active Users',  value: '1,234', change: '+8.3%',  positive: true,  color: '#8b5cf6' },
  { label: 'Avg Response',  value: '1.2s',  change: '-0.3s',  positive: true,  color: '#f59e0b' },
]

const tableRows = [
  { name: 'Customer Support Agent', type: 'Conversational', tasks: '1,247', rate: '98.5%', resp: '0.8s', rateOk: true  },
  { name: 'Data Analysis Agent',    type: 'Analytical',     tasks: '856',   rate: '96.2%', resp: '2.1s', rateOk: true  },
  { name: 'Content Generator',      type: 'Creative',       tasks: '423',   rate: '94.8%', resp: '1.5s', rateOk: false },
]

export default function Analytics() {
  const [range, setRange] = useState('7D')

  return (
    <div className="space-y-6 animate-in">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="page-title">Analytics</h1>
          <p className="text-sm text-slate-500 mt-1">Performance insights across all agents</p>
        </div>
        <div className="flex items-center gap-2" role="group" aria-label="Time range">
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
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m, i) => (
          <div key={i} className="bento p-5" style={{ borderColor: `${m.color}25` }}>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-2">{m.label}</p>
            <p className="text-2xl font-bold text-slate-100 tracking-tight">{m.value}</p>
            <span className={m.positive ? 'trend-up' : 'trend-down'} style={{ marginTop: 8, display: 'inline-flex' }}>
              {m.change} vs last period
            </span>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bento p-6">
          <h2 className="card-title mb-5">Weekly Performance</h2>
          <div className="h-64" aria-label="Weekly performance bar chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weekData} barGap={4} barCategoryGap="30%">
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
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="value" paddingAngle={3} name="Distribution">
                    {pieData.map((e, i) => <Cell key={i} fill={e.color} stroke="transparent" />)}
                  </Pie>
                  <Tooltip content={<DarkTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-3 flex-shrink-0">
              {pieData.map((d, i) => (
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

      {/* Table */}
      <div className="bento overflow-hidden">
        <div className="p-6 pb-0">
          <h2 className="card-title">Agent Performance Details</h2>
        </div>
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
              {tableRows.map((row, i) => (
                <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <td className="px-6 py-4 text-sm font-semibold text-slate-200">{row.name}</td>
                  <td className="px-6 py-4 text-sm text-slate-500">{row.type}</td>
                  <td className="px-6 py-4 text-sm font-medium text-slate-300">{row.tasks}</td>
                  <td className="px-6 py-4">
                    <span className={row.rateOk ? 'trend-up' : 'trend-down'}>{row.rate}</span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-300">{row.resp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
