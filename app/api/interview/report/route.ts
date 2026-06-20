import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { interviewType, roleTarget, qaList } = await request.json()

    const apiKey = process.env.GROQ_API_KEY
    if (!apiKey) {
      return NextResponse.json({ error: 'AI service not configured' }, { status: 500 })
    }

    const qaText = qaList
      .map((qa: { question: string; answer: string }, i: number) =>
        `Q${i + 1}: ${qa.question}\nA${i + 1}: ${qa.answer || '(no answer given)'}`
      )
      .join('\n\n')

    const prompt = `You are an experienced ${interviewType === 'hr' ? 'HR recruiter' : 'technical interviewer'} evaluating a candidate's mock interview for a "${roleTarget || 'Software Engineer'}" role. Below are the questions and the candidate's answers.

${qaText}

Evaluate the candidate honestly but constructively, as you would for a student preparing for real placements. Respond with ONLY valid JSON in exactly this structure, no markdown, no explanation:

{
  "overall_score": <number 1-10>,
  "summary": "<2-3 sentence overall summary>",
  "strengths": ["<strength 1>", "<strength 2>", "<strength 3>"],
  "improvements": ["<area to improve 1>", "<area to improve 2>", "<area to improve 3>"],
  "per_question_feedback": [
    {"question": "<q1 text>", "answer": "<a1 text>", "feedback": "<1-2 sentence feedback>", "score": <1-10>},
    ... (one object per question, same order)
  ]
}`

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        max_tokens: 1500,
        temperature: 0.5,
        messages: [{ role: 'user', content: prompt }],
      }),
    })

    if (!response.ok) {
      const errText = await response.text()
      console.error('Groq report error:', errText)
      return NextResponse.json({ error: 'Failed to generate report' }, { status: 500 })
    }

    const data = await response.json()
    let content = data.choices?.[0]?.message?.content?.trim() ?? '{}'
    content = content.replace(/```json\s*|\s*```/g, '').trim()

    let report
    try {
      report = JSON.parse(content)
    } catch {
      const match = content.match(/\{[\s\S]*\}/)
      report = match ? JSON.parse(match[0]) : null
    }

    if (!report) {
      return NextResponse.json({ error: 'Could not generate valid report' }, { status: 500 })
    }

    return NextResponse.json({ report })
  } catch (err) {
    console.error('Report generation error:', err)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}
