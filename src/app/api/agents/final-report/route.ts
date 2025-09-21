import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { 
      userPrompt,
      problemUnderstanding,
      requirements,
      solutionRefinement,
      technicalFeasibility,
      marketResearch 
    } = await request.json()

    if (!userPrompt || !problemUnderstanding || !requirements || !solutionRefinement || !technicalFeasibility || !marketResearch) {
      return NextResponse.json({ error: 'All analysis components are required' }, { status: 400 })
    }

    // Handle empty strings by providing default values
    const safeProblemUnderstanding = problemUnderstanding || 'No problem understanding provided';
    const safeRequirements = requirements || [];
    const safeSolutionRefinement = solutionRefinement || 'No solution refinement provided';
    const safeTechnicalFeasibility = technicalFeasibility || 'No technical feasibility assessment provided';
    const safeMarketResearch = marketResearch || 'No market research provided';

    // Role for Final Report Agent
    const agentRole = `You are a senior business consultant and expert report generator. Your role is to:
1. Synthesize all the previous AI agent analyses into a comprehensive, professional business report
2. Combine insights from all six analysis stages into a cohesive document
3. Provide strategic recommendations based on the complete analysis
4. Create a structured, professional report suitable for business decision-making
5. Highlight key findings, opportunities, and risks
6. Provide actionable next steps and implementation guidance
7. Ensure the report is comprehensive yet concise and readable
8. Format the report in a professional business document structure

You must create a polished, professional report that integrates all previous analysis and provides clear business guidance.`

    // The question/task for this agent
    const agentTask = `Synthesize all six previous AI agent analyses into a comprehensive final business report. The report must include:

## Executive Summary
- Brief overview of the business concept and analysis process
- Key findings from all analysis stages
- Overall feasibility assessment and recommendations
- Critical success factors and next steps

## Business Concept Analysis
- Summary of problem understanding
- Core value proposition and target market
- Business objectives and goals

## Requirements Analysis
- Key requirements identified
- Critical questions and insights gathered
- Requirements prioritization and impact

## Solution Design
- Refined solution overview and features
- Implementation approach and strategy
- Competitive advantages and differentiation

## Technical Assessment
- Technical feasibility rating and justification
- Technology stack and architecture recommendations
- Implementation timeline and resource requirements
- Technical risks and mitigation strategies

## Market Analysis
- Market size and opportunity assessment
- Competitive landscape and positioning
- Market risks and opportunities
- Go-to-market strategy recommendations

## Strategic Recommendations
- Implementation roadmap and milestones
- Resource requirements and investment considerations
- Risk management strategies
- Success metrics and KPIs
- Growth and scaling opportunities

## Conclusion
- Overall viability assessment
- Final recommendations
- Next steps and action items

Format the report in markdown with clear headings, bullet points, and professional structure. Make it comprehensive yet actionable.`

    // Format requirements for context
    const requirementsText = safeRequirements.map((req: any) => 
      `Question: ${req.question}\nAnswer: ${req.answer || 'Pending response'}`
    ).join('\n\n')

    // Combine role, task, and all previous analyses
    const fullPrompt = `${agentRole}\n\n${agentTask}\n\nOriginal User Prompt:\n${userPrompt}\n\n=== STAGE 1: PROBLEM UNDERSTANDING ===\n${safeProblemUnderstanding}\n\n=== STAGE 2: REQUIREMENTS GATHERING ===\n${requirementsText}\n\n=== STAGE 3: SOLUTION REFINEMENT ===\n${safeSolutionRefinement}\n\n=== STAGE 4: TECHNICAL FEASIBILITY ===\n${safeTechnicalFeasibility}\n\n=== STAGE 5: MARKET RESEARCH ===\n${safeMarketResearch}`

    // Call OpenRouter API for final report generation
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
        max_tokens: 3000
      })
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('OpenRouter API error:', errorText)
      throw new Error(`OpenRouter API error: ${response.statusText}`)
    }

    const data = await response.json()
    const finalReport = data.choices[0]?.message?.content || 'Unable to generate final report'

    return NextResponse.json({ 
      finalReport,
      agentRole,
      agentTask
    })
  } catch (error) {
    console.error('Final report generation error:', error)
    return NextResponse.json(
      { error: 'Failed to generate final report' },
      { status: 500 }
    )
  }
}