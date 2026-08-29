import React from 'react'

const illustrations = {
  agents: (
    <svg width="120" height="120" viewBox="0 0 120 120" fill="none" aria-hidden="true">
      <circle cx="60" cy="60" r="56" fill="rgba(99,102,241,0.06)" stroke="rgba(99,102,241,0.15)" strokeWidth="1.5"/>
      <circle cx="60" cy="44" r="16" fill="rgba(99,102,241,0.12)" stroke="rgba(99,102,241,0.3)" strokeWidth="1.5"/>
      <circle cx="60" cy="44" r="8" fill="rgba(99,102,241,0.2)" stroke="rgba(129,140,248,0.5)" strokeWidth="1.5"/>
      <path d="M36 88c0-13.3 10.7-24 24-24s24 10.7 24 24" stroke="rgba(99,102,241,0.3)" strokeWidth="1.5" strokeLinecap="round"/>
      <circle cx="28" cy="60" r="8" fill="rgba(139,92,246,0.1)" stroke="rgba(139,92,246,0.25)" strokeWidth="1.5"/>
      <circle cx="92" cy="60" r="8" fill="rgba(139,92,246,0.1)" stroke="rgba(139,92,246,0.25)" strokeWidth="1.5"/>
      <line x1="36" y1="60" x2="44" y2="60" stroke="rgba(99,102,241,0.2)" strokeWidth="1.5" strokeDasharray="3 2"/>
      <line x1="76" y1="60" x2="84" y2="60" stroke="rgba(99,102,241,0.2)" strokeWidth="1.5" strokeDasharray="3 2"/>
    </svg>
  ),
  tasks: (
    <svg width="120" height="120" viewBox="0 0 120 120" fill="none" aria-hidden="true">
      <circle cx="60" cy="60" r="56" fill="rgba(16,185,129,0.05)" stroke="rgba(16,185,129,0.12)" strokeWidth="1.5"/>
      <rect x="32" y="36" width="56" height="48" rx="8" fill="rgba(16,185,129,0.08)" stroke="rgba(16,185,129,0.2)" strokeWidth="1.5"/>
      <line x1="44" y1="52" x2="76" y2="52" stroke="rgba(16,185,129,0.3)" strokeWidth="1.5" strokeLinecap="round"/>
      <line x1="44" y1="62" x2="68" y2="62" stroke="rgba(16,185,129,0.2)" strokeWidth="1.5" strokeLinecap="round"/>
      <line x1="44" y1="72" x2="60" y2="72" stroke="rgba(16,185,129,0.15)" strokeWidth="1.5" strokeLinecap="round"/>
      <circle cx="80" cy="76" r="12" fill="rgba(16,185,129,0.15)" stroke="rgba(52,211,153,0.4)" strokeWidth="1.5"/>
      <polyline points="75,76 79,80 85,72" stroke="#34d399" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  analytics: (
    <svg width="120" height="120" viewBox="0 0 120 120" fill="none" aria-hidden="true">
      <circle cx="60" cy="60" r="56" fill="rgba(139,92,246,0.05)" stroke="rgba(139,92,246,0.12)" strokeWidth="1.5"/>
      <rect x="28" y="80" width="12" height="20" rx="3" fill="rgba(99,102,241,0.2)" stroke="rgba(99,102,241,0.3)" strokeWidth="1.5"/>
      <rect x="46" y="64" width="12" height="36" rx="3" fill="rgba(99,102,241,0.25)" stroke="rgba(99,102,241,0.35)" strokeWidth="1.5"/>
      <rect x="64" y="48" width="12" height="52" rx="3" fill="rgba(99,102,241,0.3)" stroke="rgba(129,140,248,0.4)" strokeWidth="1.5"/>
      <rect x="82" y="36" width="12" height="64" rx="3" fill="rgba(99,102,241,0.35)" stroke="rgba(129,140,248,0.5)" strokeWidth="1.5"/>
      <polyline points="28,72 46,58 64,44 82,32" stroke="rgba(167,139,250,0.6)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="4 3"/>
    </svg>
  ),
  chat: (
    <svg width="120" height="120" viewBox="0 0 120 120" fill="none" aria-hidden="true">
      <circle cx="60" cy="60" r="56" fill="rgba(99,102,241,0.05)" stroke="rgba(99,102,241,0.12)" strokeWidth="1.5"/>
      <rect x="24" y="36" width="52" height="32" rx="10" fill="rgba(99,102,241,0.1)" stroke="rgba(99,102,241,0.25)" strokeWidth="1.5"/>
      <path d="M24 68l8 8v-8" fill="rgba(99,102,241,0.1)" stroke="rgba(99,102,241,0.25)" strokeWidth="1.5" strokeLinejoin="round"/>
      <rect x="44" y="56" width="52" height="28" rx="10" fill="rgba(139,92,246,0.1)" stroke="rgba(139,92,246,0.25)" strokeWidth="1.5"/>
      <path d="M96 84l-8 8v-8" fill="rgba(139,92,246,0.1)" stroke="rgba(139,92,246,0.25)" strokeWidth="1.5" strokeLinejoin="round"/>
      <line x1="34" y1="48" x2="66" y2="48" stroke="rgba(99,102,241,0.3)" strokeWidth="1.5" strokeLinecap="round"/>
      <line x1="34" y1="56" x2="54" y2="56" stroke="rgba(99,102,241,0.2)" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  ),
}

export default function EmptyState({ type = 'agents', title, description, action, onAction }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-8 text-center animate-in">
      <div className="mb-6 opacity-90">
        {illustrations[type] || illustrations.agents}
      </div>
      <h3 className="text-lg font-semibold text-slate-200 mb-2">{title}</h3>
      <p className="text-sm text-slate-500 max-w-xs leading-relaxed mb-6">{description}</p>
      {action && (
        <button onClick={onAction} className="btn-primary">
          {action}
        </button>
      )}
    </div>
  )
}
