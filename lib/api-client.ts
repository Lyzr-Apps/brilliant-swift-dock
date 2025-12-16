export const MANAGER_AGENT_ID = '69410d0f4659bbff857129fb'

export interface ArchitectureOutput {
  agents: Array<{
    name: string
    type: 'manager' | 'sub-agent'
  }>
  kbs: number
  tools: string[]
  estimatedMonthlyUsage: {
    sessions: number
    retrievals: number
    apiCalls: number
  }
}

export async function callManagerAgent(
  problemStatement: string
): Promise<ArchitectureOutput> {
  const response = await fetch('/api/calculate-credits', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: problemStatement,
      agent_id: MANAGER_AGENT_ID,
    }),
  })

  if (!response.ok) {
    throw new Error(`Failed to call manager agent: ${response.statusText}`)
  }

  const data = await response.json()

  // Parse the response - handle both response and raw_response fields
  const resultText = data.response?.result || data.raw_response || ''

  // Try to parse JSON from the response
  try {
    // Look for JSON in the response
    const jsonMatch = resultText.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0])
    }
  } catch (e) {
    console.error('Failed to parse architecture output:', e)
  }

  // Return default architecture if parsing fails
  return {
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
  }
}
