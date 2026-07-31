import React, { useState, useMemo, useEffect } from 'react'
import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts'
import { forecastRevenue, calcGrowthRates } from '../utils/ml'
import { t } from '../utils/i18n'

// ── Data — Nigerian market (amounts in NGN) ──────────────
const MONTHLY = [
  { month: 'Jan', revenue: 1840000,  expenses: 920000,  profit: 920000  },
  { month: 'Feb', revenue: 2350000,  expenses: 1050000, profit: 1300000 },
  { month: 'Mar', revenue: 1960000,  expenses: 980000,  profit: 980000  },
  { month: 'Apr', revenue: 2810000,  expenses: 1200000, profit: 1610000 },
  { month: 'May', revenue: 3280000,  expenses: 1420000, profit: 1860000 },
  { month: 'Jun', revenue: 2910000,  expenses: 1310000, profit: 1600000 },
  { month: 'Jul', revenue: 3770000,  expenses: 1540000, profit: 2230000 },
  { month: 'Aug', revenue: 4260000,  expenses: 1720000, profit: 2540000 },
  { month: 'Sep', revenue: 3610000,  expenses: 1580000, profit: 2030000 },
  { month: 'Oct', revenue: 4630000,  expenses: 1860000, profit: 2770000 },
  { month: 'Nov', revenue: 4420000,  expenses: 1790000, profit: 2630000 },
  { month: 'Dec', revenue: 5280000,  expenses: 2010000, profit: 3270000 },
]

const SOURCES_KEYS = [
  { key: 'SME Subscriptions',    value: 45, color: '#6366f1' },
  { key: 'API Usage',            value: 25, color: '#10b981' },
  { key: 'Enterprise Licenses',  value: 18, color: '#f59e0b' },
  { key: 'Govt / NGO Contracts', value: 12, color: '#8b5cf6' },
]

const TRANSACTIONS = [
  { id: 'TXN-001', date: '2025-06-28', client: 'Zenith Bank Plc',         plan: 'Enterprise', amount: 620000, status: 'paid'    },
  { id: 'TXN-002', date: '2025-06-26', client: 'Konga Commerce Ltd',      plan: 'Pro',        amount: 150000, status: 'paid'    },
  { id: 'TXN-003', date: '2025-06-24', client: 'NNPC Upstream Ltd',       plan: 'Enterprise', amount: 980000, status: 'paid'    },
  { id: 'TXN-004', date: '2025-06-22', client: 'Flutterwave Inc',         plan: 'Pro',        amount: 150000, status: 'pending' },
  { id: 'TXN-005', date: '2025-06-20', client: 'Andela Nigeria',          plan: 'Starter',    amount: 45000,  status: 'paid'    },
  { id: 'TXN-006', date: '2025-06-18', client: 'MTN Nigeria Comms',       plan: 'Enterprise', amount: 620000, status: 'paid'    },
  { id: 'TXN-007', date: '2025-06-15', client: 'Paystack (Stripe)',       plan: 'Pro',        amount: 150000, status: 'failed'  },
  { id: 'TXN-008', date: '2025-06-12', client: 'Access Bank Plc',         plan: 'Enterprise', amount: 980000, status: 'paid'    },
  { id: 'TXN-009', date: '2025-06-10', client: 'Interswitch Group',       plan: 'Starter',    amount: 45000,  status: 'pending' },
  { id: 'TXN-010', date: '2025-06-08', client: 'TechPoint Africa',        plan: 'Pro',        amount: 150000, status: 'paid'    },
]

const STATUS_CFG = {
  paid:    { color: '#34d399', bg: 'rgba(52,211,153,0.12)',  border: 'rgba(52,211,153,0.2)'  },
  pending: { color: '#fbbf24', bg: 'rgba(251,191,36,0.12)',  border: 'rgba(251,191,36,0.2)'  },
  failed:  { color: '#f87171', bg: 'rgba(248,113,113,0.12)', border: 'rgba(248,113,113,0.2)' },
}

const fmt = (n) => '₦' + Number(n).toLocaleString('en-NG')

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
    [tx.id, tx.date, tx.client, tx.plan, `NGN ${tx.amount}`, tx.status].join(',')
  )
  const csv = [headers.join(','), ...rows].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url  = URL.createObjectURL(blob)
  const a    = document.createElement('a')
  a.href     = url
  a.download = `neuralops-revenue-ngn-${new Date().toISOString().slice(0,10)}.csv`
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
          <h2 style={{ color: '#f1f5f9', fontSize: 18, fontWeight: 700, margin: 0 }}>{t('addInvoice')}</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#475569', cursor: 'pointer', fontSize: 20, lineHeight: 1 }}>✕</button>
        </div>
        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label style={LBL}>{t('client')} *</label>
            <input value={form.client} onChange={e => set('client', e.target.value)} placeholder="e.g. Zenith Bank" style={FIELD} required />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={LBL}>{t('plan')}</label>
              <select value={form.plan} onChange={e => set('plan', e.target.value)} style={{ ...FIELD, background: '#0d1424', cursor: 'pointer' }}>
                {['Starter', 'Pro', 'Enterprise'].map(p => <option key={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label style={LBL}>{t('status')}</label>
              <select value={form.status} onChange={e => set('status', e.target.value)} style={{ ...FIELD, background: '#0d1424', cursor: 'pointer' }}>
                <option value="paid">{t('paid')}</option>
                <option value="pending">{t('pending')}</option>
                <option value="failed">{t('failed')}</option>
              </select>
            </div>
          </div>
          <div>
            <label style={LBL}>{t('amount')} (NGN ₦) *</label>
            <input type="number" min="1" value={form.amount} onChange={e => set('amount', e.target.value)} placeholder="e.g. 150000" style={FIELD} required />
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            <button type="button" onClick={onClose} className="btn-secondary" style={{ flex: 1 }}>Cancel</button>
            <button type="submit" className="btn-primary" style={{ flex: 1 }}>{t('addInvoice')}</button>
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
  const [showForecast, setShowForecast] = useState(false)
  const [, forceUpdate] = useState(0)

  // Re-render when language changes
  useEffect(() => {
    const handler = () => forceUpdate(n => n + 1)
    window.addEventListener('neuralops_lang_change', handler)
    return () => window.removeEventListener('neuralops_lang_change', handler)
  }, [])

  // Build SOURCES with translated names on every render
  const SOURCES = SOURCES_KEYS.map(s => ({ ...s, name: s.key }))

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

  // ML Revenue Forecast
  const revForecast   = useMemo(() => forecastRevenue(MONTHLY, 'revenue', 3), [])
  const growthData    = useMemo(() => calcGrowthRates(MONTHLY, 'revenue'), [])

  const filteredTx = transactions.filter(tx => {
    const matchSearch = tx.client.toLowerCase().includes(search.toLowerCase()) || tx.id.toLowerCase().includes(search.toLowerCase())
    const matchFilter = filter === 'all' || tx.status === filter
    return matchSearch && matchFilter
  })

  // Build forecast chart data (history + predictions)
  const forecastChartData = useMemo(() => [
    ...MONTHLY.map(m => ({ ...m, forecast: null })),
    ...revForecast.map((f, i) => ({
      month:    `F${i+1}`,
      revenue:  null,
      expenses: null,
      profit:   null,
      forecast: f.value,
      lower:    f.lower,
      upper:    f.upper,
    })),
  ], [revForecast])

  return (
    <div className="space-y-6 animate-in">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="page-title">{t('revTitle')}</h1>
          <p className="text-sm text-slate-500 mt-1">{t('revSub')}</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={() => setShowForecast(v => !v)} className="btn-secondary text-xs py-1.5 px-3" style={{ color: showForecast ? '#a5b4fc' : undefined }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" style={{ display: 'inline', marginRight: 5, verticalAlign: 'middle' }}><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
            {t('mlForecast')}
          </button>
          <button onClick={() => exportCSV(transactions)} className="btn-secondary text-xs py-1.5 px-3">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'inline', marginRight: 5, verticalAlign: 'middle' }}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            {t('exportCSV')}
          </button>
          <button onClick={() => setShowModal(true)} className="btn-primary text-xs py-1.5 px-3">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" style={{ display: 'inline', marginRight: 5, verticalAlign: 'middle' }}><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            {t('addInvoice')}
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPI label={t('totalRevenue')}  value={fmt(totalRevenue)}  change={`18.4% ${t('vsLastYear')}`} positive accent="#6366f1" />
        <KPI label={t('netProfit')}     value={fmt(totalProfit)}   change={`22.1% ${t('vsLastYear')}`} positive accent="#10b981" />
        <KPI label={t('totalExpenses')} value={fmt(totalExpenses)} change={`9.2% ${t('vsLastYear')}`}  positive={false} accent="#f87171" />
        <KPI label={t('profitMargin')}  value={`${margin}%`}       change={`2.8pp ${t('vsLastYear')}`} positive accent="#8b5cf6" />
      </div>

      {/* ML Revenue Forecast Panel */}
      {showForecast && (
        <div className="bento p-6">
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
            <div>
              <h2 className="card-title">{t('mlForecast')}</h2>
              <p style={{ color: '#475569', fontSize: 12, marginTop: 2 }}>Ensemble model: Linear Regression + Holt Smoothing · next 3 periods</p>
            </div>
            <div style={{ display: 'flex', gap: 12, fontSize: 12 }}>
              {[['#6366f1', t('totalRevenue')],['#f59e0b', t('mlForecast')]].map(([c,l]) => (
                <span key={l} style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#64748b' }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: c, display: 'inline-block' }}/>{l}
                </span>
              ))}
            </div>
          </div>
          <div style={{ height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={forecastChartData} margin={{ top: 8, right: 4, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="gRevF" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity={0.25}/><stop offset="100%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="gForeF" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.2}/><stop offset="100%" stopColor="#f59e0b" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false}/>
                <XAxis dataKey="month" stroke="#334155" fontSize={10} tickLine={false} axisLine={false} tick={{ fill: '#475569' }}/>
                <YAxis stroke="#334155" fontSize={10} tickLine={false} axisLine={false} tick={{ fill: '#475569' }} tickFormatter={v => v ? '₦' + (v/1000000).toFixed(1) + 'M' : ''}/>
                <Tooltip content={<DarkTooltip />} cursor={{ stroke: 'rgba(99,102,241,0.2)', strokeWidth: 1 }}/>
                <Area type="monotone" dataKey="revenue"  stroke="#6366f1" strokeWidth={2} fill="url(#gRevF)"  dot={false} activeDot={{ r: 4 }} name={t('totalRevenue')}/>
                <Area type="monotone" dataKey="forecast" stroke="#f59e0b" strokeWidth={2} fill="url(#gForeF)" dot={{ r: 3, fill: '#f59e0b' }} strokeDasharray="5 3" name={t('mlForecast')}/>
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginTop: 16 }}>
            {revForecast.map(f => (
              <div key={f.step} style={{ textAlign: 'center', padding: '10px 8px', background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.15)', borderRadius: 10 }}>
                <p style={{ color: '#64748b', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', margin: '0 0 4px' }}>Period +{f.step}</p>
                <p style={{ color: '#f1f5f9', fontSize: 18, fontWeight: 800, margin: 0 }}>{fmt(f.value)}</p>
                <p style={{ color: '#475569', fontSize: 10, margin: '2px 0 0' }}>{fmt(f.lower)}–{fmt(f.upper)}</p>
                <p style={{ color: '#f59e0b', fontSize: 10, fontWeight: 600, margin: '2px 0 0' }}>{f.confidence}% conf.</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Revenue chart + Sources */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">        {/* Area chart */}
        <div className="bento p-6 lg:col-span-2">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
            <div>
              <h2 className="card-title">{t('revVsExp')}</h2>
              <p style={{ color: '#475569', fontSize: 12, marginTop: 2 }}>{t('monthlyBreakdown')}</p>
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
                <YAxis stroke="#334155" fontSize={11} tickLine={false} axisLine={false} tick={{ fill: '#475569' }} tickFormatter={v => '₦' + (v/1000000).toFixed(1) + 'M'}/>
                <Tooltip content={<DarkTooltip />} cursor={{ stroke: 'rgba(99,102,241,0.2)', strokeWidth: 1 }}/>
                <Area type="monotone" dataKey="revenue"  stroke="#6366f1" strokeWidth={2} fill="url(#gRev)" dot={false} activeDot={{ r: 4, fill: '#6366f1', stroke: '#0d1830', strokeWidth: 2 }} name={t('totalRevenue')}/>
                <Area type="monotone" dataKey="expenses" stroke="#f87171" strokeWidth={2} fill="url(#gExp)" dot={false} activeDot={{ r: 4, fill: '#f87171', stroke: '#0d1830', strokeWidth: 2 }} name={t('totalExpenses')}/>
                <Area type="monotone" dataKey="profit"   stroke="#10b981" strokeWidth={2} fill="url(#gPro)" dot={false} activeDot={{ r: 4, fill: '#10b981', stroke: '#0d1830', strokeWidth: 2 }} name={t('netProfit')}/>
              </AreaChart>
            </ResponsiveContainer>
          </div>
          {/* Legend */}
          <div style={{ display: 'flex', gap: 20, marginTop: 12 }}>
            {[[t('totalRevenue'),'#6366f1'],[t('totalExpenses'),'#f87171'],[t('netProfit'),'#10b981']].map(([l,c]) => (
              <span key={l} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#64748b' }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: c, display: 'inline-block' }}/>
                {l}
              </span>
            ))}
          </div>
        </div>

        {/* Revenue sources donut */}
        <div className="bento p-6">
          <h2 className="card-title mb-4">{t('revSources')}</h2>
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
        <h2 className="card-title mb-5">{t('monthlyProfit')}</h2>
        <div style={{ height: 200 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={MONTHLY} barCategoryGap="35%">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false}/>
              <XAxis dataKey="month" stroke="#334155" fontSize={11} tickLine={false} axisLine={false} tick={{ fill: '#475569' }}/>
              <YAxis stroke="#334155" fontSize={11} tickLine={false} axisLine={false} tick={{ fill: '#475569' }} tickFormatter={v => '₦' + (v/1000000).toFixed(1) + 'M'}/>
              <Tooltip content={<DarkTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }}/>
              <Bar dataKey="profit" name={t('netProfit')} radius={[6,6,0,0]}>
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
          <h2 className="card-title">{t('recentTx')}</h2>
          <div style={{ display: 'flex', gap: 10 }}>
            <div style={{ position: 'relative' }}>
              <svg style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              <input type="search" placeholder="Search…" value={search} onChange={e => setSearch(e.target.value)}
                style={{ paddingLeft: 30, paddingRight: 12, paddingTop: 7, paddingBottom: 7, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, color: '#e2e8f0', fontSize: 13, outline: 'none', width: 180 }}/>
            </div>
            <select value={filter} onChange={e => setFilter(e.target.value)}
              style={{ padding: '7px 12px', background: '#0d1424', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, color: '#e2e8f0', fontSize: 13, outline: 'none', cursor: 'pointer' }}>
              <option value="all">{t('allStatus')}</option>
              <option value="paid">{t('paid')}</option>
              <option value="pending">{t('pending')}</option>
              <option value="failed">{t('failed')}</option>
            </select>
          </div>
        </div>

        <div style={{ overflowX: 'auto', marginTop: 16 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                {[t('txId'), t('date'), t('client'), t('plan'), t('amount'), t('status')].map(h => (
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
                      <span style={{ padding: '3px 10px', borderRadius: 999, fontSize: 11, fontWeight: 600, background: s.bg, color: s.color, border: `1px solid ${s.border}`, textTransform: 'capitalize' }}>{t(tx.status)}</span>
                    </td>
                  </tr>
                )
              })}
              {filteredTx.length === 0 && (
                <tr><td colSpan={6} style={{ padding: 32, textAlign: 'center', color: '#334155', fontSize: 14 }}>{t('noTx')}</td></tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer summary */}
        <div style={{ padding: '14px 24px', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ color: '#475569', fontSize: 12 }}>{filteredTx.length} {filteredTx.length !== 1 ? t('recentTx') : t('txId')}</span>
          <span style={{ color: '#e2e8f0', fontSize: 13, fontWeight: 700 }}>
            Total: {fmt(filteredTx.reduce((s, tx) => s + tx.amount, 0))}
          </span>
        </div>
      </div>

      {showModal && <InvoiceModal onClose={() => setShowModal(false)} onAdd={addTransaction} />}
    </div>
  )
}
