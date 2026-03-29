# NeuralOps — AI Agent Management Dashboard

A premium, production-ready SaaS dashboard for managing AI agents, tracking revenue, and monitoring performance — built with React 18, Tailwind CSS, and Recharts.

## ✨ Features

- **AI Agent Management** — Create, configure, pause/resume, and monitor agents with real-time status indicators
- **Analytics** — Interactive charts with weekly performance, agent distribution, and detailed metrics tables
- **Revenue Tracking** — Full financial dashboard with KPIs, area/bar charts, revenue sources, and transaction management with CSV export
- **Real-time Chat** — AI assistant with streaming text animation, chat history persistence, and 15-language responses
- **Multi-language UI** — 15 languages including English, Spanish, French, German, Chinese, Japanese, Arabic (RTL), and more
- **Multi-user Auth** — Register/login with SHA-256 hashed passwords, rate limiting, and session persistence
- **Profile Management** — Editable profile with photo upload (base64), name, role
- **Settings** — Notifications, security (password change, 2FA), API keys, data export/import
- **Dark Mode** — Deep navy glassmorphism design optimized for enterprise use
- **Responsive** — Full mobile/tablet support with collapsible sidebar

## 🚀 Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3004](http://localhost:3004) — register a new account to get started.

## 🏗️ Build for Production

```bash
npm run build
npm run preview
```

## 🌐 Deploy to Vercel

```bash
npm i -g vercel
vercel --prod
```

Security headers, caching, and SPA rewrites are pre-configured in `vercel.json`.

## 📁 Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Sidebar.jsx      # Collapsible navigation
│   ├── AgentStatusCard  # Agent status list
│   ├── ActivityChart    # Area chart with range selector
│   ├── StatsCard        # KPI metric cards
│   ├── RecentTasks      # Task feed
│   ├── SkeletonCard     # Loading skeletons
│   └── EmptyState       # Empty state illustrations
├── pages/               # Route-level pages
│   ├── Dashboard.jsx    # Bento grid overview
│   ├── Agents.jsx       # Agent CRUD with modals
│   ├── Analytics.jsx    # Charts & performance table
│   ├── Revenue.jsx      # Financial dashboard
│   ├── Chat.jsx         # AI chat with streaming
│   └── Settings.jsx     # App configuration
├── utils/
│   ├── auth.js          # Multi-user auth (SHA-256, rate limiting)
│   └── i18n.js          # 15-language translations + chat strings
└── App.jsx              # Root with error boundary & routing
```

## 🔐 Security

- Passwords hashed with SHA-256 + salt via Web Crypto API
- Login rate limiting (5 attempts per 15 minutes)
- Security headers via Vercel (X-Frame-Options, HSTS, CSP)
- No sensitive data in source code

## 🌍 Supported Languages

English, Spanish, French, German, Portuguese, Italian, Russian, Chinese, Japanese, Korean, Hindi, Arabic (RTL), Turkish, Dutch, Polish, Swahili

## 📄 License

MIT © NeuralOps
