import React, { useState, useRef, useEffect } from 'react'
import EmptyState from '../components/EmptyState'
import { getChatUI, getBotResponses, getGreeting, getLang } from '../utils/i18n'

const makeInitial = () => [
  { id: 1, type: 'bot', content: getGreeting(), ts: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), streaming: false },
]

// Pick a non-repeating response
let lastUsed = []
const getResponse = () => {
  const responses = getBotResponses()
  const available = responses.filter((_, i) => !lastUsed.includes(i))
  const pool = available.length > 0 ? available : responses
  const idx = responses.indexOf(pool[Math.floor(Math.random() * pool.length)])
  lastUsed = [...lastUsed.slice(-3), idx]
  return responses[idx]
}

function StreamingMessage({ content }) {
  const [displayed, setDisplayed] = useState('')
  const [done, setDone] = useState(false)

  useEffect(() => {
    let i = 0
    const interval = setInterval(() => {
      if (i < content.length) {
        setDisplayed(content.slice(0, i + 1))
        i++
      } else {
        setDone(true)
        clearInterval(interval)
      }
    }, 18)
    return () => clearInterval(interval)
  }, [content])

  return (
    <span>
      {displayed}
      {!done && <span className="stream-cursor" aria-hidden="true" />}
    </span>
  )
}

export default function Chat({ messages: propMessages, setMessages: setPropMessages, context }) {
  const [messages, setMessagesLocal] = useState(() =>
    propMessages && propMessages.length > 0 ? propMessages : makeInitial()
  )
  const [input, setInput]   = useState('')
  const [typing, setTyping] = useState(false)
  const [ui, setUi]         = useState(getChatUI)
  const endRef   = useRef(null)
  const inputRef = useRef(null)

  // Update UI strings and reset greeting when language changes
  useEffect(() => {
    const handler = () => {
      setUi(getChatUI())
      lastUsed = []
      // Only reset if messages is just the initial greeting
      setMessagesLocal(prev => {
        if (prev.length === 1 && prev[0].type === 'bot') {
          const next = makeInitial()
          if (setPropMessages) setPropMessages(next)
          return next
        }
        return prev
      })
    }
    window.addEventListener('neuralops_lang_change', handler)
    return () => window.removeEventListener('neuralops_lang_change', handler)
  }, [])

  // Wrapper that syncs to parent (for persistence)
  const setMessages = (updater) => {
    setMessagesLocal(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater
      if (setPropMessages) setPropMessages(next)
      return next
    })
  }

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages, typing])

  const send = async () => {
    if (!input.trim()) return
    const userMsg = { id: Date.now(), type: 'user', content: input, ts: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), streaming: false }
    const updatedMsgs = [...messages, userMsg]
    setMessages(() => updatedMsgs)
    setInput('')
    setTyping(true)

    try {
      const res = await fetch('/api/chat', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ messages: updatedMsgs, context }),
      })

      const data = await res.json()
      const reply = data.reply || data.error || getResponse()

      setTyping(false)
      setMessages(p => [...p, {
        id:        Date.now() + 1,
        type:      'bot',
        content:   reply,
        ts:        new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        streaming: true,
      }])
    } catch {
      // Fallback to local responses if API unavailable
      const reply = getResponse()
      setTyping(false)
      setMessages(p => [...p, {
        id:        Date.now() + 1,
        type:      'bot',
        content:   reply,
        ts:        new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        streaming: true,
      }])
    }
  }

  const onKey = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] max-h-[800px] animate-in">
      {/* Chat header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06] flex-shrink-0" style={{ background: 'rgba(255,255,255,0.02)' }}>
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', boxShadow: '0 0 16px rgba(99,102,241,0.35)' }} aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
              </svg>
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2" style={{ background: '#34d399', boxShadow: '0 0 8px rgba(52,211,153,0.8)', borderColor: '#090e1a' }} aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-200">AI Assistant</h2>
            <p className="text-xs font-medium" style={{ color: '#34d399' }}>{ui.online}</p>
          </div>
        </div>
        <button className="btn-ghost p-2" aria-label="More options">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="12" cy="19" r="1.5"/></svg>
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4" style={{ background: 'rgba(0,0,0,0.15)' }} role="log" aria-label="Chat messages" aria-live="polite">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex items-end gap-2.5 max-w-sm lg:max-w-lg ${msg.type === 'user' ? 'flex-row-reverse' : ''}`}>
              {/* Avatar */}
              <div
                className="w-7 h-7 rounded-xl flex items-center justify-center flex-shrink-0 text-white text-[10px] font-bold"
                style={msg.type === 'user'
                  ? { background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', boxShadow: '0 0 10px rgba(99,102,241,0.3)' }
                  : { background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }
                }
                aria-hidden="true"
              >
                {msg.type === 'user' ? 'AU' : (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#818cf8" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                )}
              </div>

              {/* Bubble */}
              <div
                className="px-4 py-3 rounded-2xl text-sm leading-relaxed"
                style={msg.type === 'user'
                  ? { background: 'linear-gradient(135deg,#4f46e5,#7c3aed)', color: '#f1f5f9', borderBottomRightRadius: 4, boxShadow: '0 4px 14px rgba(99,102,241,0.3)' }
                  : { background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', color: '#cbd5e1', borderBottomLeftRadius: 4 }
                }
              >
                <p className="whitespace-pre-wrap">
                  {msg.streaming ? <StreamingMessage content={msg.content} /> : msg.content}
                </p>
                <p className="text-[10px] mt-1.5 opacity-50">{msg.ts}</p>
              </div>
            </div>
          </div>
        ))}

        {/* Typing indicator */}
        {typing && (
          <div className="flex justify-start" aria-label="AI is typing" aria-live="polite">
            <div className="flex items-end gap-2.5">
              <div className="w-7 h-7 rounded-xl flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }} aria-hidden="true">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#818cf8" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
              </div>
              <div className="px-4 py-3 rounded-2xl" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', borderBottomLeftRadius: 4 }}>
                <div className="flex gap-1 items-center h-4">
                  {[0, 0.2, 0.4].map((d, i) => (
                    <span key={i} className="w-1.5 h-1.5 rounded-full animate-bounce" style={{ background: '#6366f1', animationDelay: `${d}s` }} aria-hidden="true" />
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Input bar */}
      <div className="p-4 border-t border-white/[0.06] flex-shrink-0" style={{ background: 'rgba(255,255,255,0.02)' }}>
        <div className="flex items-end gap-2 rounded-2xl px-3 py-2 transition-all duration-200" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
          onFocusCapture={e => e.currentTarget.style.borderColor = 'rgba(99,102,241,0.4)'}
          onBlurCapture={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'}
        >
          <button className="btn-ghost p-1.5 flex-shrink-0" aria-label="Attach file">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>
          </button>
          <textarea
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={onKey}
            placeholder={ui.placeholder}
            aria-label="Message input"
            rows={1}
            className="flex-1 bg-transparent text-sm text-slate-200 placeholder-slate-600 resize-none outline-none py-1"
            style={{ minHeight: 24, maxHeight: 96 }}
          />
          <button className="btn-ghost p-1.5 flex-shrink-0" aria-label="Voice input">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>
          </button>
          <button
            onClick={send}
            disabled={!input.trim()}
            aria-label="Send message"
            className="p-2 rounded-xl flex-shrink-0 transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed"
            style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', boxShadow: input.trim() ? '0 4px 12px rgba(99,102,241,0.4)' : 'none' }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
          </button>
        </div>
        <p className="text-[10px] text-slate-700 text-center mt-2">{ui.hint}</p>
      </div>
    </div>
  )
}
