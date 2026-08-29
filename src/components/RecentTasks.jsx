import React from 'react'

const tasks = [
  { id: 1, title: 'Process customer inquiry',  agent: 'Support Agent',   status: 'completed',  time: '2 min ago'  },
  { id: 2, title: 'Generate monthly report',   agent: 'Analytics Agent', status: 'in-progress', time: '5 min ago'  },
  { id: 3, title: 'Send welcome email',        agent: 'Email Agent',     status: 'completed',  time: '8 min ago'  },
  { id: 4, title: 'Analyze user feedback',     agent: 'Data Agent',      status: 'failed',     time: '12 min ago' },
  { id: 5, title: 'Update product catalog',    agent: 'Content Agent',   status: 'completed',  time: '15 min ago' },
]

const statusCfg = {
  completed:    { color: '#34d399', bg: 'rgba(52,211,153,0.1)',  border: 'rgba(52,211,153,0.2)',  label: 'Done'        },
  'in-progress':{ color: '#818cf8', bg: 'rgba(129,140,248,0.1)', border: 'rgba(129,140,248,0.2)', label: 'Running'     },
  failed:       { color: '#f87171', bg: 'rgba(248,113,113,0.1)', border: 'rgba(248,113,113,0.2)', label: 'Failed'      },
}

const StatusDot = ({ status }) => {
  const cfg = statusCfg[status]
  return (
    <span
      className="w-2 h-2 rounded-full flex-shrink-0 mt-1.5"
      style={{ background: cfg.color, boxShadow: status === 'in-progress' ? `0 0 6px ${cfg.color}` : 'none' }}
      aria-hidden="true"
    />
  )
}

export default function RecentTasks() {
  return (
    <section className="card h-full" aria-label="Recent tasks">
      <div className="flex items-center justify-between mb-5">
        <h2 className="card-title">Recent Tasks</h2>
        <button className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors">
          View all →
        </button>
      </div>

      <ol className="space-y-1" aria-label="Task list">
        {tasks.map((task) => {
          const cfg = statusCfg[task.status]
          return (
            <li
              key={task.id}
              className="flex items-start gap-3 p-3 rounded-xl transition-all duration-200 group cursor-default"
              style={{ borderRadius: 12 }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              <StatusDot status={task.status} />

              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-300 truncate group-hover:text-slate-100 transition-colors">
                  {task.title}
                </p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="12" cy="8" r="3"/><path d="M8 21v-1a4 4 0 0 1 8 0v1"/>
                  </svg>
                  <span className="text-xs text-slate-600">{task.agent}</span>
                  <span className="text-slate-700">·</span>
                  <span className="text-xs text-slate-600">{task.time}</span>
                </div>
              </div>

              <span
                className="text-[10px] font-bold uppercase tracking-wide flex-shrink-0 px-2 py-0.5 rounded-full"
                style={{ color: cfg.color, background: cfg.bg, border: `1px solid ${cfg.border}` }}
              >
                {cfg.label}
              </span>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
