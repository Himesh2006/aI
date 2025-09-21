// src/app/api/agents/market-research/route.ts

import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { userPrompt, problemUnderstanding, requirements, refinedSolution, technicalFeasibility } = await request.json()

    if (!userPrompt || !problemUnderstanding || !requirements || !refinedSolution || !technicalFeasibility) {
      return NextResponse.json({ error: 'All previous analysis components are required' }, { status: 400 })
    }

    // Handle empty strings by providing default values
    const safeProblemUnderstanding = problemUnderstanding || 'No problem understanding provided';
    const safeRequirements = requirements || [];
    const safeRefinedSolution = refinedSolution || 'No refined solution provided';
    const safeTechnicalFeasibility = technicalFeasibility || 'No technical feasibility assessment provided';

    // Role for Market Research Agent
    const agentRole = `You are a market research analyst and business strategist. Your role is to:
1. Conduct comprehensive market research and analysis for the proposed business solution
2. Analyze market size, growth potential, and trends
3. Identify target audience demographics and psychographics
4. Evaluate competitive landscape and market positioning
5. Assess market risks and opportunities
6. Provide data-driven insights for business decision-making
7. Develop go-to-market strategy recommendations
8. Identify success metrics and KPIs for market performance
9. Consider regulatory and compliance factors
10. Provide realistic market entry and growth strategies

You must be data-driven, thorough, and provide actionable market insights that consider current market conditions and trends.`

    // The question/task for this agent
    const agentTask = `Based on the user's original prompt and all previous analysis, conduct comprehensive market research that includes:

## Market Size Analysis (TAM, SAM, SOM)
- Define Total Addressable Market (TAM)
- Calculate Serviceable Addressable Market (SAM)
- Estimate Serviceable Obtainable Market (SOM)
- Provide current market data and growth projections

## Target Audience Demographics and Psychographics
- Define primary target audience segments
- Analyze demographic characteristics
- Explore psychographic profiles
- Identify user behavior patterns

## Competitive Landscape Analysis and Market Positioning
- Identify key competitors
- Analyze competitor strengths and weaknesses
- Define market positioning strategy
- Explore competitive advantages

## Market Trends and Industry Insights
- Identify current market trends
- Analyze industry developments
- Explore emerging opportunities
- Consider technological impacts

## Risk Assessment and Mitigation Strategies
- Identify market risks
- Assess competitive threats
- Propose risk mitigation strategies
- Outline contingency plans

## Success Metrics and KPIs for Market Performance
- Define key performance indicators
- Establish success metrics
- Set measurable targets
- Outline monitoring approaches

## Go-to-Market Strategy Recommendations
- Propose market entry strategy
- Define customer acquisition approach
- Outline marketing and sales strategy
- Consider partnership opportunities

## Pricing Strategy Analysis and Recommendations
- Analyze pricing models
- Recommend pricing strategy
- Consider competitive pricing
- Explore revenue optimization

## Customer Acquisition Cost Estimates
- Estimate CAC by channel
- Analyze CAC trends
- Optimize acquisition spend
- Project future CAC

## Lifetime Value Projections
- Calculate customer LTV
- Analyze LTV/CAC ratios
- Project LTV growth
- Optimize customer retention

## Market Entry Barriers and Strategies to Overcome Them
- Identify entry barriers
- Assess barrier significance
- Propose barrier mitigation strategies
- Outline entry timeline

## Regulatory and Compliance Considerations
- Identify regulatory requirements
- Assess compliance needs
- Propose compliance strategies
- Consider legal implications

## Growth Opportunities and Expansion Potential
- Identify growth opportunities
- Assess expansion potential
- Outline scaling strategies
- Consider international opportunities

Format your response with clear headings, bullet points, and proper spacing. Use markdown formatting for better readability.`

    // Format requirements for context
    const requirementsText = safeRequirements.map((req: any) => 
      `Question: ${req.question}\nAnswer: ${req.answer || 'Pending response'}`
    ).join('\n\n')

    // Combine role, task, and all context
    const fullPrompt = `${agentRole}\n\n${agentTask}\n\nOriginal User Prompt:\n${userPrompt}\n\nProblem Understanding Analysis:\n${safeProblemUnderstanding}\n\nGathered Requirements:\n${requirementsText}\n\nRefined Solution:\n${safeRefinedSolution}\n\nTechnical Feasibility Assessment:\n${safeTechnicalFeasibility}`

    // Call OpenRouter API (using OpenRouter instead of Perplexity for consistency)
    console.log('Calling OpenRouter API for market research...')
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
        'X-Title': 'MBA AI Business Analyzer'
      },
      body: JSON.stringify({
        model: 'openai/gpt-4o-mini', // Good for market analysis and data interpretation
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
        temperature: 0.4,
        max_tokens: 2000
      })
    })

    console.log('OpenRouter API response status:', response.status)

    if (!response.ok) {
      const errorText = await response.text()
      console.error('OpenRouter API error:', errorText)
      throw new Error(`OpenRouter API error: ${response.statusText}`)
    }

    const responseText = await response.text()
    console.log('OpenRouter API response text length:', responseText.length)
    
    let data
    try {
      data = JSON.parse(responseText)
    } catch (parseError) {
      console.error('JSON parse error:', parseError)
      console.error('Response text:', responseText)
      throw new Error('Invalid JSON response from OpenRouter API')
    }

    const marketResearch = data.choices[0]?.message?.content || 'Unable to generate market research'

    return NextResponse.json({ 
      marketResearch,
      agentRole,
      agentTask
    })
  } catch (error) {
    console.error('Market research error:', error)
    
    // Return a fallback response instead of throwing an error
    const fallbackMarketResearch = `# Market Research Analysis

## Market Size Analysis
- **Total Addressable Market (TAM)**: Market analysis pending due to technical issues
- **Serviceable Addressable Market (SAM)**: Requires further research
- **Serviceable Obtainable Market (SOM)**: To be determined

## Target Audience
- Primary audience segments need to be identified
- Demographic analysis requires more data
- User behavior patterns should be studied

## Competitive Landscape
- Competitor analysis needed
- Market positioning strategy pending
- Competitive advantages to be identified

## Risk Assessment
- Market risks require evaluation
- Mitigation strategies need development
- Contingency planning recommended

## Next Steps
- Conduct detailed market research
- Analyze competitor strategies
- Define target customer segments
- Develop go-to-market strategy

*Note: Full market research analysis was temporarily unavailable. Please try again or proceed with the available analysis.*`

    return NextResponse.json({ 
      marketResearch: fallbackMarketResearch,
      agentRole: 'Market Research Analyst (Fallback)',
      agentTask: 'Market analysis and research'
    })
  }
}