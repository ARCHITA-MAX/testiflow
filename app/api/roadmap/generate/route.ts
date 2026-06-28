import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { prompt, domain, goal, level, timeline } = await request.json()

    const apiKey = process.env.GROQ_API_KEY
    if (!apiKey) {
      return NextResponse.json({ error: 'AI service not configured' }, { status: 500 })
    }

    const isStructured = domain && goal
    const userRequest = isStructured
      ? `Domain: ${domain}\nGoal: ${goal}\nCurrent level: ${level || 'beginner'}\nTimeline: ${timeline || '8 weeks'}\nExtra context: ${prompt || 'none'}`
      : prompt

    const systemPrompt = `You are an expert learning roadmap creator for students preparing for internships and placements in India. Create a practical, week-by-week learning roadmap based on the student's request.

Generate a roadmap in exactly this JSON format, no markdown, no explanation, just valid JSON:
{
  "title": "short descriptive title of the roadmap",
  "weeks": [
    {
      "week": 1,
      "title": "week theme/focus",
      "topics": [
        {
          "id": "w1t1",
          "title": "topic name",
          "description": "2-3 sentence explanation of what to learn and why",
          "resources": "specific resource suggestion (e.g. 'freeCodeCamp HTML/CSS course on YouTube')",
          "done": false
        }
      ]
    }
  ]
}

Rules:
- Generate between 4 and 12 weeks depending on the timeline
- Each week should have 3-5 topics
- Topics should be concrete and actionable, not vague
- Resources should be specific and free whenever possible
- Progress from fundamentals to advanced concepts logically
- Tailor content for Indian placement/internship context
- Respond with ONLY the JSON object, no other text`

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        max_tokens: 4000,
        temperature: 0.7,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userRequest },
        ],
      }),
    })

    if (!response.ok) {
      const errText = await response.text()
      console.error('Groq API error:', errText)
      return NextResponse.json({ error: 'Failed to generate roadmap' }, { status: 500 })
    }

    const data = await response.json()
    let content = data.choices?.[0]?.message?.content?.trim() ?? '{}'
    content = content.replace(/```json\s*|\s*```/g, '').trim()

    let roadmap
    try {
      roadmap = JSON.parse(content)
    } catch {
      const match = content.match(/\{[\s\S]*\}/)
      roadmap = match ? JSON.parse(match[0]) : null
    }

    if (!roadmap?.weeks) {
      return NextResponse.json({ error: 'Could not generate valid roadmap' }, { status: 500 })
    }

    return NextResponse.json({ title: roadmap.title, weeks: roadmap.weeks })
  } catch (err) {
    console.error('Roadmap generation error:', err)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}
