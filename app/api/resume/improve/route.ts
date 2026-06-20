import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { text, context } = await request.json()

    if (!text || !text.trim()) {
      return NextResponse.json({ error: 'No text provided' }, { status: 400 })
    }

    const apiKey = process.env.GROQ_API_KEY
    if (!apiKey) {
      return NextResponse.json({ error: 'AI service not configured' }, { status: 500 })
    }

    const prompt = `You are a resume writing expert helping a student improve a single resume bullet point for ${context || 'a technical role'}.

Rewrite the following bullet point to be more impactful, using strong action verbs, quantifiable results where plausible, and concise professional language suitable for an ATS-friendly resume. Keep it truthful to the original meaning — do not invent specific numbers or facts that weren't implied.

Original bullet point:
"${text}"

Respond with ONLY the improved bullet point text, nothing else. No quotes, no explanation, no preamble.`

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        max_tokens: 200,
        temperature: 0.7,
        messages: [{ role: 'user', content: prompt }],
      }),
    })

    if (!response.ok) {
      const errText = await response.text()
      console.error('Groq API error:', errText)
      return NextResponse.json({ error: 'AI request failed' }, { status: 500 })
    }

    const data = await response.json()
    const improved = data.choices?.[0]?.message?.content?.trim() ?? text

    return NextResponse.json({ improved })
  } catch (err) {
    console.error('Resume improve error:', err)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}
