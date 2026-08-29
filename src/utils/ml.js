/**
 * NeuralOps ML Utilities — International Standard Edition
 *
 * A) Feature engineering      — extract meaningful signals from raw data
 * B) Forecasting              — linear regression + exponential smoothing ensemble
 * C) Agent scoring            — weighted multi-factor performance index
 * D) Anomaly detection        — Z-score + IQR ensemble
 * E) K-Means clustering       — group agents by behaviour
 * F) Risk / churn prediction  — logistic-style risk score
 * G) Revenue forecasting      — apply ensemble model to financial data
 * H) Efficiency benchmarking  — percentile ranking across fleet
 * I) Adam optimizer           — adaptive moment estimation for weight learning
 * J) Adam-tuned ensemble      — Adam learns optimal LR/Holt blend weights
 * K) Adam neural scorer       — 2-layer net trained with Adam for agent scoring
 */

// ── I. Adam Optimizer ─────────────────────────────────────
//
// Implements the Adam algorithm (Kingma & Ba, 2014).
// https://arxiv.org/abs/1412.6980
//
// Adam maintains per-parameter first moment (mean of gradients, m)
// and second moment (uncentred variance of gradients, v) estimates,
// then applies bias-correction before each weight update.
//
// Update rule:
//   m_t = β₁·m_{t-1} + (1-β₁)·g_t          ← 1st moment (momentum)
//   v_t = β₂·v_{t-1} + (1-β₂)·g_t²         ← 2nd moment (RMSProp)
//   m̂_t = m_t / (1 - β₁ᵗ)                  ← bias-corrected 1st
//   v̂_t = v_t / (1 - β₂ᵗ)                  ← bias-corrected 2nd
//   θ_t = θ_{t-1} - α · m̂_t / (√v̂_t + ε)  ← parameter update

/**
 * Create an Adam optimizer state for a given parameter vector.
 *
 * @param {number[]} params  - initial parameter values
 * @param {object}   opts
 * @param {number}   opts.lr    - learning rate α  (default 0.01)
 * @param {number}   opts.beta1 - 1st moment decay β₁ (default 0.9)
 * @param {number}   opts.beta2 - 2nd moment decay β₂ (default 0.999)
 * @param {number}   opts.eps   - numerical stability ε (default 1e-8)
 * @returns {{ params, step, m, v, lr, beta1, beta2, eps }}
 */
export function adamInit(params, { lr = 0.01, beta1 = 0.9, beta2 = 0.999, eps = 1e-8 } = {}) {
  return {
    params: [...params],
    step:   0,
    m:      new Array(params.length).fill(0), // 1st moment vector
    v:      new Array(params.length).fill(0), // 2nd moment vector
    lr,
    beta1,
    beta2,
    eps,
  }
}

/**
 * Apply one Adam update step given a gradient vector.
 * Mutates the state in-place and returns it for chaining.
 *
 * @param {object}   state     - Adam state from adamInit / previous adamStep
 * @param {number[]} grads     - gradient ∂L/∂θ for each parameter
 * @returns {object} updated state
 */
export function adamStep(state, grads) {
  state.step += 1
  const { params, m, v, lr, beta1, beta2, eps, step } = state

  for (let i = 0; i < params.length; i++) {
    const g = grads[i]

    // Biased moment estimates
    m[i] = beta1 * m[i] + (1 - beta1) * g
    v[i] = beta2 * v[i] + (1 - beta2) * g * g

    // Bias-corrected estimates
    const mHat = m[i] / (1 - beta1 ** step)
    const vHat = v[i] / (1 - beta2 ** step)

    // Parameter update
    params[i] -= lr * mHat / (Math.sqrt(vHat) + eps)
  }

  return state
}

/**
 * Run Adam optimisation for `epochs` steps on a scalar loss function.
 *
 * @param {number[]}  initParams  - starting parameter values
 * @param {Function}  lossFn      - (params) => { loss: number, grads: number[] }
 * @param {object}    opts
 * @param {number}    opts.epochs - number of gradient steps (default 500)
 * @param {number}    opts.lr     - learning rate (default 0.01)
 * @param {number}    opts.beta1  - (default 0.9)
 * @param {number}    opts.beta2  - (default 0.999)
 * @param {number}    opts.eps    - (default 1e-8)
 * @param {number}    opts.tol    - early-stop loss tolerance (default 1e-7)
 * @returns {{ params: number[], lossHistory: number[], epochs: number }}
 */
export function adamOptimize(initParams, lossFn, {
  epochs = 500,
  lr     = 0.01,
  beta1  = 0.9,
  beta2  = 0.999,
  eps    = 1e-8,
  tol    = 1e-7,
} = {}) {
  const state       = adamInit(initParams, { lr, beta1, beta2, eps })
  const lossHistory = []
  let prevLoss      = Infinity

  for (let e = 0; e < epochs; e++) {
    const { loss, grads } = lossFn(state.params)
    lossHistory.push(+loss.toFixed(6))
    adamStep(state, grads)

    // Early stopping when improvement is negligible
    if (Math.abs(prevLoss - loss) < tol) break
    prevLoss = loss
  }

  return { params: state.params, lossHistory, epochs: lossHistory.length }
}

// ── J. Adam-Tuned Ensemble Forecasting ───────────────────
//
// Instead of a fixed lrWeight = clamp(r², 0.2, 0.8), Adam learns
// the optimal convex blend weight w ∈ (0,1) that minimises MSE
// on a leave-last-k-out validation split of the training series.
//
// Model:  ŷ = sigmoid(w) · lrPred + (1 - sigmoid(w)) · holtPred
// Loss:   MSE(ŷ, y_val)
// Grad:   ∂MSE/∂w  (via chain rule through sigmoid)

/** Sigmoid activation — maps ℝ → (0,1) */
function sigmoid(x) {
  return 1 / (1 + Math.exp(-x))
}

/**
 * Learn the optimal LR/Holt blend weight using Adam on a time series.
 *
 * @param {number[]} ys       - raw time-series values
 * @param {object}   lrModel  - { slope, intercept } from linearRegression
 * @param {object}   holtModel- { level, trend } from holtSmoothing
 * @param {object}   opts     - Adam hyperparameters + valSteps
 * @returns {number} learned blend weight w ∈ (0,1) for lrModel
 */
function learnBlendWeight(ys, lrModel, holtModel, opts = {}) {
  const { valSteps = 3, epochs = 300, lr = 0.05 } = opts
  const n       = ys.length
  const trainN  = n - valSteps
  if (trainN < 2) return 0.5 // not enough data

  // Validation targets and predictions from each sub-model
  const valTargets = ys.slice(trainN)
  const lrPreds    = valTargets.map((_, i) => lrModel.slope * (trainN + i) + lrModel.intercept)
  const holtPreds  = valTargets.map((_, i) => holtModel.level + holtModel.trend * (i + 1))

  // Loss function: MSE of blended prediction on validation set
  const lossFn = ([w]) => {
    const blend = sigmoid(w)
    let loss = 0
    const grads = [0]

    for (let i = 0; i < valTargets.length; i++) {
      const pred  = blend * lrPreds[i] + (1 - blend) * holtPreds[i]
      const err   = pred - valTargets[i]
      loss       += err * err

      // ∂MSE/∂w = 2·err · (lrPred - holtPred) · sigmoid'(w)
      const sigPrime = blend * (1 - blend) // sigmoid derivative
      grads[0]      += 2 * err * (lrPreds[i] - holtPreds[i]) * sigPrime
    }

    return { loss: loss / valTargets.length, grads }
  }

  const result = adamOptimize([0.0], lossFn, { epochs, lr })
  return sigmoid(result.params[0])
}

/**
 * Adam-optimised ensemble forecast.
 * Identical API to `forecast()` but uses Adam to learn the blend weight
 * rather than using a fixed r²-based heuristic.
 *
 * @param {object[]} data  - array of data objects
 * @param {string}   key   - numeric key to forecast (default 'tasks')
 * @param {number}   steps - periods ahead to predict (default 4)
 * @param {object}   opts  - Adam hyperparameters forwarded to learnBlendWeight
 * @returns {Array<{ step, value, lower, upper, confidence, blendWeight }>}
 */
export function forecastAdam(data, key = 'tasks', steps = 4, opts = {}) {
  const ys = data.map(d => d[key])
  if (ys.length < 4) return forecast(data, key, steps) // fall back for tiny series

  const lr   = linearRegression(ys)
  const holt = holtSmoothing(ys)

  // Adam learns the optimal blend weight
  const learnedW   = learnBlendWeight(ys, lr, holt, opts)
  const holtWeight = 1 - learnedW

  const n   = ys.length
  const std = Math.sqrt(
    ys.reduce((s, y, i) => s + (y - (lr.slope * i + lr.intercept)) ** 2, 0) / n
  )

  return Array.from({ length: steps }, (_, idx) => {
    const s        = idx + 1
    const lrPred   = lr.slope * (n + s - 1) + lr.intercept
    const holtPred = holt.level + holt.trend * s
    const ensemble = lrPred * learnedW + holtPred * holtWeight
    const value    = Math.max(0, Math.round(ensemble))
    return {
      step:        s,
      value,
      lower:       Math.max(0, Math.round(value - 1.5 * std)),
      upper:       Math.round(value + 1.5 * std),
      confidence:  Math.round(Math.max(40, Math.min(95, lr.r2 * 100))),
      blendWeight: +learnedW.toFixed(4), // learned LR weight (diagnostic)
    }
  })
}

// ── K. Adam Neural Agent Scorer ───────────────────────────
//
// A tiny 2-layer feedforward network trained with Adam to predict
// agent performance scores from normalised features.
//
// Architecture:
//   Input  (4 features) → Hidden (8 units, ReLU) → Output (1 unit, sigmoid×100)
//
// Features: [successRate/100, taskScore/100, uptime/100, recency/100]
// Target:   scoreAgent(agent) / 100  (the hand-tuned score as supervision)
//
// After training on the fleet, the network generalises to new agents
// and can capture non-linear interactions the linear formula misses.

/** ReLU activation */
function relu(x) { return Math.max(0, x) }

/** ReLU derivative */
function reluPrime(x) { return x > 0 ? 1 : 0 }

/**
 * Forward pass through the 2-layer network.
 * Returns activations needed for backprop.
 *
 * @param {number[]} x   - input feature vector [4]
 * @param {number[]} W1  - hidden weights [8×4 = 32 values, row-major]
 * @param {number[]} b1  - hidden biases  [8]
 * @param {number[]} W2  - output weights [1×8 = 8 values]
 * @param {number[]} b2  - output bias    [1]
 * @returns {{ z1, a1, z2, a2 }}
 */
function nnForward(x, W1, b1, W2, b2) {
  const H = b1.length // hidden size = 8
  const I = x.length  // input size  = 4

  // Hidden layer: z1 = W1·x + b1,  a1 = relu(z1)
  const z1 = Array.from({ length: H }, (_, h) =>
    b1[h] + x.reduce((s, xi, i) => s + W1[h * I + i] * xi, 0)
  )
  const a1 = z1.map(relu)

  // Output layer: z2 = W2·a1 + b2,  a2 = sigmoid(z2)
  const z2 = [b2[0] + a1.reduce((s, ai, h) => s + W2[h] * ai, 0)]
  const a2 = [sigmoid(z2[0])]

  return { z1, a1, z2, a2 }
}

/**
 * Backprop through the 2-layer network.
 * Returns gradient vector matching the flat parameter layout used by Adam.
 *
 * Parameter layout (total = H*I + H + H + 1 = 32+8+8+1 = 49):
 *   [W1(32), b1(8), W2(8), b2(1)]
 *
 * @param {number[]} x      - input features
 * @param {number}   target - normalised target score ∈ [0,1]
 * @param {number[]} W1, b1, W2, b2 - current weights
 * @returns {{ loss: number, grads: number[] }}
 */
function nnBackprop(x, target, W1, b1, W2, b2) {
  const H = b1.length
  const I = x.length
  const { z1, a1, z2, a2 } = nnForward(x, W1, b1, W2, b2)

  // MSE loss
  const err  = a2[0] - target
  const loss = err * err

  // Output layer gradients
  const dz2 = [2 * err * a2[0] * (1 - a2[0])] // MSE × sigmoid'
  const dW2 = a1.map(ai => dz2[0] * ai)
  const db2 = [dz2[0]]

  // Hidden layer gradients
  const da1 = a1.map((_, h) => W2[h] * dz2[0])
  const dz1 = z1.map((zi, h) => da1[h] * reluPrime(zi))
  const dW1 = Array.from({ length: H * I }, (_, idx) => {
    const h = Math.floor(idx / I)
    const i = idx % I
    return dz1[h] * x[i]
  })
  const db1 = [...dz1]

  return { loss, grads: [...dW1, ...db1, ...dW2, ...db2] }
}

/**
 * Extract normalised feature vector from an agent object.
 * @param {object} agent
 * @returns {number[]} [successRate, taskScore, uptime, recency] all ∈ [0,1]
 */
function agentFeatures(agent) {
  const successRate = (parseFloat(agent.rate) || 0) / 100
  const taskScore   = Math.min(1, (agent.tasks || 0) / 2500)
  const uptime      = (parseFloat(String(agent.uptime).replace('%', '')) || 0) / 100
  const lastActive  = agent.lastActive || ''
  let recency = 1.0
  if (lastActive.includes('hour'))  recency = 0.6
  if (lastActive.includes('day'))   recency = 0.3
  if (lastActive.includes('week'))  recency = 0.1
  if (agent.status === 'inactive')  recency = 0.0
  return [successRate, taskScore, uptime, recency]
}

/**
 * Train a 2-layer neural network on a fleet of agents using Adam.
 * Uses the existing `scoreAgent()` formula as supervision labels.
 *
 * @param {object[]} agents  - fleet of agent objects
 * @param {object}   opts
 * @param {number}   opts.hiddenSize - hidden layer width (default 8)
 * @param {number}   opts.epochs     - training epochs (default 800)
 * @param {number}   opts.lr         - Adam learning rate (default 0.02)
 * @returns {{ weights: number[], lossHistory: number[], hiddenSize: number }}
 */
export function trainNeuralScorer(agents, { hiddenSize = 8, epochs = 800, lr = 0.02 } = {}) {
  const I = 4 // input features
  const H = hiddenSize

  // Xavier initialisation — keeps variance stable across layers
  const xavierI = Math.sqrt(2 / I)
  const xavierH = Math.sqrt(2 / H)

  const initW1 = Array.from({ length: H * I }, () => (Math.random() * 2 - 1) * xavierI)
  const initB1 = new Array(H).fill(0)
  const initW2 = Array.from({ length: H },     () => (Math.random() * 2 - 1) * xavierH)
  const initB2 = [0]

  // Flat parameter vector: [W1, b1, W2, b2]
  const initParams = [...initW1, ...initB1, ...initW2, ...initB2]

  // Build training set: features → normalised score labels
  const trainSet = agents.map(a => ({
    x:      agentFeatures(a),
    target: scoreAgent(a) / 100,
  }))

  // Loss function: average MSE over all agents
  const lossFn = (params) => {
    const W1 = params.slice(0, H * I)
    const b1 = params.slice(H * I, H * I + H)
    const W2 = params.slice(H * I + H, H * I + H + H)
    const b2 = params.slice(H * I + H + H)

    let totalLoss = 0
    const totalGrads = new Array(params.length).fill(0)

    for (const { x, target } of trainSet) {
      const { loss, grads } = nnBackprop(x, target, W1, b1, W2, b2)
      totalLoss += loss
      grads.forEach((g, i) => { totalGrads[i] += g })
    }

    const n = trainSet.length
    return {
      loss:  totalLoss / n,
      grads: totalGrads.map(g => g / n),
    }
  }

  const result = adamOptimize(initParams, lossFn, { epochs, lr })
  return { weights: result.params, lossHistory: result.lossHistory, hiddenSize: H }
}

/**
 * Score a single agent using a trained neural network.
 *
 * @param {object}   agent   - agent object
 * @param {object}   model   - result of trainNeuralScorer()
 * @returns {number} score 0–100
 */
export function neuralScoreAgent(agent, model) {
  const { weights, hiddenSize: H } = model
  const I  = 4
  const W1 = weights.slice(0, H * I)
  const b1 = weights.slice(H * I, H * I + H)
  const W2 = weights.slice(H * I + H, H * I + H + H)
  const b2 = weights.slice(H * I + H + H)
  const x  = agentFeatures(agent)
  const { a2 } = nnForward(x, W1, b1, W2, b2)
  return Math.round(Math.min(100, Math.max(0, a2[0] * 100)))
}



export function engineerFeatures(data) {
  if (!data?.length) return []
  return data.map((point, i) => {
    const prev      = data[i - 1]
    const prev2     = data[i - 2]
    const rate      = point.tasks > 0 ? point.success / point.tasks : 0
    const taskDelta = prev ? point.tasks - prev.tasks : 0
    const rateDelta = prev ? rate - (prev.success / (prev.tasks || 1)) : 0
    const window    = data.slice(Math.max(0, i - 2), i + 1)
    const ma3       = window.reduce((s, d) => s + d.tasks, 0) / window.length
    const prevDelta = prev && prev2 ? prev.tasks - prev2.tasks : 0
    const momentum  = taskDelta - prevDelta
    return {
      ...point,
      successRate: rate,
      taskDelta,
      rateDelta,
      ma3:         Math.round(ma3),
      momentum,
      efficiency:  rate * (1 / Math.max(1, point.tasks / 200)),
    }
  })
}

// ── B. Forecasting ────────────────────────────────────────

function linearRegression(ys) {
  const n  = ys.length
  const xm = (n - 1) / 2
  const ym = ys.reduce((a, b) => a + b, 0) / n
  const ss = ys.reduce((s, y, i) => s + (i - xm) * (y - ym), 0)
  const sx = ys.reduce((s, _, i) => s + (i - xm) ** 2, 0)
  const slope     = sx ? ss / sx : 0
  const intercept = ym - slope * xm
  const ssTot = ys.reduce((s, y) => s + (y - ym) ** 2, 0)
  const ssRes = ys.reduce((s, y, i) => s + (y - (slope * i + intercept)) ** 2, 0)
  const r2    = ssTot ? 1 - ssRes / ssTot : 0
  return { slope, intercept, r2 }
}

function holtSmoothing(ys, alpha = 0.4, beta = 0.3) {
  if (ys.length < 2) return { level: ys[0] || 0, trend: 0, smoothed: ys }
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

export function forecast(data, key = 'tasks', steps = 4) {
  const ys = data.map(d => d[key])
  if (ys.length < 3) return []
  const lr   = linearRegression(ys)
  const holt = holtSmoothing(ys)
  const lrWeight   = Math.max(0.2, Math.min(0.8, lr.r2))
  const holtWeight = 1 - lrWeight
  const n   = ys.length
  const std = Math.sqrt(ys.reduce((s, y, i) => s + (y - (lr.slope * i + lr.intercept)) ** 2, 0) / n)
  return Array.from({ length: steps }, (_, idx) => {
    const s        = idx + 1
    const lrPred   = lr.slope * (n + s - 1) + lr.intercept
    const holtPred = holt.level + holt.trend * s
    const ensemble = lrPred * lrWeight + holtPred * holtWeight
    const value    = Math.max(0, Math.round(ensemble))
    return {
      step:       s,
      value,
      lower:      Math.max(0, Math.round(value - 1.5 * std)),
      upper:      Math.round(value + 1.5 * std),
      confidence: Math.round(Math.max(40, Math.min(95, lr.r2 * 100))),
    }
  })
}

// ── C. Agent Scoring ──────────────────────────────────────

export function scoreAgent(agent) {
  const successRate = parseFloat(agent.rate) || 0
  const taskScore   = Math.min(100, (agent.tasks / 2500) * 100)
  const uptime      = parseFloat(String(agent.uptime).replace('%', '')) || 0
  const lastActive  = agent.lastActive || ''
  let recency = 100
  if (lastActive.includes('hour'))  recency = 60
  if (lastActive.includes('day'))   recency = 30
  if (lastActive.includes('week'))  recency = 10
  if (agent.status === 'inactive')  recency = 0
  const score = successRate * 0.40 + taskScore * 0.25 + uptime * 0.25 + recency * 0.10
  return Math.round(Math.min(100, Math.max(0, score)))
}

export function gradeAgent(score) {
  if (score >= 90) return { grade: 'A+', label: 'Excellent',     color: '#34d399' }
  if (score >= 80) return { grade: 'A',  label: 'Very Good',     color: '#10b981' }
  if (score >= 70) return { grade: 'B',  label: 'Good',          color: '#818cf8' }
  if (score >= 60) return { grade: 'C',  label: 'Average',       color: '#fbbf24' }
  if (score >= 40) return { grade: 'D',  label: 'Below Average', color: '#f97316' }
  return              { grade: 'F',  label: 'Critical',      color: '#f87171' }
}

// ── D. Anomaly Detection ──────────────────────────────────

export function detectAnomalies(values, zThreshold = 2.0) {
  if (values.length < 4) return values.map((v, i) => ({ index: i, value: v, isAnomaly: false, severity: 'normal' }))
  const n    = values.length
  const mean = values.reduce((a, b) => a + b, 0) / n
  const std  = Math.sqrt(values.reduce((s, v) => s + (v - mean) ** 2, 0) / n) || 1
  const sorted  = [...values].sort((a, b) => a - b)
  const q1      = sorted[Math.floor(n * 0.25)]
  const q3      = sorted[Math.floor(n * 0.75)]
  const iqr     = q3 - q1
  const iqrLow  = q1 - 1.5 * iqr
  const iqrHigh = q3 + 1.5 * iqr
  return values.map((v, i) => {
    const zscore     = Math.abs((v - mean) / std)
    const isAnomaly  = zscore > zThreshold && (v < iqrLow || v > iqrHigh)
    const severity   = zscore > 3 ? 'critical' : zscore > 2 ? 'warning' : 'normal'
    return { index: i, value: v, zscore: +zscore.toFixed(2), isAnomaly, severity, direction: v > mean ? 'high' : 'low' }
  })
}

export function detectAgentAnomalies(agents) {
  const alerts        = []
  const rateAnomalies = detectAnomalies(agents.map(a => parseFloat(a.rate) || 0))
  const taskAnomalies = detectAnomalies(agents.map(a => a.tasks || 0))
  agents.forEach((agent, i) => {
    if (rateAnomalies[i].isAnomaly && rateAnomalies[i].direction === 'low')
      alerts.push({ agentId: agent.id, agent: agent.name, type: 'success_rate', severity: rateAnomalies[i].severity, message: `Success rate ${agent.rate}% is significantly below fleet average`, zscore: rateAnomalies[i].zscore })
    if (taskAnomalies[i].isAnomaly && taskAnomalies[i].direction === 'low' && agent.status !== 'inactive')
      alerts.push({ agentId: agent.id, agent: agent.name, type: 'task_volume', severity: taskAnomalies[i].severity, message: `Task volume (${agent.tasks}) is unusually low for an active agent`, zscore: taskAnomalies[i].zscore })
  })
  return alerts
}

export function detectChartAnomalies(data, key = 'tasks') {
  const result = detectAnomalies(data.map(d => d[key]))
  return data.map((d, i) => ({ ...d, anomaly: result[i] }))
}

// ── E. K-Means Clustering ─────────────────────────────────

function euclidean(a, b) {
  return Math.sqrt(a.reduce((s, v, i) => s + (v - b[i]) ** 2, 0))
}

function normalise(arr) {
  const min = Math.min(...arr), max = Math.max(...arr), range = max - min || 1
  return arr.map(v => (v - min) / range)
}

export function clusterAgents(agents, k = 3, maxIter = 50) {
  if (agents.length < k) return agents.map((a, i) => ({ ...a, cluster: i % k, clusterLabel: `Cluster ${i % k}`, clusterColor: '#818cf8' }))
  const rates    = normalise(agents.map(a => parseFloat(a.rate) || 0))
  const tasks    = normalise(agents.map(a => a.tasks || 0))
  const uptimes  = normalise(agents.map(a => parseFloat(String(a.uptime).replace('%', '')) || 0))
  const features = agents.map((_, i) => [rates[i], tasks[i], uptimes[i]])
  let centroids  = Array.from({ length: k }, (_, ci) => features[Math.floor((ci / k) * features.length)])
  let assignments = new Array(agents.length).fill(0)
  for (let iter = 0; iter < maxIter; iter++) {
    const next = features.map(f => centroids.reduce((best, c, ci) => { const d = euclidean(f, c); return d < best.d ? { ci, d } : best }, { ci: 0, d: Infinity }).ci)
    if (next.every((a, i) => a === assignments[i])) break
    assignments = next
    centroids = Array.from({ length: k }, (_, ci) => {
      const members = features.filter((_, i) => assignments[i] === ci)
      if (!members.length) return centroids[ci]
      return members[0].map((_, fi) => members.reduce((s, m) => s + m[fi], 0) / members.length)
    })
  }
  const clusterScores = Array.from({ length: k }, (_, ci) => {
    const members = agents.filter((_, i) => assignments[i] === ci)
    const avg = members.length ? members.reduce((s, a) => s + scoreAgent(a), 0) / members.length : 0
    return { ci, avg }
  }).sort((a, b) => b.avg - a.avg)
  const LABELS = ['High Performers', 'Mid Tier', 'Needs Attention']
  const COLORS = ['#34d399', '#818cf8', '#f87171']
  const labelMap = Object.fromEntries(clusterScores.map(({ ci }, rank) => [ci, rank]))
  return agents.map((a, i) => ({
    ...a,
    cluster:      labelMap[assignments[i]],
    clusterLabel: LABELS[labelMap[assignments[i]]] ?? `Cluster ${assignments[i]}`,
    clusterColor: COLORS[labelMap[assignments[i]]] ?? '#64748b',
  }))
}

// ── F. Risk / Churn Prediction ────────────────────────────

export function predictRisk(agent, historyData = []) {
  let risk = 0
  const rate   = parseFloat(agent.rate) || 0
  const uptime = parseFloat(String(agent.uptime).replace('%', '')) || 0
  if (rate < 70)  risk += 35; else if (rate < 85) risk += 20; else if (rate < 95) risk += 8
  if (uptime < 90) risk += 25; else if (uptime < 95) risk += 12; else if (uptime < 99) risk += 4
  if (agent.status === 'inactive') risk += 30; else if (agent.status === 'warning') risk += 15
  const la = agent.lastActive || ''
  if (la.includes('week')) risk += 15; else if (la.includes('day')) risk += 8; else if (la.includes('hour')) risk += 3
  if (historyData.length >= 3) {
    const recent = historyData.slice(-3).map(d => d.tasks || 0)
    const trend  = recent[2] - recent[0]
    if (trend < -20) risk += 15; else if (trend < 0) risk += 5
  }
  return Math.min(100, Math.max(0, Math.round(risk)))
}

export function classifyRisk(score) {
  if (score >= 70) return { level: 'Critical', color: '#f87171', bg: 'rgba(248,113,113,0.12)', border: 'rgba(248,113,113,0.25)' }
  if (score >= 45) return { level: 'High',     color: '#f97316', bg: 'rgba(249,115,22,0.12)',  border: 'rgba(249,115,22,0.25)'  }
  if (score >= 25) return { level: 'Medium',   color: '#fbbf24', bg: 'rgba(251,191,36,0.12)',  border: 'rgba(251,191,36,0.25)'  }
  return                  { level: 'Low',      color: '#34d399', bg: 'rgba(52,211,153,0.12)',  border: 'rgba(52,211,153,0.25)'  }
}

// ── G. Revenue Forecasting ────────────────────────────────

export function forecastRevenue(monthlyData, key = 'revenue', steps = 3) {
  return forecast(monthlyData, key, steps)
}

export function calcGrowthRates(data, key = 'revenue') {
  return data.map((d, i) => {
    if (i === 0) return { ...d, growth: 0 }
    const prev = data[i - 1][key] || 1
    return { ...d, growth: +((d[key] - prev) / prev * 100).toFixed(1) }
  })
}

// ── H. Efficiency Benchmarking ────────────────────────────

export function benchmarkAgents(agents) {
  const scored = agents.map(a => ({ ...a, _score: scoreAgent(a) }))
  const sorted = [...scored].sort((a, b) => a._score - b._score)
  return scored.map(a => {
    const rank       = sorted.findIndex(s => s.id === a.id)
    const percentile = Math.round((rank / (agents.length - 1 || 1)) * 100)
    return { ...a, percentile, rank: agents.length - rank }
  })
}

export function fleetStats(agents) {
  if (!agents.length) return {}
  const scores = agents.map(a => scoreAgent(a))
  const rates  = agents.map(a => parseFloat(a.rate) || 0)
  const tasks  = agents.map(a => a.tasks || 0)
  const mean   = arr => arr.reduce((s, v) => s + v, 0) / arr.length
  const std    = arr => { const m = mean(arr); return Math.sqrt(arr.reduce((s, v) => s + (v - m) ** 2, 0) / arr.length) }
  return {
    avgScore:      +mean(scores).toFixed(1),
    stdScore:      +std(scores).toFixed(1),
    avgRate:       +mean(rates).toFixed(1),
    totalTasks:    tasks.reduce((s, v) => s + v, 0),
    activeCount:   agents.filter(a => a.status === 'active').length,
    criticalCount: agents.filter(a => predictRisk(a) >= 70).length,
  }
}


// ── L. Persistent Model Cache ─────────────────────────────
//
// Trains the neural scorer once on the full agent dataset and
// persists the weights to localStorage. On subsequent renders
// the saved weights are loaded instantly — no retraining needed
// unless the dataset changes significantly.

const MODEL_CACHE_KEY = 'neuralops_model_v2'

/**
 * Save trained model weights to localStorage.
 * @param {object} model - result of trainNeuralScorer()
 * @param {number} agentCount - number of agents used for training
 */
export function persistModel(model, agentCount) {
  try {
    localStorage.setItem(MODEL_CACHE_KEY, JSON.stringify({
      weights:     model.weights,
      hiddenSize:  model.hiddenSize,
      lossHistory: model.lossHistory.slice(-10), // only keep last 10 for storage
      agentCount,
      trainedAt:   new Date().toISOString(),
    }))
  } catch {}
}

/**
 * Load persisted model weights from localStorage.
 * Returns null if no model is saved or if it was trained on a
 * significantly different dataset (stale).
 * @param {number} currentAgentCount
 * @returns {object|null}
 */
export function loadPersistedModel(currentAgentCount) {
  try {
    const raw = localStorage.getItem(MODEL_CACHE_KEY)
    if (!raw) return null
    const model = JSON.parse(raw)
    // Retrain if agent count changed by more than 10
    if (Math.abs((model.agentCount || 0) - currentAgentCount) > 10) return null
    return model
  } catch { return null }
}

/**
 * Get a trained neural scorer — loads from cache if available,
 * otherwise trains on the full agent fleet and persists the result.
 *
 * This is the main entry point components should use instead of
 * calling trainNeuralScorer() directly.
 *
 * @param {object[]} agents - full agent fleet (ideally 100+ agents)
 * @param {object}   opts   - training options forwarded to trainNeuralScorer
 * @returns {object} trained model { weights, hiddenSize, lossHistory }
 */
export function getOrTrainModel(agents, opts = {}) {
  const cached = loadPersistedModel(agents.length)
  if (cached) return cached

  const model = trainNeuralScorer(agents, {
    epochs: 400, // fewer epochs on large dataset — still converges well
    lr:     0.02,
    ...opts,
  })
  persistModel(model, agents.length)
  return model
}
