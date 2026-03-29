// Vercel serverless function — proxies OpenAI so the API key stays server-side
export const config = { runtime: 'edge' }

const SYSTEM_PROMPT = `You are NeuralOps AI, an intelligent assistant built into the NeuralOps AI Agent Management Dashboard.
You help users manage their AI agents, analyze performance data, understand analytics, and optimize their automation workflows.
Be concise, professional, and helpful. When discussing metrics, reference realistic SaaS/AI agent benchmarks.
Keep responses under 150 words unless the user asks for detail.`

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

  const { messages } = body
  if (!Array.isArray(messages) || messages.length === 0) {
    return new Response(JSON.stringify({ error: 'Messages array required.' }), { status: 400 })
  }

  // Build OpenAI messages — keep last 20 for context window
  const openaiMessages = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...messages.slice(-20).map(m => ({
      role: m.type === 'user' ? 'user' : 'assistant',
      content: m.content,
    })),
  ]

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type':  'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model:       'gpt-4o-mini',   // fast + cheap — swap to gpt-4o for premium
        messages:    openaiMessages,
        max_tokens:  300,
        temperature: 0.7,
      }),
    })

    if (!response.ok) {
      const err = await response.json().catch(() => ({}))
      const msg = err?.error?.message || `OpenAI error ${response.status}`
      return new Response(JSON.stringify({ error: msg }), { status: response.status })
    }

    const data = await response.json()
    const reply = data.choices?.[0]?.message?.content?.trim() || 'No response.'
    return new Response(JSON.stringify({ reply }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (e) {
    return new Response(JSON.stringify({ error: 'Failed to reach OpenAI. Check your API key.' }), { status: 502 })
  }
}
