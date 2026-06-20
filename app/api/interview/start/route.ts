import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { interviewType, roleTarget, domain } = await request.json()

    const apiKey = process.env.GROQ_API_KEY
    if (!apiKey) {
      return NextResponse.json({ error: 'AI service not configured' }, { status: 500 })
    }

    const prompt = interviewType === 'hr'
      ? `Generate exactly 5 HR/behavioral interview questions for a candidate applying for a "${roleTarget || 'Software Engineer'}" role at a company in India (campus placement context). Mix common behavioral questions (tell me about yourself, strengths/weaknesses, teamwork, conflict resolution, why this company) with 1-2 role-specific motivational questions. Keep questions natural and conversational, like a real recruiter would ask.

Respond with ONLY a JSON array of strings, nothing else. No markdown, no explanation. Example format:
["Question 1?", "Question 2?", "Question 3?", "Question 4?", "Question 5?"]`
      : `Generate exactly 5 technical interview questions for a "${roleTarget || 'Software Engineer'}" campus placement interview, focused on the domain "${domain || 'Computer Science fundamentals'}". Mix conceptual questions (no coding required, answerable in 2-4 sentences) covering core CS fundamentals, the specified domain, and practical problem-solving thinking. Do NOT ask for actual code to be written — these should be explain-in-words questions suitable for a verbal/text technical round.

Respond with ONLY a JSON array of strings, nothing else. No markdown, no explanation. Example format:
["Question 1?", "Question 2?", "Question 3?", "Question 4?", "Question 5?"]`

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        max_tokens: 600,
        temperature: 0.8,
        messages: [{ role: 'user', content: prompt }],
      }),
    })

    if (!response.ok) {
      const errText = await response.text()
      console.error('Groq API error:', errText)
      return NextResponse.json({ error: 'Failed to generate questions' }, { status: 500 })
    }

    const data = await response.json()
    let content = data.choices?.[0]?.message?.content?.trim() ?? '[]'

    // Strip markdown code fences if present
    content = content.replace(/```json\s*|\s*```/g, '').trim()

    let questions: string[]
    try {
      questions = JSON.parse(content)
    } catch {
      // Fallback: try to extract array-like content
      const match = content.match(/\[[\s\S]*\]/)
      questions = match ? JSON.parse(match[0]) : []
    }

    if (!Array.isArray(questions) || questions.length === 0) {
      return NextResponse.json({ error: 'Could not generate valid questions' }, { status: 500 })
    }

    return NextResponse.json({ questions: questions.slice(0, 5) })
  } catch (err) {
    console.error('Interview start error:', err)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}
