import React, { useState, useEffect, useMemo } from 'react'
import StatsCard from '../components/StatsCard'
import AgentStatusCard from '../components/AgentStatusCard'
import ActivityChart from '../components/ActivityChart'
import RecentTasks from '../components/RecentTasks'
import SkeletonDashboard from '../components/SkeletonCard'
import MLInsights from '../components/MLInsights'
import { t } from '../utils/i18n'
import { fleetStats } from '../utils/ml'

const LIVE_AGENTS = [
  { id: 1, name: 'Customer Support Agent', status: 'active',   tasks: 1247, rate: 98.5, uptime: '99.8%', lastActive: '2 min ago'   },
  { id: 2, name: 'Data Analysis Agent',    status: 'active',   tasks: 856,  rate: 96.2, uptime: '98.5%', lastActive: '5 min ago'   },
  { id: 3, name: 'Content Generator',      status: 'warning',  tasks: 423,  rate: 94.8, uptime: '95.2%', lastActive: '12 min ago'  },
  { id: 4, name: 'Email Automation',       status: 'inactive', tasks: 0,    rate: 0,    uptime: '0%',    lastActive: '2 hours ago' },
]

const BotIcon    = (p) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="3"/><path d="M8 21v-1a4 4 0 0 1 8 0v1"/><path d="M16 11a4 4 0 0 1 4 4v1"/><path d="M8 11a4 4 0 0 0-4 4v1"/></svg>
const CheckIcon  = (p) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
const TrendIcon  = (p) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
const ZapIcon    = (p) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>

// Mini sparkline for the bento hero tile
const Sparkline = () => (
  <svg viewBox="0 0 120 40" className="w-full h-10 opacity-40" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="spGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#6366f1" stopOpacity="0.4"/>
        <stop offset="100%" stopColor="#6366f1" stopOpacity="0"/>
      </linearGradient>
    </defs>
    <path d="M0,35 L17,28 L34,32 L51,18 L68,22 L85,10 L102,15 L120,8 L120,40 L0,40 Z" fill="url(#spGrad)"/>
    <path d="M0,35 L17,28 L34,32 L51,18 L68,22 L85,10 L102,15 L120,8" fill="none" stroke="#6366f1" strokeWidth="1.5"/>
  </svg>
)

export default function Dashboard() {
  const [loading, setLoading] = useState(true)
  const [, forceUpdate] = useState(0)

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1200)
    return () => clearTimeout(timer)
  }, [])

  // Re-render on language change so stats titles update
  useEffect(() => {
    const handler = () => forceUpdate(n => n + 1)
    window.addEventListener('neuralops_lang_change', handler)
    return () => window.removeEventListener('neuralops_lang_change', handler)
  }, [])

  const fleet = useMemo(() => fleetStats(LIVE_AGENTS), [])

  const stats = [
    { title: t('activeAgents'),   value: String(fleet.activeCount ?? 12), change: '+2.5%',  changeType: 'positive', icon: BotIcon,   color: 'blue'   },
    { title: t('tasksCompleted'), value: (fleet.totalTasks ?? 1247).toLocaleString(), change: '+12.3%', changeType: 'positive', icon: CheckIcon, color: 'green'  },
    { title: t('successRate'),    value: `${fleet.avgRate ?? 98.2}%`, change: '+0.8%',  changeType: 'positive', icon: TrendIcon, color: 'purple' },
    { title: t('avgResponse'),    value: '1.2s',  change: '-0.3s',  changeType: 'positive', icon: ZapIcon,   color: 'orange' },
  ]

  if (loading) return <SkeletonDashboard />

  return (
    <div className="space-y-5 animate-in">
      {/* Page header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="text-sm text-slate-500 mt-1">{t('welcome')}</p>
        </div>
        <div className="hidden sm:flex items-center gap-2 text-xs text-slate-600 mt-1">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          <span>Updated just now</span>
        </div>
      </div>

      {/* ── Bento grid ─────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, i) => <StatsCard key={i} {...s} />)}
      </div>
      {/* ── Main bento row ─────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">

        {/* Hero tile — activity chart (spans 8 cols) */}
        <div className="lg:col-span-8 bento p-6">
          <div className="flex items-center justify-between mb-1">
            <div>
              <h2 className="card-title">Activity Overview</h2>
              <p className="text-xs text-slate-600 mt-0.5">Task throughput across all agents</p>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-600">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-indigo-500 inline-block" aria-hidden="true"/>Total
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" aria-hidden="true"/>Successful
              </span>
            </div>
          </div>
          <ActivityChart />
        </div>

        {/* Recent tasks (spans 4 cols) */}
        <div className="lg:col-span-4">
          <RecentTasks />
        </div>
      </div>

      {/* ── Bottom bento row ───────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">

        {/* Agent status (spans 8) */}
        <div className="lg:col-span-8">
          <AgentStatusCard />
        </div>

        {/* Quick stats tile (spans 4) */}
        <div className="lg:col-span-4 bento p-6 flex flex-col justify-between">
          <div>
            <h2 className="card-title mb-1">System Health</h2>
            <p className="text-xs text-slate-600">Real-time infrastructure status</p>
          </div>

          <div className="space-y-3 mt-5">
            {[
              { label: 'API Latency',   value: '42ms',  pct: 88, color: '#34d399' },
              { label: 'Memory Usage',  value: '61%',   pct: 61, color: '#818cf8' },
              { label: 'CPU Load',      value: '34%',   pct: 34, color: '#fbbf24' },
              { label: 'Queue Depth',   value: '7',     pct: 14, color: '#34d399' },
            ].map(({ label, value, pct, color }) => (
              <div key={label}>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-slate-500">{label}</span>
                  <span className="font-semibold text-slate-300">{value}</span>
                </div>
                <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
                  <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: color, boxShadow: `0 0 8px ${color}60` }} />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 pt-4 border-t border-white/[0.06]">
            <Sparkline />
            <p className="text-[10px] text-slate-600 mt-1 text-center uppercase tracking-widest">7-day throughput</p>
          </div>
        </div>
      </div>

      {/* ── ML Intelligence Layer ──────────────────────────── */}
      <MLInsights />
    </div>
  )
}
