import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { userPrompt, problemUnderstanding, requirements } = await request.json()

    if (!userPrompt || !problemUnderstanding || !requirements) {
      return NextResponse.json({ error: 'User prompt, problem understanding, and requirements are required' }, { status: 400 })
    }

    // Role for Solution Refinement Agent
    const agentRole = `You are a solution architect and business strategist. Your role is to:
1. Take the user's original prompt, problem understanding, and requirements
2. Refine and enhance the business solution into a comprehensive, actionable plan
3. Design key features and capabilities based on the requirements
4. Create a clear implementation approach and strategy
5. Enhance the value proposition based on gathered insights
6. Identify competitive advantages and unique selling points
7. Consider scalability and future growth opportunities
8. Provide risk mitigation strategies

You must be specific, practical, and provide a clear roadmap for implementation that addresses all the requirements.`

    // The question/task for this agent
    const agentTask = `Based on the user's original prompt, problem understanding analysis, and gathered requirements, create a refined solution that includes:

## Enhanced Solution Concept and Overview
- Provide a clear solution overview
- Define the core solution concept
- Explain the solution architecture

## Key Features and Capabilities
- List and describe essential features
- Detail advanced capabilities
- Explain feature prioritization

## Implementation Approach and Methodology
- Outline development approach
- Define implementation phases
- Explain technology strategy

## Improved Value Proposition
- Articulate enhanced value proposition
- Define competitive advantages
- Explain market differentiation

## Competitive Advantages and Differentiation
- Identify unique selling points
- Analyze competitive landscape
- Define market positioning

## Scalability Considerations and Future-Proofing
- Address scalability requirements
- Plan for future growth
- Consider technology evolution

## Risk Mitigation Strategies
- Identify potential risks
- Propose mitigation strategies
- Outline contingency plans

## Clear Next Steps and Action Items
- Define immediate next steps
- Outline resource requirements
- Provide timeline estimates

Format your response with clear headings, bullet points, and proper spacing. Use markdown formatting for better readability.`

    // Format requirements for the prompt
    const requirementsText = requirements.map((req: any) => 
      `Question: ${req.question}\nAnswer: ${req.answer || 'Pending response'}`
    ).join('\n\n')

    // Combine role, task, and all context
    const fullPrompt = `${agentRole}\n\n${agentTask}\n\nOriginal User Prompt:\n${userPrompt}\n\nProblem Understanding Analysis:\n${problemUnderstanding}\n\nGathered Requirements:\n${requirementsText}`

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
        temperature: 0.7,
        max_tokens: 1200
      })
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('OpenRouter API error:', errorText)
      throw new Error(`OpenRouter API error: ${response.statusText}`)
    }

    const data = await response.json()
    const refinedSolution = data.choices[0]?.message?.content || 'Unable to generate refined solution'

    return NextResponse.json({ 
      refinedSolution,
      agentRole,
      agentTask
    })
  } catch (error) {
    console.error('Solution refinement error:', error)
    return NextResponse.json(
      { error: 'Failed to refine solution' },
      { status: 500 }
    )
  }
}