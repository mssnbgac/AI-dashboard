import React, { useMemo, useState } from 'react'
import {
  AreaChart, Area, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceDot,
} from 'recharts'
import {
  engineerFeatures, forecast, forecastAdam, detectChartAnomalies, detectAgentAnomalies,
  scoreAgent, gradeAgent, clusterAgents, predictRisk, classifyRisk,
  benchmarkAgents, fleetStats, trainNeuralScorer, neuralScoreAgent,
  adamOptimize,
} from '../utils/ml'

const HISTORY = [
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
  const future    = useMemo(() => forecast(HISTORY, 'tasks', 4), [])
  const anomalies = useMemo(() => detectChartAnomalies(HISTORY, 'tasks'), [])
  const chartData = [
    ...anomalies.map(d => ({ ...d, type: 'actual' })),
    ...future.map((f, i) => ({ name: `F${i + 1}`, tasks: null, forecast: f.value, lower: f.lower, upper: f.upper, type: 'forecast' })),
  ]
  return (
    <div className="bento p-6">
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
        <div>
          <h2 className="card-title">Task Volume Forecast</h2>
          <p style={{ color: '#475569', fontSize: 12, marginTop: 2 }}>Ensemble: Linear Regression + Holt Smoothing</p>
        </div>
        <div style={{ display: 'flex', gap: 12, fontSize: 12 }}>
          {[['#6366f1','Actual'],['#f59e0b','Forecast'],['#f87171','Anomaly']].map(([c,l]) => (
            <span key={l} style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#64748b' }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: c, display: 'inline-block' }}/>{l}
            </span>
          ))}
        </div>
      </div>
      <div style={{ height: 220 }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 8, right: 4, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="gActual" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6366f1" stopOpacity={0.25}/><stop offset="100%" stopColor="#6366f1" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="gForecast" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.2}/><stop offset="100%" stopColor="#f59e0b" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false}/>
            <XAxis dataKey="name" stroke="#334155" fontSize={10} tickLine={false} axisLine={false} tick={{ fill: '#475569' }}/>
            <YAxis stroke="#334155" fontSize={10} tickLine={false} axisLine={false} tick={{ fill: '#475569' }}/>
            <Tooltip content={<DarkTooltip />} cursor={{ stroke: 'rgba(99,102,241,0.2)', strokeWidth: 1 }}/>
            <Area type="monotone" dataKey="tasks"    stroke="#6366f1" strokeWidth={2} fill="url(#gActual)"   dot={false} activeDot={{ r: 4 }} name="Actual"/>
            <Area type="monotone" dataKey="forecast" stroke="#f59e0b" strokeWidth={2} fill="url(#gForecast)" dot={{ r: 3, fill: '#f59e0b' }} strokeDasharray="5 3" name="Forecast"/>
            {anomalies.filter(d => d.anomaly?.isAnomaly).map((d, i) => (
              <ReferenceDot key={i} x={d.name} y={d.tasks} r={6} fill="#f87171" stroke="#090e1a" strokeWidth={2}/>
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginTop: 16 }}>
        {future.map(f => (
          <div key={f.step} style={{ textAlign: 'center', padding: '10px 8px', background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.15)', borderRadius: 10 }}>
            <p style={{ color: '#64748b', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', margin: '0 0 4px' }}>+{f.step}</p>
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
    AGENTS.map(a => { const score = scoreAgent(a); return { ...a, score, grade: gradeAgent(score) } })
          .sort((a, b) => b.score - a.score)
  , [])
  return (
    <div className="bento p-6">
      <div style={{ marginBottom: 16 }}>
        <h2 className="card-title">Agent Performance Index</h2>
        <p style={{ color: '#475569', fontSize: 12, marginTop: 2 }}>Weighted: success (40%) · tasks (25%) · uptime (25%) · recency (10%)</p>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {scored.map((agent, i) => (
          <div key={agent.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12 }}>
            <span style={{ color: '#334155', fontSize: 12, fontWeight: 700, width: 16, flexShrink: 0 }}>#{i + 1}</span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ color: '#e2e8f0', fontSize: 13, fontWeight: 600, margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{agent.name}</p>
              <p style={{ color: '#475569', fontSize: 11, margin: '2px 0 0' }}>{agent.grade.label}</p>
            </div>
            <div style={{ width: 100, flexShrink: 0 }}>
              <div style={{ height: 6, background: 'rgba(255,255,255,0.06)', borderRadius: 999, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${agent.score}%`, background: agent.grade.color, borderRadius: 999, boxShadow: `0 0 8px ${agent.grade.color}60`, transition: 'width 800ms ease' }}/>
              </div>
            </div>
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
  const avgMomentum = features.reduce((s, f) => s + f.momentum, 0) / features.length
  const lastMA3     = features[features.length - 1]?.ma3 || 0
  const trendDir    = avgMomentum > 0 ? 'accelerating' : 'decelerating'
  return (
    <div className="bento p-6">
      <div style={{ marginBottom: 16 }}>
        <h2 className="card-title">Anomaly Detection & Signals</h2>
        <p style={{ color: '#475569', fontSize: 12, marginTop: 2 }}>Z-score + IQR ensemble · flags only when both methods agree</p>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 16 }}>
        {[
          { label: '3-Period MA', value: lastMA3,                unit: 'tasks', color: '#818cf8' },
          { label: 'Momentum',   value: avgMomentum.toFixed(1), unit: 'Δ/wk',  color: avgMomentum > 0 ? '#34d399' : '#f87171' },
          { label: 'Trend',      value: trendDir,               unit: '',       color: avgMomentum > 0 ? '#34d399' : '#fbbf24' },
        ].map(({ label, value, unit, color }) => (
          <div key={label} style={{ padding: '10px 12px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 10, textAlign: 'center' }}>
            <p style={{ color: '#475569', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', margin: '0 0 4px' }}>{label}</p>
            <p style={{ color, fontSize: 15, fontWeight: 800, margin: 0 }}>{value} <span style={{ fontSize: 10, fontWeight: 400, color: '#475569' }}>{unit}</span></p>
          </div>
        ))}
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
  )
}

// ── D. Clustering Panel ───────────────────────────────────
function ClusterPanel() {
  const clustered = useMemo(() => clusterAgents(AGENTS, 3), [])
  const groups    = useMemo(() => {
    const map = {}
    clustered.forEach(a => {
      if (!map[a.cluster]) map[a.cluster] = { label: a.clusterLabel, color: a.clusterColor, agents: [] }
      map[a.cluster].agents.push(a)
    })
    return Object.values(map)
  }, [clustered])

  return (
    <div className="bento p-6">
      <div style={{ marginBottom: 16 }}>
        <h2 className="card-title">Agent Clustering</h2>
        <p style={{ color: '#475569', fontSize: 12, marginTop: 2 }}>K-Means (k=3) on success rate · task volume · uptime</p>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {groups.map((group, gi) => (
          <div key={gi} style={{ padding: '14px 16px', background: 'rgba(255,255,255,0.03)', border: `1px solid ${group.color}25`, borderRadius: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: group.color, boxShadow: `0 0 8px ${group.color}80`, flexShrink: 0 }}/>
              <span style={{ color: group.color, fontSize: 13, fontWeight: 700 }}>{group.label}</span>
              <span style={{ marginLeft: 'auto', color: '#475569', fontSize: 11 }}>{group.agents.length} agent{group.agents.length !== 1 ? 's' : ''}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {group.agents.map(a => {
                const score = scoreAgent(a)
                const grade = gradeAgent(score)
                return (
                  <div key={a.id} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ color: '#94a3b8', fontSize: 12, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.name}</span>
                    <span style={{ color: grade.color, fontSize: 11, fontWeight: 700, minWidth: 28, textAlign: 'right' }}>{score}</span>
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── E. Risk Panel ─────────────────────────────────────────
function RiskPanel() {
  const risks = useMemo(() =>
    AGENTS.map(a => {
      const score = predictRisk(a, HISTORY)
      const cls   = classifyRisk(score)
      return { ...a, riskScore: score, ...cls }
    }).sort((a, b) => b.riskScore - a.riskScore)
  , [])

  return (
    <div className="bento p-6">
      <div style={{ marginBottom: 16 }}>
        <h2 className="card-title">Risk & Churn Prediction</h2>
        <p style={{ color: '#475569', fontSize: 12, marginTop: 2 }}>Logistic-style model · success rate · uptime · recency · trend</p>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {risks.map(agent => (
          <div key={agent.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', background: agent.bg, border: `1px solid ${agent.border}`, borderRadius: 12 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ color: '#e2e8f0', fontSize: 13, fontWeight: 600, margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{agent.name}</p>
              <p style={{ color: '#475569', fontSize: 11, margin: '2px 0 0' }}>Risk: {agent.level}</p>
            </div>
            <div style={{ width: 80, flexShrink: 0 }}>
              <div style={{ height: 5, background: 'rgba(255,255,255,0.06)', borderRadius: 999, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${agent.riskScore}%`, background: agent.color, borderRadius: 999, transition: 'width 800ms ease' }}/>
              </div>
            </div>
            <span style={{ color: agent.color, fontSize: 14, fontWeight: 800, minWidth: 32, textAlign: 'right', flexShrink: 0 }}>{agent.riskScore}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── F. Fleet Stats ────────────────────────────────────────
function FleetStatsPanel() {
  const stats = useMemo(() => fleetStats(AGENTS), [])
  const items = [
    { label: 'Avg Score',    value: stats.avgScore,      unit: '/100',  color: '#818cf8' },
    { label: 'Avg Rate',     value: `${stats.avgRate}%`, unit: '',      color: '#34d399' },
    { label: 'Total Tasks',  value: stats.totalTasks?.toLocaleString(), unit: '', color: '#6366f1' },
    { label: 'Active',       value: stats.activeCount,   unit: ' agents', color: '#10b981' },
    { label: 'Critical',     value: stats.criticalCount, unit: ' agents', color: '#f87171' },
    { label: 'Score Std Dev',value: stats.stdScore,      unit: '',      color: '#fbbf24' },
  ]
  return (
    <div className="bento p-6">
      <div style={{ marginBottom: 16 }}>
        <h2 className="card-title">Fleet Statistics</h2>
        <p style={{ color: '#475569', fontSize: 12, marginTop: 2 }}>Aggregate metrics across all agents</p>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
        {items.map(({ label, value, unit, color }) => (
          <div key={label} style={{ padding: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 10, textAlign: 'center' }}>
            <p style={{ color: '#475569', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', margin: '0 0 6px', letterSpacing: '0.08em' }}>{label}</p>
            <p style={{ color, fontSize: 20, fontWeight: 800, margin: 0 }}>{value}<span style={{ fontSize: 11, fontWeight: 400, color: '#475569' }}>{unit}</span></p>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── D. Adam Optimizer Panel ───────────────────────────────
function AdamPanel() {
  // ── 1. Adam-tuned vs fixed-weight forecast comparison ──
  const fixedForecast = useMemo(() => forecast(HISTORY, 'tasks', 4), [])
  const adamForecast  = useMemo(() => forecastAdam(HISTORY, 'tasks', 4, { epochs: 400, lr: 0.05 }), [])

  const comparisonData = useMemo(() => {
    const base = HISTORY.map(d => ({ name: d.name, actual: d.tasks, fixed: null, adam: null }))
    fixedForecast.forEach((f, i) => { base.push({ name: `F${i+1}`, actual: null, fixed: f.value, adam: adamForecast[i]?.value ?? null }) })
    return base
  }, [fixedForecast, adamForecast])

  // ── 2. Adam loss convergence on a simple demo problem ──
  // Minimise f(w) = (w - 3.7)² — a convex bowl, optimal at w=3.7
  const convergenceData = useMemo(() => {
    const { lossHistory } = adamOptimize([0.0], (params) => {
      const w    = params[0]
      const loss = (w - 3.7) ** 2
      const grad = [2 * (w - 3.7)]
      return { loss, grads: grad }
    }, { epochs: 80, lr: 0.1 })
    return lossHistory.map((loss, i) => ({ step: i + 1, loss: +loss.toFixed(6) }))
  }, [])

  // ── 3. Neural scorer vs formula scorer ──
  const neuralModel = useMemo(() => trainNeuralScorer(AGENTS, { epochs: 600, lr: 0.02 }), [])
  const scorerComparison = useMemo(() =>
    AGENTS.map(a => ({
      name:        a.name.split(' ').slice(0, 2).join(' '),
      formula:     scoreAgent(a),
      neural:      neuralScoreAgent(a, neuralModel),
    }))
  , [neuralModel])

  const blendWeight = adamForecast[0]?.blendWeight ?? null

  return (
    <div className="space-y-5">

      {/* Header card — what Adam is */}
      <div className="bento p-6">
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 240 }}>
            <h2 className="card-title" style={{ marginBottom: 8 }}>Adam Optimizer</h2>
            <p style={{ color: '#94a3b8', fontSize: 13, lineHeight: 1.7, margin: 0 }}>
              <strong style={{ color: '#e2e8f0' }}>Adam</strong> (Adaptive Moment Estimation, Kingma &amp; Ba 2014) is the
              industry-standard first-order gradient optimizer. It combines <em>momentum</em> (1st moment) with
              <em> per-parameter adaptive learning rates</em> (2nd moment), making it robust to noisy gradients and
              sparse features.
            </p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, flexShrink: 0 }}>
            {[
              { label: 'Learning Rate α', value: '0.05',  color: '#818cf8' },
              { label: 'β₁ (momentum)',   value: '0.9',   color: '#34d399' },
              { label: 'β₂ (RMSProp)',    value: '0.999', color: '#f59e0b' },
              { label: 'ε (stability)',   value: '1e-8',  color: '#a78bfa' },
            ].map(({ label, value, color }) => (
              <div key={label} style={{ padding: '10px 14px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 10, textAlign: 'center' }}>
                <p style={{ color: '#475569', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', margin: '0 0 4px', letterSpacing: '0.08em' }}>{label}</p>
                <p style={{ color, fontSize: 15, fontWeight: 800, margin: 0, fontFamily: 'monospace' }}>{value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Update rule */}
        <div style={{ marginTop: 16, padding: '12px 16px', background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.15)', borderRadius: 12 }}>
          <p style={{ color: '#64748b', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', margin: '0 0 8px' }}>Update Rule</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {[
              'm_t = β₁·m_{t-1} + (1-β₁)·g_t',
              'v_t = β₂·v_{t-1} + (1-β₂)·g_t²',
              'm̂_t = m_t / (1 - β₁ᵗ)',
              'v̂_t = v_t / (1 - β₂ᵗ)',
              'θ_t = θ_{t-1} - α·m̂_t / (√v̂_t + ε)',
            ].map((eq, i) => (
              <span key={i} style={{ padding: '4px 10px', background: 'rgba(129,140,248,0.1)', border: '1px solid rgba(129,140,248,0.2)', borderRadius: 6, color: '#a5b4fc', fontSize: 11, fontFamily: 'monospace', whiteSpace: 'nowrap' }}>{eq}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Loss convergence */}
      <div className="bento p-6">
        <div style={{ marginBottom: 16 }}>
          <h2 className="card-title">Loss Convergence</h2>
          <p style={{ color: '#475569', fontSize: 12, marginTop: 2 }}>
            Adam minimising f(w) = (w − 3.7)² from w=0 — converges to optimal in ~{convergenceData.length} steps
          </p>
        </div>
        <div style={{ height: 200 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={convergenceData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false}/>
              <XAxis dataKey="step" stroke="#334155" fontSize={10} tickLine={false} axisLine={false} tick={{ fill: '#475569' }} label={{ value: 'Step', position: 'insideBottomRight', offset: -4, fill: '#334155', fontSize: 10 }}/>
              <YAxis stroke="#334155" fontSize={10} tickLine={false} axisLine={false} tick={{ fill: '#475569' }}/>
              <Tooltip
                contentStyle={{ background: 'rgba(13,20,48,0.97)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, fontSize: 12 }}
                labelStyle={{ color: '#64748b' }}
                itemStyle={{ color: '#a5b4fc' }}
              />
              <Line type="monotone" dataKey="loss" stroke="#818cf8" strokeWidth={2} dot={false} name="MSE Loss" activeDot={{ r: 4, fill: '#818cf8' }}/>
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div style={{ display: 'flex', gap: 16, marginTop: 12, flexWrap: 'wrap' }}>
          {[
            { label: 'Initial Loss', value: convergenceData[0]?.loss?.toFixed(4) ?? '—',  color: '#f87171' },
            { label: 'Final Loss',   value: convergenceData[convergenceData.length-1]?.loss?.toFixed(6) ?? '—', color: '#34d399' },
            { label: 'Steps',        value: convergenceData.length, color: '#818cf8' },
            { label: 'Reduction',    value: convergenceData[0]?.loss ? `${((1 - convergenceData[convergenceData.length-1].loss / convergenceData[0].loss) * 100).toFixed(1)}%` : '—', color: '#f59e0b' },
          ].map(({ label, value, color }) => (
            <div key={label} style={{ padding: '8px 14px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 8, textAlign: 'center', flex: 1, minWidth: 80 }}>
              <p style={{ color: '#475569', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', margin: '0 0 3px' }}>{label}</p>
              <p style={{ color, fontSize: 15, fontWeight: 800, margin: 0, fontFamily: 'monospace' }}>{value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Adam-tuned vs fixed forecast */}
      <div className="bento p-6">
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap', gap: 8 }}>
          <div>
            <h2 className="card-title">Adam-Tuned vs Fixed-Weight Forecast</h2>
            <p style={{ color: '#475569', fontSize: 12, marginTop: 2 }}>
              Adam learns the optimal LR/Holt blend weight via gradient descent on a validation split
              {blendWeight !== null && <span style={{ color: '#a5b4fc' }}> — learned LR weight: <strong>{(blendWeight * 100).toFixed(1)}%</strong></span>}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 12, fontSize: 12 }}>
            {[['#6366f1','Actual'],['#f59e0b','Fixed (r²)'],['#34d399','Adam-tuned']].map(([c,l]) => (
              <span key={l} style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#64748b' }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: c, display: 'inline-block' }}/>{l}
              </span>
            ))}
          </div>
        </div>
        <div style={{ height: 240 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={comparisonData} margin={{ top: 8, right: 4, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false}/>
              <XAxis dataKey="name" stroke="#334155" fontSize={10} tickLine={false} axisLine={false} tick={{ fill: '#475569' }}/>
              <YAxis stroke="#334155" fontSize={10} tickLine={false} axisLine={false} tick={{ fill: '#475569' }}/>
              <Tooltip
                contentStyle={{ background: 'rgba(13,20,48,0.97)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, fontSize: 12 }}
                labelStyle={{ color: '#64748b' }}
              />
              <Line type="monotone" dataKey="actual" stroke="#6366f1" strokeWidth={2} dot={false} name="Actual" connectNulls={false} activeDot={{ r: 4 }}/>
              <Line type="monotone" dataKey="fixed"  stroke="#f59e0b" strokeWidth={2} dot={{ r: 4, fill: '#f59e0b' }} strokeDasharray="5 3" name="Fixed (r²)" connectNulls={false}/>
              <Line type="monotone" dataKey="adam"   stroke="#34d399" strokeWidth={2} dot={{ r: 4, fill: '#34d399' }} strokeDasharray="4 2" name="Adam-tuned" connectNulls={false}/>
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginTop: 16 }}>
          {adamForecast.map(f => (
            <div key={f.step} style={{ textAlign: 'center', padding: '10px 8px', background: 'rgba(52,211,153,0.06)', border: '1px solid rgba(52,211,153,0.15)', borderRadius: 10 }}>
              <p style={{ color: '#64748b', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', margin: '0 0 4px' }}>Period +{f.step}</p>
              <p style={{ color: '#f1f5f9', fontSize: 18, fontWeight: 800, margin: 0 }}>{f.value}</p>
              <p style={{ color: '#475569', fontSize: 10, margin: '2px 0 0' }}>{f.lower}–{f.upper}</p>
              <p style={{ color: '#34d399', fontSize: 10, fontWeight: 600, margin: '2px 0 0' }}>{f.confidence}% conf.</p>
            </div>
          ))}
        </div>
      </div>

      {/* Neural scorer vs formula */}
      <div className="bento p-6">
        <div style={{ marginBottom: 16 }}>
          <h2 className="card-title">Neural Scorer vs Formula Scorer</h2>
          <p style={{ color: '#475569', fontSize: 12, marginTop: 2 }}>
            2-layer network (4→8→1, ReLU+Sigmoid) trained with Adam · {neuralModel.lossHistory.length} epochs · Xavier init
          </p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {scorerComparison.map(({ name, formula, neural }) => {
            const diff    = neural - formula
            const diffCol = Math.abs(diff) <= 2 ? '#34d399' : diff > 0 ? '#818cf8' : '#fbbf24'
            return (
              <div key={name} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12 }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ color: '#e2e8f0', fontSize: 13, fontWeight: 600, margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{name}</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexShrink: 0 }}>
                  <div style={{ textAlign: 'center' }}>
                    <p style={{ color: '#475569', fontSize: 9, fontWeight: 700, textTransform: 'uppercase', margin: '0 0 2px' }}>Formula</p>
                    <p style={{ color: '#818cf8', fontSize: 16, fontWeight: 800, margin: 0 }}>{formula}</p>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <p style={{ color: '#475569', fontSize: 9, fontWeight: 700, textTransform: 'uppercase', margin: '0 0 2px' }}>Neural</p>
                    <p style={{ color: '#34d399', fontSize: 16, fontWeight: 800, margin: 0 }}>{neural}</p>
                  </div>
                  <div style={{ textAlign: 'center', minWidth: 40 }}>
                    <p style={{ color: '#475569', fontSize: 9, fontWeight: 700, textTransform: 'uppercase', margin: '0 0 2px' }}>Δ</p>
                    <p style={{ color: diffCol, fontSize: 14, fontWeight: 700, margin: 0 }}>{diff > 0 ? '+' : ''}{diff}</p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
        <div style={{ marginTop: 14, padding: '10px 14px', background: 'rgba(129,140,248,0.06)', border: '1px solid rgba(129,140,248,0.15)', borderRadius: 10 }}>
          <p style={{ color: '#64748b', fontSize: 12, margin: 0 }}>
            Final training loss: <strong style={{ color: '#a5b4fc', fontFamily: 'monospace' }}>{neuralModel.lossHistory[neuralModel.lossHistory.length - 1]?.toFixed(6) ?? '—'}</strong>
            &nbsp;·&nbsp; Network trained in <strong style={{ color: '#a5b4fc' }}>{neuralModel.lossHistory.length} epochs</strong>
            &nbsp;·&nbsp; Architecture: <strong style={{ color: '#a5b4fc' }}>4 → {neuralModel.hiddenSize} → 1</strong>
          </p>
        </div>
      </div>
    </div>
  )
}

// ── Main export ───────────────────────────────────────────
const TABS = ['Forecast', 'Scoring', 'Anomalies', 'Clustering', 'Risk', 'Fleet', 'Adam']

export default function MLInsights() {
  const [tab, setTab] = useState('Forecast')
  return (
    <div className="space-y-5">
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ color: '#f1f5f9', fontSize: 18, fontWeight: 700, margin: 0 }}>AI Intelligence Layer</h2>
          <p style={{ color: '#475569', fontSize: 13, marginTop: 4 }}>Feature engineering · Ensemble forecasting · Clustering · Risk prediction · Adam optimizer</p>
        </div>
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
          {TABS.map(t => (
            <button key={t} onClick={() => setTab(t)}
              style={{
                padding: '5px 12px', borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: 'pointer', transition: 'all 150ms',
                background: tab === t ? 'rgba(99,102,241,0.2)' : 'rgba(255,255,255,0.04)',
                color:      tab === t ? '#a5b4fc' : '#475569',
                border:     tab === t ? '1px solid rgba(99,102,241,0.3)' : '1px solid rgba(255,255,255,0.08)',
              }}
            >{t}</button>
          ))}
        </div>
      </div>

      {tab === 'Forecast'   && <ForecastPanel />}
      {tab === 'Scoring'    && <AgentScoringPanel />}
      {tab === 'Anomalies'  && <AnomalyPanel />}
      {tab === 'Clustering' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <ClusterPanel />
          <RiskPanel />
        </div>
      )}
      {tab === 'Risk'  && <RiskPanel />}
      {tab === 'Fleet' && <FleetStatsPanel />}
      {tab === 'Adam'  && <AdamPanel />}
    </div>
  )
}
