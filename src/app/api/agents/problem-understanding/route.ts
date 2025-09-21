import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { userPrompt } = await request.json()

    if (!userPrompt) {
      return NextResponse.json({ error: 'User prompt is required' }, { status: 400 })
    }

    // Role for Problem Understanding Agent
    const agentRole = `You are an expert business analyst and problem understanding specialist. Your role is to:
1. Analyze the user's business idea or concept thoroughly
2. Identify the core problem being addressed
3. Understand the target audience and market needs
4. Clarify the value proposition
5. Identify key business objectives
6. Provide a comprehensive understanding of the concept

You must be thorough, insightful, and provide actionable insights. Keep your response detailed but well-structured and brief.`

    // The question/task for this agent
    const agentTask = `Based on the user's prompt, provide a comprehensive analysis that includes:

## Core Problem Identification
- Identify the primary problem being addressed
- Analyze the pain points and challenges
- Determine the scope of the problem

## Target Audience Analysis  
- Define the target market segments
- Analyze user demographics and psychographics
- Identify user needs and behaviors

## Value Proposition Clarity
- Articulate the core value proposition
- Define the unique selling points
- Explain the benefits to users

## Business Model Understanding
- Outline the proposed business model
- Identify revenue streams
- Analyze cost structure

## Key Objectives and Goals
- Define short-term and long-term objectives
- Identify success metrics
- Outline growth strategies

## Overall Feasibility Assessment
- Provide initial feasibility assessment
- Identify potential challenges
- Suggest next steps

Format your response with clear headings, bullet points, and proper spacing. Use markdown formatting for better readability.`

    // Combine role and task with user prompt
    const fullPrompt = `${agentRole}\n\n${agentTask}\n\nUser's Business Idea/Prompt:\n${userPrompt}`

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
        model: 'x-ai/grok-4-fast:free',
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
        max_tokens: 1000
      })
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('OpenRouter API error:', errorText)
      throw new Error(`OpenRouter API error: ${response.statusText}`)
    }

    const data = await response.json()
    const analysis = data.choices[0]?.message?.content || 'Unable to generate analysis'

    return NextResponse.json({ 
      analysis,
      agentRole,
      agentTask
    })
  } catch (error) {
    console.error('Problem understanding error:', error)
    return NextResponse.json(
      { error: 'Failed to analyze the business idea' },
      { status: 500 }
    )
  }
}