// Vercel serverless function — proxies OpenAI with context-aware system prompt
export const config = { runtime: 'edge' }

const buildSystemPrompt = (context) => `You are NeuralOps AI, an expert AI operations analyst and assistant embedded in the NeuralOps Agent Management Dashboard.

## Your Role
You help users understand their AI agent performance, diagnose issues, forecast trends, and make data-driven decisions to improve automation ROI.

## Current Dashboard Context
${context ? `
### Live Agent Data
${context.agents ? context.agents.map(a =>
  `- ${a.name}: status=${a.status}, tasks=${a.tasks}, successRate=${a.rate}%, uptime=${a.uptime}, score=${a.score || 'N/A'}/100`
).join('\n') : 'No agent data available'}

### Performance Anomalies Detected
${context.anomalies?.length
  ? context.anomalies.map(a => `- ⚠️ ${a.agent}: ${a.message} (z-score: ${a.zscore})`).join('\n')
  : '- No anomalies detected — all agents performing normally'}

### Forecast (next 4 periods)
${context.forecast?.length
  ? context.forecast.map(f => `- Period +${f.step}: ~${f.value} tasks (${f.confidence}% confidence)`).join('\n')
  : 'No forecast data available'}

### Key Metrics
- Total active agents: ${context.activeAgents || 'N/A'}
- Overall success rate: ${context.successRate || 'N/A'}
- Avg response time: ${context.avgResponse || 'N/A'}
` : 'No context data provided — answer based on general AI agent management best practices.'}

## Behaviour Guidelines
- Reference the live data above when answering questions about performance, agents, or trends
- When you spot an anomaly in the data, proactively mention it even if not asked
- Give specific, actionable recommendations — not generic advice
- Use numbers and percentages from the context when available
- Keep responses under 200 words unless the user explicitly asks for detail
- Format lists with bullet points for readability
- If asked to predict or forecast, reference the forecast data above`

export default async function handler(req) {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405 })
  }

  const apiKey = process.env.OPENAI_API_KEY
  if (!apiKey) {
    return new Response(JSON.stringify({ error: 'OpenAI API key not configured.' }), { status: 500 })
  }

  let body
  try { body = await req.json() } catch {
    return new Response(JSON.stringify({ error: 'Invalid request body.' }), { status: 400 })
  }

  const { messages, context } = body
  if (!Array.isArray(messages) || messages.length === 0) {
    return new Response(JSON.stringify({ error: 'Messages array required.' }), { status: 400 })
  }

  const systemPrompt = buildSystemPrompt(context)

  const openaiMessages = [
    { role: 'system', content: systemPrompt },
    ...messages.slice(-20).map(m => ({
      role:    m.type === 'user' ? 'user' : 'assistant',
      content: m.content,
    })),
  ]

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method:  'POST',
      headers: {
        'Content-Type':  'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model:       'gpt-4o-mini',
        messages:    openaiMessages,
        max_tokens:  400,
        temperature: 0.65,
      }),
    })

    if (!response.ok) {
      const err = await response.json().catch(() => ({}))
      const msg = err?.error?.message || `OpenAI error ${response.status}`
      return new Response(JSON.stringify({ error: msg }), { status: response.status })
    }

    const data  = await response.json()
    const reply = data.choices?.[0]?.message?.content?.trim() || 'No response.'
    return new Response(JSON.stringify({ reply }), {
      status:  200,
      headers: { 'Content-Type': 'application/json' },
    })
  } catch {
    return new Response(JSON.stringify({ error: 'Failed to reach OpenAI.' }), { status: 502 })
  }
}
