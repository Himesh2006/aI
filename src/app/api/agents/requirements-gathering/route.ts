import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { userPrompt, problemUnderstanding } = await request.json()

    if (!userPrompt || !problemUnderstanding) {
      return NextResponse.json({ error: 'User prompt and problem understanding are required' }, { status: 400 })
    }

    // Role for Requirements Gathering Agent
    const agentRole = `You are a business requirements analyst and specialist. Your role is to:
1. Analyze the user's original prompt and the problem understanding analysis
2. Identify key information gaps and areas needing clarification
3. Generate critical questions that will help define the solution requirements
4. Focus on gathering essential information for solution development
5. Ensure questions are specific, actionable, and relevant to the business concept
6. Prioritize questions that will have the most impact on solution design

You must be thorough in identifying requirements gaps and provide clear, concise questions.`

    // The question/task for this agent
    const agentTask = `Based on the user's original prompt and the problem understanding analysis, generate 5-7 critical questions that will help clarify:
- Target market specifics and demographics
- Technical requirements and preferences
- Business model and revenue streams
- Resource requirements and constraints
- Timeline and implementation milestones
- Competitive landscape considerations
- Success metrics and KPIs

Format your response as a JSON array of objects with 'question' and 'category' fields.`

    // Combine role, task, and context
    const fullPrompt = `${agentRole}\n\n${agentTask}\n\nOriginal User Prompt:\n${userPrompt}\n\nProblem Understanding Analysis:\n${problemUnderstanding}`

    // Call OpenRouter API
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
        'X-Title': 'MBA AI Business Analyzer'
      },
      body: JSON.stringify({
        model: 'openai/gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: agentRole
          },
          {
            role: 'user',
            content: fullPrompt
          }
        ],
        temperature: 0.6,
        max_tokens: 800,
        response_format: { type: 'json_object' }
      })
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('OpenRouter API error:', errorText)
      throw new Error(`OpenRouter API error: ${response.statusText}`)
    }

    const data = await response.json()
    const content = data.choices[0]?.message?.content || '{"questions": []}'
    
    try {
      const parsed = JSON.parse(content)
      return NextResponse.json({ 
        questions: parsed.questions || [],
        agentRole,
        agentTask
      })
    } catch (parseError) {
      // Fallback if JSON parsing fails
      return NextResponse.json({ 
        questions: [
          { question: "What is your target market size?", category: "Market" },
          { question: "What is your preferred technology stack?", category: "Technical" },
          { question: "What is your timeline for implementation?", category: "Timeline" }
        ],
        agentRole,
        agentTask
      })
    }
  } catch (error) {
    console.error('Requirements gathering error:', error)
    return NextResponse.json(
      { error: 'Failed to generate requirements questions' },
      { status: 500 }
    )
  }
}