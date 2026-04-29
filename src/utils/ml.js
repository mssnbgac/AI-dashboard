/**
 * NeuralOps ML Utilities
 * Pure JS implementations of:
 *   A) Feature engineering  — extract meaningful signals from raw data
 *   B) Forecasting          — linear regression + exponential smoothing ensemble
 *   C) Agent scoring        — weighted multi-factor performance index
 *   D) Anomaly detection    — Z-score + IQR ensemble
 */

// ── A. Feature Engineering ───────────────────────────────

/**
 * Extract engineered features from a time-series array of {tasks, success} objects.
 * Returns enriched array with derived signals.
 */
export function engineerFeatures(data) {
  if (!data?.length) return []
  return data.map((point, i) => {
    const prev      = data[i - 1]
    const prev2     = data[i - 2]
    const rate      = point.tasks > 0 ? point.success / point.tasks : 0
    const taskDelta = prev ? point.tasks - prev.tasks : 0
    const rateDelta = prev ? rate - (prev.success / (prev.tasks || 1)) : 0
    // 3-period moving average
    const window    = data.slice(Math.max(0, i - 2), i + 1)
    const ma3       = window.reduce((s, d) => s + d.tasks, 0) / window.length
    // Momentum: rate of change acceleration
    const prevDelta = prev && prev2 ? prev.tasks - prev2.tasks : 0
    const momentum  = taskDelta - prevDelta
    return {
      ...point,
      successRate:  rate,
      taskDelta,
      rateDelta,
      ma3:          Math.round(ma3),
      momentum,
      efficiency:   rate * (1 / Math.max(1, point.tasks / 200)), // normalised
    }
  })
}

// ── B. Forecasting (Ensemble: Linear Regression + Exp Smoothing) ─────────────

/**
 * Simple linear regression on y values.
 * Returns { slope, intercept, r2 }
 */
function linearRegression(ys) {
  const n  = ys.length
  const xs = ys.map((_, i) => i)
  const xm = (n - 1) / 2
  const ym = ys.reduce((a, b) => a + b, 0) / n
  const ss = xs.reduce((s, x, i) => s + (x - xm) * (ys[i] - ym), 0)
  const sx = xs.reduce((s, x) => s + (x - xm) ** 2, 0)
  const slope     = sx ? ss / sx : 0
  const intercept = ym - slope * xm
  // R² coefficient of determination
  const ssTot = ys.reduce((s, y) => s + (y - ym) ** 2, 0)
  const ssRes = ys.reduce((s, y, i) => s + (y - (slope * i + intercept)) ** 2, 0)
  const r2    = ssTot ? 1 - ssRes / ssTot : 0
  return { slope, intercept, r2 }
}

/**
 * Exponential smoothing (Holt's double — trend-adjusted).
 * alpha = level smoothing, beta = trend smoothing
 */
function holtSmoothing(ys, alpha = 0.4, beta = 0.3) {
  if (ys.length < 2) return ys
  let level = ys[0]
  let trend = ys[1] - ys[0]
  const smoothed = [level + trend]
  for (let i = 1; i < ys.length; i++) {
    const prevLevel = level
    level = alpha * ys[i] + (1 - alpha) * (level + trend)
    trend = beta  * (level - prevLevel) + (1 - beta) * trend
    smoothed.push(level + trend)
  }
  return { level, trend, smoothed }
}

/**
 * Ensemble forecast: weighted average of linear regression + Holt smoothing.
 * Returns array of `steps` future predictions with confidence bounds.
 */
export function forecast(data, key = 'tasks', steps = 4) {
  const ys = data.map(d => d[key])
  if (ys.length < 3) return []

  const lr   = linearRegression(ys)
  const holt = holtSmoothing(ys)

  // Weight linear regression higher when R² is strong
  const lrWeight   = Math.max(0.2, Math.min(0.8, lr.r2))
  const holtWeight = 1 - lrWeight

  const predictions = []
  const n = ys.length
  const std = Math.sqrt(ys.reduce((s, y, i) => {
    const pred = lr.slope * i + lr.intercept
    return s + (y - pred) ** 2
  }, 0) / n)

  for (let s = 1; s <= steps; s++) {
    const lrPred   = lr.slope * (n + s - 1) + lr.intercept
    const holtPred = holt.level + holt.trend * s
    const ensemble = lrPred * lrWeight + holtPred * holtWeight
    const value    = Math.max(0, Math.round(ensemble))
    predictions.push({
      step:       s,
      value,
      lower:      Math.max(0, Math.round(value - 1.5 * std)),
      upper:      Math.round(value + 1.5 * std),
      confidence: Math.round(Math.max(40, Math.min(95, lr.r2 * 100))),
    })
  }
  return predictions
}

// ── C. Agent Performance Scoring ─────────────────────────

/**
 * Weighted multi-factor performance index (0–100).
 * Factors: success rate (40%), task volume (25%), uptime (25%), recency (10%)
 */
export function scoreAgent(agent) {
  const successRate = parseFloat(agent.rate) || 0          // 0–100
  const taskScore   = Math.min(100, (agent.tasks / 2500) * 100) // normalised to 2500 max
  const uptimeStr   = String(agent.uptime).replace('%', '')
  const uptime      = parseFloat(uptimeStr) || 0
  // Recency score: penalise inactive agents
  const lastActive  = agent.lastActive || ''
  let recency = 100
  if (lastActive.includes('hour'))  recency = 60
  if (lastActive.includes('day'))   recency = 30
  if (lastActive.includes('week'))  recency = 10
  if (agent.status === 'inactive')  recency = 0

  const score = (
    successRate * 0.40 +
    taskScore   * 0.25 +
    uptime      * 0.25 +
    recency     * 0.10
  )
  return Math.round(Math.min(100, Math.max(0, score)))
}

/**
 * Grade an agent score into a letter grade + label.
 */
export function gradeAgent(score) {
  if (score >= 90) return { grade: 'A+', label: 'Excellent',    color: '#34d399' }
  if (score >= 80) return { grade: 'A',  label: 'Very Good',    color: '#10b981' }
  if (score >= 70) return { grade: 'B',  label: 'Good',         color: '#818cf8' }
  if (score >= 60) return { grade: 'C',  label: 'Average',      color: '#fbbf24' }
  if (score >= 40) return { grade: 'D',  label: 'Below Average',color: '#f97316' }
  return              { grade: 'F',  label: 'Critical',     color: '#f87171' }
}

// ── D. Anomaly Detection (Z-score + IQR Ensemble) ────────

/**
 * Detect anomalies in a numeric array.
 * Uses Z-score AND IQR — a point is anomalous only if flagged by both (reduces false positives).
 * Returns array of { index, value, zscore, isAnomaly, severity }
 */
export function detectAnomalies(values, zThreshold = 2.0) {
  if (values.length < 4) return values.map((v, i) => ({ index: i, value: v, isAnomaly: false, severity: 'normal' }))

  const n    = values.length
  const mean = values.reduce((a, b) => a + b, 0) / n
  const std  = Math.sqrt(values.reduce((s, v) => s + (v - mean) ** 2, 0) / n) || 1

  // IQR method
  const sorted = [...values].sort((a, b) => a - b)
  const q1     = sorted[Math.floor(n * 0.25)]
  const q3     = sorted[Math.floor(n * 0.75)]
  const iqr    = q3 - q1
  const iqrLow = q1 - 1.5 * iqr
  const iqrHigh= q3 + 1.5 * iqr

  return values.map((v, i) => {
    const zscore      = Math.abs((v - mean) / std)
    const zAnomaly    = zscore > zThreshold
    const iqrAnomaly  = v < iqrLow || v > iqrHigh
    // Ensemble: flag only if both methods agree (reduces false positives)
    const isAnomaly   = zAnomaly && iqrAnomaly
    const severity    = zscore > 3 ? 'critical' : zscore > 2 ? 'warning' : 'normal'
    return { index: i, value: v, zscore: +zscore.toFixed(2), isAnomaly, severity, direction: v > mean ? 'high' : 'low' }
  })
}

/**
 * Run anomaly detection across all agent metrics and return human-readable alerts.
 */
export function detectAgentAnomalies(agents) {
  const alerts = []
  const rates   = agents.map(a => parseFloat(a.rate) || 0)
  const tasks   = agents.map(a => a.tasks || 0)

  const rateAnomalies = detectAnomalies(rates)
  const taskAnomalies = detectAnomalies(tasks)

  agents.forEach((agent, i) => {
    if (rateAnomalies[i].isAnomaly && rateAnomalies[i].direction === 'low') {
      alerts.push({
        agentId:  agent.id,
        agent:    agent.name,
        type:     'success_rate',
        severity: rateAnomalies[i].severity,
        message:  `Success rate ${agent.rate}% is significantly below fleet average`,
        zscore:   rateAnomalies[i].zscore,
      })
    }
    if (taskAnomalies[i].isAnomaly && taskAnomalies[i].direction === 'low' && agent.status !== 'inactive') {
      alerts.push({
        agentId:  agent.id,
        agent:    agent.name,
        type:     'task_volume',
        severity: taskAnomalies[i].severity,
        message:  `Task volume (${agent.tasks}) is unusually low for an active agent`,
        zscore:   taskAnomalies[i].zscore,
      })
    }
  })
  return alerts
}

/**
 * Detect anomalies in time-series chart data and return flagged points.
 */
export function detectChartAnomalies(data, key = 'tasks') {
  const values = data.map(d => d[key])
  const result = detectAnomalies(values)
  return data.map((d, i) => ({ ...d, anomaly: result[i] }))
}
