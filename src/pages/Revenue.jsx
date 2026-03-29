import React, { useState } from 'react'
import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts'

// ── Data ─────────────────────────────────────────────────
const MONTHLY = [
  { month: 'Jan', revenue: 12400, expenses: 8200, profit: 4200 },
  { month: 'Feb', revenue: 15800, expenses: 9100, profit: 6700 },
  { month: 'Mar', revenue: 13200, expenses: 8800, profit: 4400 },
  { month: 'Apr', revenue: 18900, expenses: 10200, profit: 8700 },
  { month: 'May', revenue: 22100, expenses: 11400, profit: 10700 },
  { month: 'Jun', revenue: 19600, expenses: 10800, profit: 8800 },
  { month: 'Jul', revenue: 25400, expenses: 12100, profit: 13300 },
  { month: 'Aug', revenue: 28700, expenses: 13200, profit: 15500 },
  { month: 'Sep', revenue: 24300, expenses: 12600, profit: 11700 },
  { month: 'Oct', revenue: 31200, expenses: 14100, profit: 17100 },
  { month: 'Nov', revenue: 29800, expenses: 13800, profit: 16000 },
  { month: 'Dec', revenue: 35600, expenses: 15200, profit: 20400 },
]

const SOURCES = [
  { name: 'Agent Subscriptions', value: 42, color: '#6366f1' },
  { name: 'API Usage',           value: 28, color: '#10b981' },
  { name: 'Enterprise Licenses', value: 18, color: '#f59e0b' },
  { name: 'Consulting',          value: 12, color: '#8b5cf6' },
]

const TRANSACTIONS = [
  { id: 'TXN-001', date: '2024-12-28', client: 'Acme Corp',        plan: 'Enterprise', amount: 4200,  status: 'paid'    },
  { id: 'TXN-002', date: '2024-12-26', client: 'TechStart Inc',    plan: 'Pro',        amount: 890,   status: 'paid'    },
  { id: 'TXN-003', date: '2024-12-24', client: 'Global Retail Ltd', plan: 'Enterprise', amount: 6500,  status: 'paid'    },
  { id: 'TXN-004', date: '2024-12-22', client: 'DataFlow Systems',  plan: 'Pro',        amount: 890,   status: 'pending' },
  { id: 'TXN-005', date: '2024-12-20', client: 'NovaTech',          plan: 'Starter',    amount: 290,   status: 'paid'    },
  { id: 'TXN-006', date: '2024-12-18', client: 'Bright Analytics',  plan: 'Enterprise', amount: 4200,  status: 'paid'    },
  { id: 'TXN-007', date: '2024-12-15', client: 'CloudBase Co',      plan: 'Pro',        amount: 890,   status: 'failed'  },
  { id: 'TXN-008', date: '2024-12-12', client: 'Apex Solutions',    plan: 'Enterprise', amount: 6500,  status: 'paid'    },
  { id: 'TXN-009', date: '2024-12-10', client: 'SwiftOps',          plan: 'Starter',    amount: 290,   status: 'pending' },
  { id: 'TXN-010', date: '2024-12-08', client: 'Horizon Media',     plan: 'Pro',        amount: 890,   status: 'paid'    },
]

const STATUS_CFG = {
  paid:    { color: '#34d399', bg: 'rgba(52,211,153,0.12)',  border: 'rgba(52,211,153,0.2)'  },
  pending: { color: '#fbbf24', bg: 'rgba(251,191,36,0.12)',  border: 'rgba(251,191,36,0.2)'  },
  failed:  { color: '#f87171', bg: 'rgba(248,113,113,0.12)', border: 'rgba(248,113,113,0.2)' },
}

const fmt = (n) => '$' + n.toLocaleString()

// ── Tooltip ───────────────────────────────────────────────
const DarkTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: 'rgba(13,20,48,0.97)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, padding: '10px 14px', boxShadow: '0 8px 32px rgba(0,0,0,0.5)' }}>
      <p style={{ color: '#64748b', fontSize: 11, fontWeight: 600, marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{label}</p>
      {payload.map((p, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: p.color || p.fill, display: 'inline-block' }} />
          <span style={{ color: '#94a3b8', fontSize: 12 }}>{p.name}:</span>
          <span style={{ color: '#f1f5f9', fontSize: 12, fontWeight: 700 }}>{fmt(p.value)}</span>
        </div>
      ))}
    </div>
  )
}

// ── CSV Export ───────────────────────────────────────────
const exportCSV = (transactions) => {
  const headers = ['Transaction ID', 'Date', 'Client', 'Plan', 'Amount', 'Status']
  const rows = transactions.map(tx =>
    [tx.id, tx.date, tx.client, tx.plan, `$${tx.amount}`, tx.status].join(',')
  )
  const csv = [headers.join(','), ...rows].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url  = URL.createObjectURL(blob)
  const a    = document.createElement('a')
  a.href     = url
  a.download = `neuralops-revenue-${new Date().toISOString().slice(0,10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

// ── Add Invoice Modal ────────────────────────────────────
const FIELD = { width: '100%', padding: '10px 14px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#e2e8f0', fontSize: 14, outline: 'none', boxSizing: 'border-box' }
const LBL   = { display: 'block', color: '#64748b', fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }
const OVL   = { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(4px)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }
const BOX   = { background: '#0d1424', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 20, padding: 28, width: '100%', maxWidth: 480, boxShadow: '0 24px 64px rgba(0,0,0,0.7)' }

function InvoiceModal({ onClose, onAdd }) {
  const [form, setForm] = useState({ client: '', plan: 'Pro', amount: '', status: 'pending' })
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const submit = (e) => {
    e.preventDefault()
    if (!form.client || !form.amount) return
    const newTx = {
      id:     'TXN-' + String(Date.now()).slice(-4),
      date:   new Date().toISOString().slice(0, 10),
      client: form.client,
      plan:   form.plan,
      amount: Number(form.amount),
      status: form.status,
    }
    onAdd(newTx)
    onClose()
  }

  return (
    <div style={OVL} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={BOX}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h2 style={{ color: '#f1f5f9', fontSize: 18, fontWeight: 700, margin: 0 }}>Add Invoice</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#475569', cursor: 'pointer', fontSize: 20, lineHeight: 1 }}>✕</button>
        </div>
        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label style={LBL}>Client Name *</label>
            <input value={form.client} onChange={e => set('client', e.target.value)} placeholder="e.g. Acme Corp" style={FIELD} required />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={LBL}>Plan</label>
              <select value={form.plan} onChange={e => set('plan', e.target.value)} style={{ ...FIELD, background: '#0d1424', cursor: 'pointer' }}>
                {['Starter', 'Pro', 'Enterprise'].map(p => <option key={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label style={LBL}>Status</label>
              <select value={form.status} onChange={e => set('status', e.target.value)} style={{ ...FIELD, background: '#0d1424', cursor: 'pointer' }}>
                {['paid', 'pending', 'failed'].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label style={LBL}>Amount (USD) *</label>
            <input type="number" min="1" value={form.amount} onChange={e => set('amount', e.target.value)} placeholder="e.g. 890" style={FIELD} required />
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            <button type="button" onClick={onClose} className="btn-secondary" style={{ flex: 1 }}>Cancel</button>
            <button type="submit" className="btn-primary" style={{ flex: 1 }}>Add Invoice</button>
          </div>
        </form>
      </div>
    </div>
  )
}
function KPI({ label, value, change, positive, accent }) {
  return (
    <div className="bento p-5" style={{ borderColor: `${accent}25` }}>
      <p style={{ color: '#64748b', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>{label}</p>
      <p style={{ color: '#f1f5f9', fontSize: 26, fontWeight: 800, margin: 0, letterSpacing: '-0.02em' }}>{value}</p>
      <span style={{
        display: 'inline-flex', alignItems: 'center', gap: 4, marginTop: 8,
        padding: '3px 8px', borderRadius: 999, fontSize: 11, fontWeight: 700,
        background: positive ? 'rgba(52,211,153,0.12)' : 'rgba(248,113,113,0.12)',
        color: positive ? '#34d399' : '#f87171',
      }}>
        {positive ? '▲' : '▼'} {change}
      </span>
    </div>
  )
}

// ── Main ──────────────────────────────────────────────────
export default function Revenue() {
  const [range, setRange]       = useState('1Y')
  const [search, setSearch]     = useState('')
  const [filter, setFilter]     = useState('all')
  const [showModal, setShowModal] = useState(false)
  const [transactions, setTransactions] = useState(TRANSACTIONS)

  const addTransaction = (tx) => setTransactions(p => [tx, ...p])

  const rangeData = {
    '3M': MONTHLY.slice(-3),
    '6M': MONTHLY.slice(-6),
    '1Y': MONTHLY,
  }[range]

  const totalRevenue  = MONTHLY.reduce((s, m) => s + m.revenue, 0)
  const totalProfit   = MONTHLY.reduce((s, m) => s + m.profit, 0)
  const totalExpenses = MONTHLY.reduce((s, m) => s + m.expenses, 0)
  const margin        = ((totalProfit / totalRevenue) * 100).toFixed(1)

  const filteredTx = transactions.filter(tx => {
    const matchSearch = tx.client.toLowerCase().includes(search.toLowerCase()) || tx.id.toLowerCase().includes(search.toLowerCase())
    const matchFilter = filter === 'all' || tx.status === filter
    return matchSearch && matchFilter
  })

  return (
    <div className="space-y-6 animate-in">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="page-title">Revenue</h1>
          <p className="text-sm text-slate-500 mt-1">Financial overview and transaction history</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={() => exportCSV(transactions)} className="btn-secondary text-xs py-1.5 px-3">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'inline', marginRight: 5, verticalAlign: 'middle' }}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            Export CSV
          </button>
          <button onClick={() => setShowModal(true)} className="btn-primary text-xs py-1.5 px-3">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" style={{ display: 'inline', marginRight: 5, verticalAlign: 'middle' }}><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Add Invoice
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPI label="Total Revenue"  value={fmt(totalRevenue)}  change="18.4% vs last year" positive accent="#6366f1" />
        <KPI label="Net Profit"     value={fmt(totalProfit)}   change="22.1% vs last year" positive accent="#10b981" />
        <KPI label="Total Expenses" value={fmt(totalExpenses)} change="9.2% vs last year"  positive={false} accent="#f87171" />
        <KPI label="Profit Margin"  value={`${margin}%`}       change="2.8pp vs last year" positive accent="#8b5cf6" />
      </div>

      {/* Revenue chart + Sources */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Area chart */}
        <div className="bento p-6 lg:col-span-2">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
            <div>
              <h2 className="card-title">Revenue vs Expenses</h2>
              <p style={{ color: '#475569', fontSize: 12, marginTop: 2 }}>Monthly breakdown</p>
            </div>
            <div style={{ display: 'flex', gap: 4 }}>
              {['3M','6M','1Y'].map(r => (
                <button key={r} onClick={() => setRange(r)} style={{
                  padding: '4px 10px', borderRadius: 8, fontSize: 11, fontWeight: 600, cursor: 'pointer',
                  background: range === r ? 'rgba(99,102,241,0.2)' : 'transparent',
                  color:      range === r ? '#a5b4fc' : '#475569',
                  border:     range === r ? '1px solid rgba(99,102,241,0.3)' : '1px solid transparent',
                }}>{r}</button>
              ))}
            </div>
          </div>
          <div style={{ height: 240 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={rangeData} margin={{ top: 4, right: 4, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="gRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity={0.25}/>
                    <stop offset="100%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="gExp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f87171" stopOpacity={0.2}/>
                    <stop offset="100%" stopColor="#f87171" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="gPro" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity={0.2}/>
                    <stop offset="100%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false}/>
                <XAxis dataKey="month" stroke="#334155" fontSize={11} tickLine={false} axisLine={false} tick={{ fill: '#475569' }}/>
                <YAxis stroke="#334155" fontSize={11} tickLine={false} axisLine={false} tick={{ fill: '#475569' }} tickFormatter={v => '$' + (v/1000) + 'k'}/>
                <Tooltip content={<DarkTooltip />} cursor={{ stroke: 'rgba(99,102,241,0.2)', strokeWidth: 1 }}/>
                <Area type="monotone" dataKey="revenue"  stroke="#6366f1" strokeWidth={2} fill="url(#gRev)" dot={false} activeDot={{ r: 4, fill: '#6366f1', stroke: '#0d1830', strokeWidth: 2 }} name="Revenue"/>
                <Area type="monotone" dataKey="expenses" stroke="#f87171" strokeWidth={2} fill="url(#gExp)" dot={false} activeDot={{ r: 4, fill: '#f87171', stroke: '#0d1830', strokeWidth: 2 }} name="Expenses"/>
                <Area type="monotone" dataKey="profit"   stroke="#10b981" strokeWidth={2} fill="url(#gPro)" dot={false} activeDot={{ r: 4, fill: '#10b981', stroke: '#0d1830', strokeWidth: 2 }} name="Profit"/>
              </AreaChart>
            </ResponsiveContainer>
          </div>
          {/* Legend */}
          <div style={{ display: 'flex', gap: 20, marginTop: 12 }}>
            {[['Revenue','#6366f1'],['Expenses','#f87171'],['Profit','#10b981']].map(([l,c]) => (
              <span key={l} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#64748b' }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: c, display: 'inline-block' }}/>
                {l}
              </span>
            ))}
          </div>
        </div>

        {/* Revenue sources donut */}
        <div className="bento p-6">
          <h2 className="card-title mb-4">Revenue Sources</h2>
          <div style={{ height: 160 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={SOURCES} cx="50%" cy="50%" innerRadius={45} outerRadius={70} dataKey="value" paddingAngle={3}>
                  {SOURCES.map((s, i) => <Cell key={i} fill={s.color} stroke="transparent"/>)}
                </Pie>
                <Tooltip formatter={v => `${v}%`} contentStyle={{ background: '#0d1424', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, color: '#e2e8f0' }}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {SOURCES.map(s => (
              <div key={s.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: s.color, flexShrink: 0 }}/>
                  <span style={{ color: '#94a3b8', fontSize: 12 }}>{s.name}</span>
                </div>
                <span style={{ color: '#e2e8f0', fontSize: 12, fontWeight: 700 }}>{s.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Monthly bar chart */}
      <div className="bento p-6">
        <h2 className="card-title mb-5">Monthly Profit</h2>
        <div style={{ height: 200 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={MONTHLY} barCategoryGap="35%">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false}/>
              <XAxis dataKey="month" stroke="#334155" fontSize={11} tickLine={false} axisLine={false} tick={{ fill: '#475569' }}/>
              <YAxis stroke="#334155" fontSize={11} tickLine={false} axisLine={false} tick={{ fill: '#475569' }} tickFormatter={v => '$' + (v/1000) + 'k'}/>
              <Tooltip content={<DarkTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }}/>
              <Bar dataKey="profit" name="Profit" radius={[6,6,0,0]}>
                {MONTHLY.map((m, i) => (
                  <Cell key={i} fill={m.profit > 15000 ? '#10b981' : m.profit > 8000 ? '#6366f1' : '#8b5cf6'}/>
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Transactions table */}
      <div className="bento overflow-hidden">
        <div style={{ padding: '20px 24px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <h2 className="card-title">Recent Transactions</h2>
          <div style={{ display: 'flex', gap: 10 }}>
            <div style={{ position: 'relative' }}>
              <svg style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              <input type="search" placeholder="Search…" value={search} onChange={e => setSearch(e.target.value)}
                style={{ paddingLeft: 30, paddingRight: 12, paddingTop: 7, paddingBottom: 7, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, color: '#e2e8f0', fontSize: 13, outline: 'none', width: 180 }}/>
            </div>
            <select value={filter} onChange={e => setFilter(e.target.value)}
              style={{ padding: '7px 12px', background: '#0d1424', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, color: '#e2e8f0', fontSize: 13, outline: 'none', cursor: 'pointer' }}>
              <option value="all">All Status</option>
              <option value="paid">Paid</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
            </select>
          </div>
        </div>

        <div style={{ overflowX: 'auto', marginTop: 16 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                {['Transaction ID','Date','Client','Plan','Amount','Status'].map(h => (
                  <th key={h} style={{ padding: '10px 20px', textAlign: 'left', color: '#475569', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredTx.map(tx => {
                const s = STATUS_CFG[tx.status]
                return (
                  <tr key={tx.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', transition: 'background 150ms' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <td style={{ padding: '14px 20px', color: '#818cf8', fontSize: 13, fontWeight: 600, fontFamily: 'monospace' }}>{tx.id}</td>
                    <td style={{ padding: '14px 20px', color: '#64748b', fontSize: 13 }}>{tx.date}</td>
                    <td style={{ padding: '14px 20px', color: '#e2e8f0', fontSize: 13, fontWeight: 500 }}>{tx.client}</td>
                    <td style={{ padding: '14px 20px' }}>
                      <span style={{ padding: '3px 10px', borderRadius: 999, fontSize: 11, fontWeight: 600, background: 'rgba(99,102,241,0.12)', color: '#a5b4fc', border: '1px solid rgba(99,102,241,0.2)' }}>{tx.plan}</span>
                    </td>
                    <td style={{ padding: '14px 20px', color: '#f1f5f9', fontSize: 13, fontWeight: 700 }}>{fmt(tx.amount)}</td>
                    <td style={{ padding: '14px 20px' }}>
                      <span style={{ padding: '3px 10px', borderRadius: 999, fontSize: 11, fontWeight: 600, background: s.bg, color: s.color, border: `1px solid ${s.border}`, textTransform: 'capitalize' }}>{tx.status}</span>
                    </td>
                  </tr>
                )
              })}
              {filteredTx.length === 0 && (
                <tr><td colSpan={6} style={{ padding: 32, textAlign: 'center', color: '#334155', fontSize: 14 }}>No transactions found</td></tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer summary */}
        <div style={{ padding: '14px 24px', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ color: '#475569', fontSize: 12 }}>{filteredTx.length} transaction{filteredTx.length !== 1 ? 's' : ''}</span>
          <span style={{ color: '#e2e8f0', fontSize: 13, fontWeight: 700 }}>
            Total: {fmt(filteredTx.reduce((s, t) => s + t.amount, 0))}
          </span>
        </div>
      </div>

      {showModal && <InvoiceModal onClose={() => setShowModal(false)} onAdd={addTransaction} />}
    </div>
  )
}
