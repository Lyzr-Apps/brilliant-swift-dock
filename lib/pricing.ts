export const PRICING_CONFIG = {
  kbRetrieval: {
    costPerThousand: 0.05,
    unit: 'retrievals',
  },
  apiCalls: {
    costPerThousand: 0.03,
    unit: 'calls',
  },
  sessions: {
    costPerUnit: 0.05,
    unit: 'session',
  },
  models: {
    'gpt-5': {
      name: 'GPT-5',
      inputCostPerThousand: 0.03,
      outputCostPerThousand: 0.06,
    },
    'gpt-5-mini': {
      name: 'GPT-5 Mini',
      inputCostPerThousand: 0.015,
      outputCostPerThousand: 0.03,
    },
    'gpt-5-nano': {
      name: 'GPT-5 Nano',
      inputCostPerThousand: 0.003,
      outputCostPerThousand: 0.01,
    },
  },
}

export interface CostCalculationParams {
  sessionsPerMonth: number
  retrievalsPerSession: number
  apiCallsPerSession: number
  avgInputTokens: number
  avgOutputTokens: number
  selectedModel: 'gpt-5' | 'gpt-5-mini' | 'gpt-5-nano'
}

export interface CostBreakdown {
  sessionsCost: number
  retrievalsCost: number
  apiCallsCost: number
  inputTokensCost: number
  outputTokensCost: number
  totalMonthlyCost: number
  details: CostDetail[]
}

export interface CostDetail {
  component: string
  quantity: number
  unitPrice: number
  monthlyUsage: number
  monthlyCost: number
}

export function calculateCredits(params: CostCalculationParams): CostBreakdown {
  const {
    sessionsPerMonth,
    retrievalsPerSession,
    apiCallsPerSession,
    avgInputTokens,
    avgOutputTokens,
    selectedModel,
  } = params

  const model = PRICING_CONFIG.models[selectedModel]

  // Calculate total monthly usage
  const totalRetrievals = sessionsPerMonth * retrievalsPerSession
  const totalApiCalls = sessionsPerMonth * apiCallsPerSession
  const totalInputTokens = sessionsPerMonth * avgInputTokens
  const totalOutputTokens = sessionsPerMonth * avgOutputTokens

  // Calculate costs
  const sessionsCost = sessionsPerMonth * PRICING_CONFIG.sessions.costPerUnit
  const retrievalsCost = (totalRetrievals / 1000) * PRICING_CONFIG.kbRetrieval.costPerThousand
  const apiCallsCost = (totalApiCalls / 1000) * PRICING_CONFIG.apiCalls.costPerThousand
  const inputTokensCost = (totalInputTokens / 1000) * model.inputCostPerThousand
  const outputTokensCost = (totalOutputTokens / 1000) * model.outputCostPerThousand

  const totalMonthlyCost = sessionsCost + retrievalsCost + apiCallsCost + inputTokensCost + outputTokensCost

  const details: CostDetail[] = [
    {
      component: 'Sessions',
      quantity: sessionsPerMonth,
      unitPrice: PRICING_CONFIG.sessions.costPerUnit,
      monthlyUsage: sessionsPerMonth,
      monthlyCost: sessionsCost,
    },
    {
      component: 'KB Retrievals',
      quantity: retrievalsPerSession,
      unitPrice: PRICING_CONFIG.kbRetrieval.costPerThousand / 1000,
      monthlyUsage: totalRetrievals,
      monthlyCost: retrievalsCost,
    },
    {
      component: 'API Calls',
      quantity: apiCallsPerSession,
      unitPrice: PRICING_CONFIG.apiCalls.costPerThousand / 1000,
      monthlyUsage: totalApiCalls,
      monthlyCost: apiCallsCost,
    },
    {
      component: `${model.name} - Input Tokens`,
      quantity: avgInputTokens,
      unitPrice: model.inputCostPerThousand / 1000,
      monthlyUsage: totalInputTokens,
      monthlyCost: inputTokensCost,
    },
    {
      component: `${model.name} - Output Tokens`,
      quantity: avgOutputTokens,
      unitPrice: model.outputCostPerThousand / 1000,
      monthlyUsage: totalOutputTokens,
      monthlyCost: outputTokensCost,
    },
  ]

  return {
    sessionsCost,
    retrievalsCost,
    apiCallsCost,
    inputTokensCost,
    outputTokensCost,
    totalMonthlyCost,
    details,
  }
}
