import React from 'react'

export default function Header({ onMenuClick, onNotifClick, onProfileClick, unreadCount }) {
  return (
    <header
      role="banner"
      className="flex items-center justify-between h-16 px-6 flex-shrink-0 border-b border-white/[0.06] sticky top-0 z-30"
      style={{ background: 'rgba(9,14,26,0.85)', backdropFilter: 'blur(16px)' }}
    >
      {/* Left */}
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          className="lg:hidden btn-ghost p-2"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
          </svg>
        </button>

        <div className="relative">
          <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            type="search"
            placeholder="Search agents, tasks…"
            aria-label="Search"
            className="input-field pl-9 w-64 sm:w-80 text-sm"
          />
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-2">
        {/* Status pill */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full" style={{ background: 'rgba(52,211,153,0.08)', border: '1px solid rgba(52,211,153,0.15)' }}>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" aria-hidden="true" />
          <span className="text-xs font-medium text-emerald-400">All systems operational</span>
        </div>

        {/* Notifications */}
        <button
          onClick={onNotifClick}
          aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
          className="relative btn-ghost p-2.5"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
            <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
          </svg>
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 border-2 border-surface-900" aria-hidden="true" />
          )}
        </button>

        {/* Avatar */}
        <button
          onClick={onProfileClick}
          aria-label="Open profile menu"
          className="flex items-center gap-2.5 pl-3 border-l border-white/[0.08] ml-1"
        >
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold" style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', boxShadow: '0 0 12px rgba(99,102,241,0.3)' }} aria-hidden="true">
            AU
          </div>
          <div className="hidden md:block text-left">
            <p className="text-sm font-semibold text-slate-200 leading-tight">Admin User</p>
            <p className="text-xs text-slate-500">admin@example.com</p>
          </div>
        </button>
      </div>
    </header>
  )
}
