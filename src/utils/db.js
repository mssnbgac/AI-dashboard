/**
 * NeuralOps Local Database
 * Simulates a real backend using localStorage.
 * Provides CRUD for agents and task history with realistic synthetic data.
 */

const AGENTS_KEY  = 'neuralops_agents_v2'
const HISTORY_KEY = 'neuralops_history_v2'
const MODEL_KEY   = 'neuralops_model_v2'

// ── Synthetic data generator ──────────────────────────────

function randomBetween(min, max) {
  return Math.random() * (max - min) + min
}

function randomInt(min, max) {
  return Math.floor(randomBetween(min, max + 1))
}

function weightedRandom(items, weights) {
  const total = weights.reduce((a, b) => a + b, 0)
  let r = Math.random() * total
  for (let i = 0; i < items.length; i++) {
    r -= weights[i]
    if (r <= 0) return items[i]
  }
  return items[items.length - 1]
}

const AGENT_TYPES = [
  'Customer Support', 'USSD Transaction', 'SME Analytics', 'Agritech Advisory',
  'Payment Processing', 'Fraud Detection', 'Inventory Management', 'HR Automation',
  'Supply Chain', 'Marketing Analytics', 'Content Generation', 'Sales Pipeline',
  'Compliance Monitor', 'Risk Assessment', 'Data Ingestion', 'Report Generator',
  'Notification Service', 'Billing Automation', 'KYC Verification', 'Logistics Tracker',
]

const INDUSTRIES = [
  'Fintech', 'Agritech', 'E-commerce', 'Logistics', 'Healthcare',
  'Education', 'Telecom', 'Energy', 'Manufacturing', 'Retail',
]

const STATUSES = ['active', 'active', 'active', 'warning', 'inactive']
const STATUS_WEIGHTS = [0.55, 0.55, 0.55, 0.2, 0.1]

/**
 * Generate a realistic synthetic agent.
 * Status drives performance metrics to be internally consistent.
 */
function generateAgent(id) {
  const status   = weightedRandom(STATUSES, STATUS_WEIGHTS)
  const type     = AGENT_TYPES[id % AGENT_TYPES.length]
  const industry = INDUSTRIES[id % INDUSTRIES.length]

  let rate, tasks, uptime, lastActive
  if (status === 'active') {
    rate       = +randomBetween(88, 99.9).toFixed(1)
    tasks      = randomInt(300, 3500)
    uptime     = +randomBetween(95, 99.9).toFixed(1)
    lastActive = `${randomInt(1, 30)} min ago`
  } else if (status === 'warning') {
    rate       = +randomBetween(70, 87).toFixed(1)
    tasks      = randomInt(50, 400)
    uptime     = +randomBetween(80, 94).toFixed(1)
    lastActive = `${randomInt(1, 5)} hours ago`
  } else {
    rate       = 0
    tasks      = 0
    uptime     = 0
    lastActive = `${randomInt(1, 14)} days ago`
  }

  return {
    id,
    name:      `${type} Agent`,
    type,
    industry,
    status,
    tasks,
    rate,
    uptime:    `${uptime}%`,
    lastActive,
    createdAt: new Date(Date.now() - randomInt(0, 365) * 86400000).toISOString(),
    updatedAt: new Date().toISOString(),
  }
}

/**
 * Generate 52 weeks of task history with realistic seasonal patterns.
 */
function generateHistory(weeks = 52) {
  const history = []
  let baseLevel = randomInt(120, 180)
  let trend     = randomBetween(1.5, 3.5)

  for (let i = 0; i < weeks; i++) {
    // Seasonal component — slight dip mid-year
    const seasonal = 1 + 0.15 * Math.sin((i / weeks) * 2 * Math.PI)
    // Random noise
    const noise    = randomBetween(0.85, 1.15)
    const tasks    = Math.max(30, Math.round(baseLevel * seasonal * noise))
    const success  = Math.round(tasks * randomBetween(0.92, 0.99))

    history.push({
      name:    `W${i + 1}`,
      week:    i + 1,
      tasks,
      success,
      failed:  tasks - success,
    })

    baseLevel += trend + randomBetween(-2, 2)
    trend      = Math.max(0.5, trend + randomBetween(-0.3, 0.3))
  }
  return history
}

// ── Seed data ─────────────────────────────────────────────

function seedAgents() {
  const agents = Array.from({ length: 220 }, (_, i) => generateAgent(i + 1))
  localStorage.setItem(AGENTS_KEY, JSON.stringify(agents))
  return agents
}

function seedHistory() {
  const history = generateHistory(52)
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history))
  return history
}

// ── Public API ────────────────────────────────────────────

export function getAgents() {
  try {
    const stored = localStorage.getItem(AGENTS_KEY)
    if (stored) return JSON.parse(stored)
    return seedAgents()
  } catch {
    return seedAgents()
  }
}

export function saveAgents(agents) {
  try { localStorage.setItem(AGENTS_KEY, JSON.stringify(agents)) } catch {}
}

export function getAgent(id) {
  return getAgents().find(a => a.id === id) || null
}

export function createAgent(data) {
  const agents = getAgents()
  const newAgent = {
    ...data,
    id:        Date.now(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  saveAgents([...agents, newAgent])
  return newAgent
}

export function updateAgent(id, updates) {
  const agents  = getAgents()
  const updated = agents.map(a =>
    a.id === id ? { ...a, ...updates, updatedAt: new Date().toISOString() } : a
  )
  saveAgents(updated)
  return updated.find(a => a.id === id)
}

export function deleteAgent(id) {
  saveAgents(getAgents().filter(a => a.id !== id))
}

export function getHistory() {
  try {
    const stored = localStorage.getItem(HISTORY_KEY)
    if (stored) return JSON.parse(stored)
    return seedHistory()
  } catch {
    return seedHistory()
  }
}

export function saveHistory(history) {
  try { localStorage.setItem(HISTORY_KEY, JSON.stringify(history)) } catch {}
}

// ── Model persistence ─────────────────────────────────────

export function saveModel(model) {
  try {
    localStorage.setItem(MODEL_KEY, JSON.stringify({
      ...model,
      savedAt:    new Date().toISOString(),
      agentCount: getAgents().length,
    }))
  } catch {}
}

export function loadModel() {
  try {
    const stored = localStorage.getItem(MODEL_KEY)
    if (!stored) return null
    const model = JSON.parse(stored)
    // Invalidate if agent count changed significantly (>10 new agents)
    const currentCount = getAgents().length
    if (Math.abs(currentCount - (model.agentCount || 0)) > 10) return null
    return model
  } catch { return null }
}

export function clearModel() {
  try { localStorage.removeItem(MODEL_KEY) } catch {}
}

// ── Stats helpers ─────────────────────────────────────────

export function getLiveAgents(limit = 4) {
  return getAgents()
    .filter(a => a.status === 'active')
    .slice(0, limit)
}

export function resetDatabase() {
  localStorage.removeItem(AGENTS_KEY)
  localStorage.removeItem(HISTORY_KEY)
  localStorage.removeItem(MODEL_KEY)
  return { agents: seedAgents(), history: seedHistory() }
}
