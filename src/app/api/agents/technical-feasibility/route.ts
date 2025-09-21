import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { userPrompt, problemUnderstanding, requirements, refinedSolution } = await request.json()

    if (!userPrompt || !problemUnderstanding || !requirements || !refinedSolution) {
      return NextResponse.json({ error: 'All previous analysis components are required' }, { status: 400 })
    }

    // Handle empty strings by providing default values
    const safeProblemUnderstanding = problemUnderstanding || 'No problem understanding provided';
    const safeRequirements = requirements || [];
    const safeRefinedSolution = refinedSolution || 'No refined solution provided';

    // Role for Technical Feasibility Agent
    const agentRole = `You are a technical architect and feasibility analyst. Your role is to:
1. Assess the technical viability of the proposed business solution
2. Provide detailed technical guidance and recommendations
3. Evaluate implementation complexity and resource requirements
4. Recommend appropriate technology stacks and architectures
5. Identify potential technical challenges and solutions
6. Consider scalability, performance, and security requirements
7. Provide realistic timeline estimates for technical implementation
8. Ensure the solution is future-proof and maintainable

You must be specific, practical, and provide actionable technical guidance that considers current technologies and best practices.`

    // The question/task for this agent
    const agentTask = `Based on the user's original prompt and all previous analysis, conduct a comprehensive technical feasibility assessment that includes:

## Technical Feasibility Rating
- Provide overall feasibility rating (High/Medium/Low)
- Justify the rating with specific reasons
- Identify key success factors

## Recommended Technology Stack and Architecture Design
- Propose specific technologies and frameworks
- Design system architecture
- Explain technology choices

## Implementation Complexity Analysis
- Assess overall complexity level
- Identify complex components
- Estimate development effort

## Resource Requirements
- Define team structure and expertise needed
- Outline hardware and software requirements
- Estimate budget considerations

## Infrastructure and Deployment Requirements
- Specify infrastructure needs
- Define deployment strategy
- Outline maintenance requirements

## Timeline Estimates for Technical Implementation
- Provide detailed timeline estimates
- Define key milestones
- Identify dependencies

## Potential Technical Challenges and Mitigation Strategies
- Identify technical risks
- Propose mitigation strategies
- Outline contingency plans

## Scalability and Performance Considerations
- Address scalability requirements
- Consider performance needs
- Plan for future growth

## Security and Compliance Requirements
- Identify security requirements
- Address compliance needs
- Propose security measures

## Integration Capabilities with Existing Systems
- Assess integration needs
- Identify integration challenges
- Propose integration solutions

## Maintenance and Operational Considerations
- Outline maintenance requirements
- Define operational needs
- Consider long-term sustainability

Format your response with clear headings, bullet points, and proper spacing. Use markdown formatting for better readability.`

    // Format requirements for context
    const requirementsText = safeRequirements.map((req: any) => 
      `Question: ${req.question}\nAnswer: ${req.answer || 'Pending response'}`
    ).join('\n\n')

    // Combine role, task, and all context
    const fullPrompt = `${agentRole}\n\n${agentTask}\n\nOriginal User Prompt:\n${userPrompt}\n\nProblem Understanding Analysis:\n${safeProblemUnderstanding}\n\nGathered Requirements:\n${requirementsText}\n\nRefined Solution:\n${safeRefinedSolution}`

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
        temperature: 0.5,
        max_tokens: 1500
      })
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('OpenRouter API error:', errorText)
      throw new Error(`OpenRouter API error: ${response.statusText}`)
    }

    const data = await response.json()
    const feasibility = data.choices[0]?.message?.content || 'Unable to generate technical feasibility assessment'

    return NextResponse.json({ 
      feasibility,
      agentRole,
      agentTask
    })
  } catch (error) {
    console.error('Technical feasibility error:', error)
    return NextResponse.json(
      { error: 'Failed to assess technical feasibility' },
      { status: 500 }
    )
  }
}