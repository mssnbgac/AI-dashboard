const USERS_KEY   = 'neuralops_users'
const SESSION_KEY = 'neuralops_session'

// ── Password hashing (SHA-256 via Web Crypto) ────────────
export const hashPassword = async (password) => {
  const encoder = new TextEncoder()
  const data     = encoder.encode(password + 'neuralops_salt_v1')
  const hashBuf  = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(hashBuf)).map(b => b.toString(16).padStart(2, '0')).join('')
}

// ── Storage helpers ──────────────────────────────────────
export const getUsers = () => {
  try { return JSON.parse(localStorage.getItem(USERS_KEY) || '[]') } catch { return [] }
}
const saveUsers = (users) => {
  try { localStorage.setItem(USERS_KEY, JSON.stringify(users)) } catch (e) { console.error('Storage error:', e) }
}

export const getSession = () => {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null') } catch { return null }
}
export const saveSession = (user) => {
  try { localStorage.setItem(SESSION_KEY, JSON.stringify(user)) } catch {}
}
export const clearSession = () => {
  try { localStorage.removeItem(SESSION_KEY) } catch {}
}

// ── Validation ───────────────────────────────────────────
const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
const validatePassword = (pass) => {
  if (pass.length < 8) return 'Password must be at least 8 characters.'
  if (!/[A-Z]/.test(pass) && !/[0-9]/.test(pass)) return 'Password must contain a number or uppercase letter.'
  return null
}

// ── Rate limiting (max 5 failed attempts per 15 min) ─────
const ATTEMPTS_KEY = 'neuralops_login_attempts'
const getAttempts = (email) => {
  try {
    const data = JSON.parse(localStorage.getItem(ATTEMPTS_KEY) || '{}')
    const entry = data[email]
    if (!entry) return { count: 0, until: 0 }
    if (Date.now() > entry.until + 15 * 60 * 1000) return { count: 0, until: 0 }
    return entry
  } catch { return { count: 0, until: 0 } }
}
const recordAttempt = (email, success) => {
  try {
    const data = JSON.parse(localStorage.getItem(ATTEMPTS_KEY) || '{}')
    if (success) { delete data[email] }
    else {
      const prev = data[email] || { count: 0, until: 0 }
      data[email] = { count: prev.count + 1, until: Date.now() }
    }
    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(data))
  } catch {}
}

// ── Auth functions ───────────────────────────────────────
export const register = async (name, email, password) => {
  if (!name?.trim())          return { error: 'Name is required.' }
  if (!validateEmail(email))  return { error: 'Please enter a valid email address.' }
  const passErr = validatePassword(password)
  if (passErr)                return { error: passErr }

  const users = getUsers()
  if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
    return { error: 'An account with this email already exists.' }
  }

  const hashed = await hashPassword(password)
  const user = {
    id:        Date.now().toString(),
    name:      name.trim(),
    email:     email.toLowerCase().trim(),
    password:  hashed,
    avatar:    null,
    role:      'User',
    createdAt: new Date().toISOString(),
  }
  saveUsers([...users, user])
  const session = { id: user.id, name: user.name, email: user.email, avatar: user.avatar, role: user.role, createdAt: user.createdAt }
  saveSession(session)
  return { user: session }
}

export const login = async (email, password) => {
  if (!validateEmail(email)) return { error: 'Please enter a valid email address.' }

  const attempts = getAttempts(email)
  if (attempts.count >= 5) {
    const mins = Math.ceil((attempts.until + 15 * 60 * 1000 - Date.now()) / 60000)
    return { error: `Too many failed attempts. Try again in ${mins} minute${mins !== 1 ? 's' : ''}.` }
  }

  const users  = getUsers()
  const hashed = await hashPassword(password)
  const user   = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === hashed)

  if (!user) {
    recordAttempt(email, false)
    return { error: 'Invalid email or password.' }
  }

  recordAttempt(email, true)
  const session = { id: user.id, name: user.name, email: user.email, avatar: user.avatar, role: user.role, createdAt: user.createdAt }
  saveSession(session)
  return { user: session }
}

export const updateProfile = (id, updates) => {
  const users   = getUsers()
  const updated = users.map(u => u.id === id ? { ...u, ...updates } : u)
  saveUsers(updated)
  const user    = updated.find(u => u.id === id)
  if (!user) return null
  const session = { id: user.id, name: user.name, email: user.email, avatar: user.avatar, role: user.role, createdAt: user.createdAt }
  saveSession(session)
  return session
}

// ── Subscription helpers ─────────────────────────────────
const SUB_KEY = 'neuralops_subscription'

export const getSubscription = () => {
  try { return JSON.parse(localStorage.getItem(SUB_KEY) || 'null') } catch { return null }
}

export const setSubscription = (data) => {
  try { localStorage.setItem(SUB_KEY, JSON.stringify(data)) } catch {}
}

export const clearSubscription = () => {
  try { localStorage.removeItem(SUB_KEY) } catch {}
}

export const isPro = () => {
  const sub = getSubscription()
  if (!sub) return false
  if (sub.status !== 'active') return false
  // Check expiry if present
  if (sub.expiresAt && Date.now() > new Date(sub.expiresAt).getTime()) return false
  return true
}
