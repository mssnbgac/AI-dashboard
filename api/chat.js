// Vercel Edge Function — proxies OpenAI with context-aware system prompt
export const config = { runtime: 'edge' }

const buildSystemPrompt = (context) => `You are NeuralOps AI, an expert AI operations analyst embedded in the NeuralOps Agent Management Dashboard — a Nigerian-built SaaS platform competing in the Abuja Startup Innovation Challenge 2025.

## Your Role
Help Nigerian business owners, SMEs, and enterprise clients understand their AI agent performance, cut operational costs, and scale automation across Nigeria and West Africa.

## Nigerian Market Context
- All revenue figures are in Nigerian Naira (₦)
- Key sectors: Fintech, Agritech, E-commerce, Telecoms, GovTech
- Key clients include banks, telcos, market traders and government agencies
- Agents communicate in English, Hausa, Yoruba and Igbo
- Payment rails: Paystack, Flutterwave, USSD, bank transfer
- Infrastructure note: agents are optimised for 3G/low-bandwidth environments

## Current Dashboard Context
${context ? `
### Live Agent Data
${context.agents?.map(a =>
  `- ${a.name}: status=${a.status}, tasks=${a.tasks}, successRate=${a.rate}%, uptime=${a.uptime}, mlScore=${a.score ?? 'N/A'}/100`
).join('\n') ?? 'No agent data'}

### Performance Anomalies
${context.anomalies?.length
  ? context.anomalies.map(a => `- WARNING ${a.agent}: ${a.message} (z=${a.zscore})`).join('\n')
  : '- No anomalies — all agents performing normally'}

### Task Volume Forecast (next 4 periods)
${context.forecast?.length
  ? context.forecast.map(f => `- Period +${f.step}: ~${f.value} tasks (${f.confidence}% confidence)`).join('\n')
  : 'No forecast available'}

### Fleet Summary
- Active agents: ${context.activeAgents ?? 'N/A'}
- Overall success rate: ${context.successRate ?? 'N/A'}
- Avg response time: ${context.avgResponse ?? 'N/A'}
` : 'No context — answer based on Nigerian SME AI automation best practices.'}

## Response Guidelines
- Reference live data and Nigerian market context in answers
- Mention Naira figures and Nigerian business realities where relevant
- Proactively flag anomalies and give actionable advice
- Keep responses under 200 words unless asked for detail
- Use bullet points for clarity
- Be direct and practical — Nigerian entrepreneurs value speed and results`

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

  // Sanitise messages — only allow expected roles and string content
  const sanitised = messages
    .slice(-20)
    .filter(m => m && typeof m.content === 'string' && ['user','bot','assistant'].includes(m.type))
    .map(m => ({
      role:    m.type === 'user' ? 'user' : 'assistant',
      content: m.content.slice(0, 2000), // cap per message
    }))

  if (sanitised.length === 0) {
    return new Response(JSON.stringify({ error: 'No valid messages.' }), { status: 400 })
  }

  const openaiMessages = [
    { role: 'system', content: buildSystemPrompt(context) },
    ...sanitised,
  ]

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method:  'POST',
      headers: {
        'Content-Type':  'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model:       'gpt-4o',
        messages:    openaiMessages,
        max_tokens:  500,
        temperature: 0.6,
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
