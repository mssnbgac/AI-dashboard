import React, { useState, useMemo } from 'react'
import EmptyState from '../components/EmptyState'
import { scoreAgent, gradeAgent, predictRisk, classifyRisk, clusterAgents } from '../utils/ml'

const INIT_AGENTS = [
  { id: 1, name: 'Customer Support Agent',   desc: 'Handles customer inquiries via WhatsApp, email & Hausa/Yoruba/Igbo voice channels.',   status: 'active',   type: 'Conversational', tasks: 1247, rate: 98.5, uptime: '99.8%', lastActive: '2 min ago',   avatar: 'CS' },
  { id: 2, name: 'USSD Transaction Agent',   desc: 'Processes mobile money, airtime top-up and bank transfers via USSD & SMS on 2G/3G.',    status: 'active',   type: 'Automation',     tasks: 856,  rate: 96.2, uptime: '98.5%', lastActive: '5 min ago',   avatar: 'UT' },
  { id: 3, name: 'SME Analytics Agent',      desc: 'Generates Naira P&L reports and stock-keeping insights for Lagos market traders.',        status: 'warning',  type: 'Analytical',     tasks: 423,  rate: 94.8, uptime: '95.2%', lastActive: '12 min ago',  avatar: 'SA' },
  { id: 4, name: 'Agritech Advisory Agent',  desc: 'Delivers crop-price alerts, weather forecasts and input-cost analysis for farmers.',      status: 'inactive', type: 'Conversational', tasks: 2156, rate: 99.1, uptime: '0%',    lastActive: '2 hours ago', avatar: 'AA' },
]

const statusCfg = {
  active:   { label: 'Active',   dotBg: '#34d399', dotGlow: 'rgba(52,211,153,0.8)',  bg: 'rgba(52,211,153,0.12)',  color: '#34d399', border: 'rgba(52,211,153,0.2)'  },
  warning:  { label: 'Warning',  dotBg: '#fbbf24', dotGlow: 'rgba(251,191,36,0.8)',  bg: 'rgba(251,191,36,0.12)',  color: '#fbbf24', border: 'rgba(251,191,36,0.2)'  },
  inactive: { label: 'Inactive', dotBg: '#475569', dotGlow: 'transparent',           bg: 'rgba(71,85,105,0.15)',   color: '#64748b', border: 'rgba(71,85,105,0.2)'   },
}
const avatarColors = ['#6366f1','#8b5cf6','#10b981','#f59e0b']
const overlay    = { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(4px)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }
const modalBox   = { background: '#0d1424', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 20, padding: 28, width: '100%', maxWidth: 480, boxShadow: '0 24px 64px rgba(0,0,0,0.7)', maxHeight: '90vh', overflowY: 'auto' }
const fieldStyle = { width: '100%', padding: '10px 14px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#e2e8f0', fontSize: 14, outline: 'none', boxSizing: 'border-box' }
const labelStyle = { display: 'block', color: '#64748b', fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }

function CreateModal({ onClose, onCreate }) {
  const [form, setForm] = useState({ name: '', type: 'Conversational', desc: '' })
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))
  const submit = (e) => {
    e.preventDefault()
    if (!form.name.trim()) return
    onCreate(form)
    onClose()
  }
  return (
    <div style={overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={modalBox}>
        <div className="flex items-center justify-between mb-6">
          <h2 style={{ color: '#f1f5f9', fontSize: 18, fontWeight: 700, margin: 0 }}>Create New Agent</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#475569', cursor: 'pointer', fontSize: 20, lineHeight: 1 }} aria-label="Close">&#x2715;</button>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label style={labelStyle}>Agent Name *</label>
            <input value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Sales Outreach Agent" style={fieldStyle} required autoFocus />
          </div>
          <div>
            <label style={labelStyle}>Agent Type</label>
            <select value={form.type} onChange={e => set('type', e.target.value)} style={{ ...fieldStyle, background: '#0d1424', cursor: 'pointer', colorScheme: 'dark' }}>
              {['Conversational','Analytical','Creative','Automation'].map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Description</label>
            <textarea value={form.desc} onChange={e => set('desc', e.target.value)} placeholder="What does this agent do?" rows={3} style={{ ...fieldStyle, resize: 'vertical' }} />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" className="btn-primary flex-1">Create Agent</button>
          </div>
        </form>
      </div>
    </div>
  )
}

function DetailsModal({ agent, onClose, onToggle }) {
  if (!agent) return null
  const cfg     = statusCfg[agent.status]
  const score   = scoreAgent(agent)
  const grade   = gradeAgent(score)
  const risk    = predictRisk(agent)
  const riskCls = classifyRisk(risk)
  return (
    <div style={overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={modalBox}>
        <div className="flex items-center justify-between mb-6">
          <h2 style={{ color: '#f1f5f9', fontSize: 18, fontWeight: 700, margin: 0 }}>Agent Details</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#475569', cursor: 'pointer', fontSize: 20, lineHeight: 1 }} aria-label="Close">&#x2715;</button>
        </div>
        <div className="flex items-center gap-4 mb-5">
          <div style={{ width: 56, height: 56, borderRadius: 16, background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: 16 }}>{agent.avatar}</div>
          <div>
            <p style={{ color: '#f1f5f9', fontWeight: 700, fontSize: 16, margin: 0 }}>{agent.name}</p>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '3px 10px', borderRadius: 999, fontSize: 12, fontWeight: 600, background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}`, marginTop: 4 }}>{cfg.label}</span>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 16 }}>
          <div style={{ padding: 12, background: 'rgba(255,255,255,0.03)', border: `1px solid ${grade.color}25`, borderRadius: 10, textAlign: 'center' }}>
            <p style={{ color: '#475569', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', margin: '0 0 4px' }}>ML Score</p>
            <p style={{ color: grade.color, fontSize: 22, fontWeight: 800, margin: 0 }}>{score} <span style={{ fontSize: 13 }}>{grade.grade}</span></p>
            <p style={{ color: '#475569', fontSize: 11, margin: '2px 0 0' }}>{grade.label}</p>
          </div>
          <div style={{ padding: 12, background: riskCls.bg, border: `1px solid ${riskCls.border}`, borderRadius: 10, textAlign: 'center' }}>
            <p style={{ color: '#475569', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', margin: '0 0 4px' }}>Risk Score</p>
            <p style={{ color: riskCls.color, fontSize: 22, fontWeight: 800, margin: 0 }}>{risk}</p>
            <p style={{ color: riskCls.color, fontSize: 11, fontWeight: 600, margin: '2px 0 0' }}>{riskCls.level} Risk</p>
          </div>
        </div>
        <div className="space-y-2">
          {[['Type', agent.type],['Description', agent.desc],['Tasks Done', agent.tasks.toLocaleString()],['Success Rate', `${agent.rate}%`],['Uptime', agent.uptime],['Last Active', agent.lastActive]].map(([k, v]) => (
            <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 14px', background: 'rgba(255,255,255,0.03)', borderRadius: 10 }}>
              <span style={{ color: '#64748b', fontSize: 13 }}>{k}</span>
              <span style={{ color: '#e2e8f0', fontSize: 13, fontWeight: 500, maxWidth: '60%', textAlign: 'right' }}>{v}</span>
            </div>
          ))}
        </div>
        <div className="flex gap-3 mt-6">
          <button onClick={() => { onToggle(agent.id); onClose() }} className="btn-secondary flex-1">{agent.status === 'active' ? 'Pause Agent' : 'Start Agent'}</button>
          <button onClick={onClose} className="btn-primary flex-1">Close</button>
        </div>
      </div>
    </div>
  )
}

function ConfigModal({ agent, onClose, onSave }) {
  const [name, setName]               = useState(agent?.name || '')
  const [desc, setDesc]               = useState(agent?.desc || '')
  const [maxTasks, setMaxTasks]       = useState(50)
  const [autoRestart, setAutoRestart] = useState(true)
  if (!agent) return null
  return (
    <div style={overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={modalBox}>
        <div className="flex items-center justify-between mb-6">
          <h2 style={{ color: '#f1f5f9', fontSize: 18, fontWeight: 700, margin: 0 }}>Configure Agent</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#475569', cursor: 'pointer', fontSize: 20, lineHeight: 1 }} aria-label="Close">&#x2715;</button>
        </div>
        <div className="space-y-4">
          <div><label style={labelStyle}>Agent Name</label><input value={name} onChange={e => setName(e.target.value)} style={fieldStyle} /></div>
          <div><label style={labelStyle}>Description</label><textarea value={desc} onChange={e => setDesc(e.target.value)} rows={2} style={{ ...fieldStyle, resize: 'vertical' }} /></div>
          <div><label style={labelStyle}>Max Tasks / Hour</label><input type="number" value={maxTasks} onChange={e => setMaxTasks(e.target.value)} min={1} max={500} style={fieldStyle} /></div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', background: 'rgba(255,255,255,0.03)', borderRadius: 12 }}>
            <div>
              <p style={{ color: '#e2e8f0', fontSize: 14, fontWeight: 500, margin: 0 }}>Auto-restart on failure</p>
              <p style={{ color: '#475569', fontSize: 12, margin: '2px 0 0' }}>Restart agent automatically if it crashes</p>
            </div>
            <div onClick={() => setAutoRestart(v => !v)} style={{ width: 40, height: 20, borderRadius: 999, background: autoRestart ? 'linear-gradient(135deg,#6366f1,#8b5cf6)' : 'rgba(255,255,255,0.1)', position: 'relative', cursor: 'pointer', transition: 'background 200ms', boxShadow: autoRestart ? '0 0 10px rgba(99,102,241,0.4)' : 'none', flexShrink: 0 }}>
              <span style={{ position: 'absolute', top: 2, left: autoRestart ? 22 : 2, width: 16, height: 16, borderRadius: '50%', background: 'white', transition: 'left 200ms', boxShadow: '0 1px 3px rgba(0,0,0,0.3)' }} />
            </div>
          </div>
        </div>
        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button onClick={() => { onSave(agent.id, { name, desc }); onClose() }} className="btn-primary flex-1">Save Config</button>
        </div>
      </div>
    </div>
  )
}

export default function Agents() {
  const [agents, setAgents]           = useState(INIT_AGENTS)
  const [search, setSearch]           = useState('')
  const [filter, setFilter]           = useState('all')
  const [showCreate, setShowCreate]   = useState(false)
  const [detailAgent, setDetailAgent] = useState(null)
  const [configAgent, setConfigAgent] = useState(null)
  const [sortBy, setSortBy]           = useState('name')

  const enriched = useMemo(() => {
    const clustered = clusterAgents(agents, 3)
    return clustered.map(a => ({
      ...a,
      mlScore:   scoreAgent(a),
      mlGrade:   gradeAgent(scoreAgent(a)),
      riskScore: predictRisk(a),
      riskCls:   classifyRisk(predictRisk(a)),
    }))
  }, [agents])

  const filtered = useMemo(() => {
    let list = enriched.filter(a => {
      const matchSearch = a.name.toLowerCase().includes(search.toLowerCase())
      const matchFilter = filter === 'all' || a.type.toLowerCase() === filter
      return matchSearch && matchFilter
    })
    if (sortBy === 'score')  list = [...list].sort((a, b) => b.mlScore - a.mlScore)
    else if (sortBy === 'risk')  list = [...list].sort((a, b) => b.riskScore - a.riskScore)
    else if (sortBy === 'tasks') list = [...list].sort((a, b) => b.tasks - a.tasks)
    else list = [...list].sort((a, b) => a.name.localeCompare(b.name))
    return list
  }, [enriched, search, filter, sortBy])

  const toggleStatus = (id) => setAgents(p => p.map(a => a.id === id ? { ...a, status: a.status === 'active' ? 'inactive' : 'active' } : a))
  const createAgent  = ({ name, type, desc }) => {
    const initials = name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
    setAgents(p => [...p, { id: Date.now(), name, desc: desc || `${type} agent`, status: 'inactive', type, tasks: 0, rate: 0, uptime: '0%', lastActive: 'Never', avatar: initials }])
  }
  const saveConfig = (id, updates) => setAgents(p => p.map(a => a.id === id ? { ...a, ...updates } : a))

  return (
    <div className="space-y-6 animate-in">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="page-title">AI Agents</h1>
          <p className="text-sm text-slate-500 mt-1">{agents.length} agents configured</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Create Agent
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-48 max-w-sm">
          <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input type="search" placeholder="Search agents..." value={search} onChange={e => setSearch(e.target.value)} className="input-field pl-9 text-sm" aria-label="Search agents" />
        </div>
        <select value={filter} onChange={e => setFilter(e.target.value)} className="input-field w-auto text-sm" aria-label="Filter by type">
          <option value="all">All Types</option>
          <option value="conversational">Conversational</option>
          <option value="analytical">Analytical</option>
          <option value="creative">Creative</option>
          <option value="automation">Automation</option>
        </select>
        <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="input-field w-auto text-sm" aria-label="Sort agents">
          <option value="name">Sort: Name</option>
          <option value="score">Sort: ML Score</option>
          <option value="risk">Sort: Risk</option>
          <option value="tasks">Sort: Tasks</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState type="agents" title="No agents found" description="No agents match your search. Try adjusting your criteria or create a new agent." action="Create Agent" onAction={() => setShowCreate(true)} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((agent, i) => {
            const cfg = statusCfg[agent.status]
            return (
              <article key={agent.id} className="bento p-5 group flex flex-col" aria-label={`Agent: ${agent.name}`}>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="relative flex-shrink-0">
                      <div className="w-11 h-11 rounded-xl flex items-center justify-center text-white text-sm font-bold" style={{ background: `linear-gradient(135deg,${avatarColors[i%4]},${avatarColors[(i+1)%4]})` }}>{agent.avatar}</div>
                      <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2" style={{ background: cfg.dotBg, boxShadow: `0 0 6px ${cfg.dotGlow}`, borderColor: '#090e1a' }} aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-slate-200 leading-tight">{agent.name}</h3>
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-semibold mt-1" style={{ background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}` }}>{cfg.label}</span>
                    </div>
                  </div>
                  <button onClick={() => setConfigAgent(agent)} className="btn-ghost p-1.5 opacity-0 group-hover:opacity-100 transition-opacity" aria-label={`Configure ${agent.name}`}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="12" cy="19" r="1.5"/></svg>
                  </button>
                </div>

                <p className="text-xs text-slate-500 leading-relaxed mb-4 flex-1">{agent.desc}</p>

                {/* ML Score + Risk */}
                <div className="grid grid-cols-2 gap-2 mb-3">
                  <div style={{ padding: '8px 10px', background: 'rgba(255,255,255,0.03)', border: `1px solid ${agent.mlGrade.color}25`, borderRadius: 10, textAlign: 'center' }}>
                    <p style={{ color: '#475569', fontSize: 9, fontWeight: 700, textTransform: 'uppercase', margin: '0 0 2px', letterSpacing: '0.08em' }}>ML Score</p>
                    <p style={{ color: agent.mlGrade.color, fontSize: 16, fontWeight: 800, margin: 0 }}>{agent.mlScore} <span style={{ fontSize: 10 }}>{agent.mlGrade.grade}</span></p>
                  </div>
                  <div style={{ padding: '8px 10px', background: agent.riskCls.bg, border: `1px solid ${agent.riskCls.border}`, borderRadius: 10, textAlign: 'center' }}>
                    <p style={{ color: '#475569', fontSize: 9, fontWeight: 700, textTransform: 'uppercase', margin: '0 0 2px', letterSpacing: '0.08em' }}>Risk</p>
                    <p style={{ color: agent.riskCls.color, fontSize: 16, fontWeight: 800, margin: 0 }}>{agent.riskScore} <span style={{ fontSize: 10 }}>{agent.riskCls.level}</span></p>
                  </div>
                </div>

                {/* Cluster badge */}
                {agent.clusterLabel && (
                  <div style={{ marginBottom: 12 }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '3px 8px', borderRadius: 999, fontSize: 10, fontWeight: 600, background: `${agent.clusterColor}15`, color: agent.clusterColor, border: `1px solid ${agent.clusterColor}30` }}>
                      <span style={{ width: 5, height: 5, borderRadius: '50%', background: agent.clusterColor, display: 'inline-block' }} />
                      {agent.clusterLabel}
                    </span>
                  </div>
                )}

                <div className="grid grid-cols-3 gap-2 mb-4">
                  {[
                    { label: 'Tasks',   value: agent.tasks.toLocaleString() },
                    { label: 'Success', value: `${agent.rate}%`, hi: true },
                    { label: 'Type',    value: agent.type.slice(0,5) },
                  ].map(({ label, value, hi }) => (
                    <div key={label} className="text-center py-2.5 rounded-xl" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>
                      <p className={`text-sm font-bold ${hi ? 'text-emerald-400' : 'text-slate-200'}`}>{value}</p>
                      <p className="text-[10px] text-slate-600 uppercase tracking-wide mt-0.5">{label}</p>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-white/[0.06]">
                  <div className="flex items-center gap-1">
                    <button onClick={() => toggleStatus(agent.id)} className="btn-ghost p-2" aria-label={agent.status === 'active' ? `Pause ${agent.name}` : `Start ${agent.name}`}>
                      {agent.status === 'active'
                        ? <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>
                        : <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="5,3 19,12 5,21"/></svg>
                      }
                    </button>
                    <button onClick={() => setConfigAgent(agent)} className="btn-ghost p-2" aria-label={`Configure ${agent.name}`}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
                    </button>
                  </div>
                  <button onClick={() => setDetailAgent(agent)} className="btn-secondary text-xs py-1.5 px-3">View Details</button>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {showCreate  && <CreateModal onClose={() => setShowCreate(false)} onCreate={createAgent} />}
      {detailAgent && <DetailsModal agent={detailAgent} onClose={() => setDetailAgent(null)} onToggle={toggleStatus} />}
      {configAgent && <ConfigModal  agent={configAgent} onClose={() => setConfigAgent(null)} onSave={saveConfig} />}
    </div>
  )
}
