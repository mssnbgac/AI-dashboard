import React, { useState } from 'react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

const DATASETS = {
  '7D': [
    { name: 'Mon', tasks: 120, success: 115 },
    { name: 'Tue', tasks: 98,  success: 94  },
    { name: 'Wed', tasks: 156, success: 148 },
    { name: 'Thu', tasks: 134, success: 128 },
    { name: 'Fri', tasks: 178, success: 172 },
    { name: 'Sat', tasks: 89,  success: 85  },
    { name: 'Sun', tasks: 67,  success: 64  },
  ],
  '30D': [
    { name: 'W1',  tasks: 620, success: 598 },
    { name: 'W2',  tasks: 540, success: 520 },
    { name: 'W3',  tasks: 780, success: 755 },
    { name: 'W4',  tasks: 690, success: 670 },
  ],
  '90D': [
    { name: 'Jan', tasks: 1800, success: 1740 },
    { name: 'Feb', tasks: 2100, success: 2040 },
    { name: 'Mar', tasks: 1950, success: 1890 },
  ],
  '1Y': [
    { name: 'Jan', tasks: 400,  success: 380  },
    { name: 'Feb', tasks: 300,  success: 290  },
    { name: 'Mar', tasks: 500,  success: 485  },
    { name: 'Apr', tasks: 280,  success: 275  },
    { name: 'May', tasks: 590,  success: 580  },
    { name: 'Jun', tasks: 320,  success: 310  },
    { name: 'Jul', tasks: 450,  success: 440  },
    { name: 'Aug', tasks: 510,  success: 495  },
    { name: 'Sep', tasks: 470,  success: 460  },
    { name: 'Oct', tasks: 620,  success: 605  },
    { name: 'Nov', tasks: 580,  success: 565  },
    { name: 'Dec', tasks: 700,  success: 685  },
  ],
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: 'rgba(13,20,48,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, padding: '10px 14px', boxShadow: '0 8px 32px rgba(0,0,0,0.5)' }}>
      <p style={{ color: '#64748b', fontSize: 11, fontWeight: 600, marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{label}</p>
      {payload.map((p, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: p.color, display: 'inline-block', flexShrink: 0 }} />
          <span style={{ color: '#94a3b8', fontSize: 12 }}>{p.name}:</span>
          <span style={{ color: '#f1f5f9', fontSize: 12, fontWeight: 700 }}>{p.value.toLocaleString()}</span>
        </div>
      ))}
    </div>
  )
}

const RANGES = ['7D', '30D', '90D', '1Y']

export default function ActivityChart() {
  const [range, setRange] = useState('7D')
  const data = DATASETS[range]

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 20 }} role="group" aria-label="Time range">
        {RANGES.map(r => (
          <button
            key={r}
            onClick={() => setRange(r)}
            aria-pressed={range === r}
            style={{
              padding: '4px 12px', borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: 'pointer', transition: 'all 200ms',
              background: range === r ? 'rgba(99,102,241,0.2)' : 'transparent',
              color:      range === r ? '#a5b4fc' : '#475569',
              border:     range === r ? '1px solid rgba(99,102,241,0.3)' : '1px solid transparent',
            }}
          >
            {r}
          </button>
        ))}
      </div>

      <div style={{ height: 256 }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="gTasks" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6366f1" stopOpacity={0.25} />
                <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gSuccess" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity={0.2} />
                <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
            <XAxis dataKey="name" stroke="#334155" fontSize={11} tickLine={false} axisLine={false} tick={{ fill: '#475569' }} />
            <YAxis stroke="#334155" fontSize={11} tickLine={false} axisLine={false} tick={{ fill: '#475569' }} />
            <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(99,102,241,0.2)', strokeWidth: 1 }} />
            <Area type="monotone" dataKey="tasks"   stroke="#6366f1" strokeWidth={2} fill="url(#gTasks)"   dot={false} activeDot={{ r: 5, fill: '#6366f1', stroke: '#0d1830', strokeWidth: 2 }} name="Total Tasks" />
            <Area type="monotone" dataKey="success" stroke="#10b981" strokeWidth={2} fill="url(#gSuccess)" dot={false} activeDot={{ r: 5, fill: '#10b981', stroke: '#0d1830', strokeWidth: 2 }} name="Successful" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
