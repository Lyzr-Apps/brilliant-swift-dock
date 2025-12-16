import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { message, agent_id } = body

    if (!message || !agent_id) {
      return NextResponse.json(
        { error: 'Missing message or agent_id' },
        { status: 400 }
      )
    }

    // Call the Lyzr agent API
    const response = await fetch('https://api.lyzr.ai/v1/agent/run', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.LYZR_API_KEY || ''}`,
      },
      body: JSON.stringify({
        agent_id,
        message,
      }),
    })

    if (!response.ok) {
      console.error('Lyzr API error:', response.statusText)
      // Return mock data for development
      return NextResponse.json({
        response: {
          result: JSON.stringify({
            agents: [
              { name: 'Customer Support Manager', type: 'manager' },
              { name: 'Ticket Handler', type: 'sub-agent' },
              { name: 'Knowledge Base Assistant', type: 'sub-agent' },
            ],
            kbs: 1,
            tools: ['zendesk', 'email'],
            estimatedMonthlyUsage: {
              sessions: 500,
              retrievals: 500,
              apiCalls: 100,
            },
          }),
        },
      })
    }

    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error calling manager agent:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
