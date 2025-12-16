'use client'

import React, { useState, useCallback } from 'react'
import {
  ChevronDown,
  Loader2,
  Download,
  RefreshCw,
  Network,
  BarChart3,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  calculateCredits,
  CostCalculationParams,
  CostBreakdown,
  PRICING_CONFIG,
} from '@/lib/pricing'
import { callManagerAgent, ArchitectureOutput } from '@/lib/api-client'

export default function CreditCalculator() {
  // Form states
  const [problemStatement, setProblemStatement] = useState('')
  const [charCount, setCharCount] = useState(0)

  // Usage parameters
  const [sessionsPerMonth, setSessionsPerMonth] = useState(500)
  const [retrievalsPerSession, setRetrievalsPerSession] = useState(5)
  const [apiCallsPerSession, setApiCallsPerSession] = useState(2)
  const [avgInputTokens, setAvgInputTokens] = useState(1000)
  const [avgOutputTokens, setAvgOutputTokens] = useState(500)
  const [selectedModel, setSelectedModel] = useState<
    'gpt-5' | 'gpt-5-mini' | 'gpt-5-nano'
  >('gpt-5')

  // Results
  const [costBreakdown, setCostBreakdown] = useState<CostBreakdown | null>(null)
  const [architecture, setArchitecture] = useState<ArchitectureOutput | null>(
    null
  )
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleProblemStatementChange = (
    e: React.ChangeEvent<HTMLTextAreaElement>
  ) => {
    const text = e.target.value
    setProblemStatement(text)
    setCharCount(text.length)
  }

  const handleCalculate = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!problemStatement.trim()) {
      setError('Please describe your app idea')
      return
    }

    setLoading(true)
    setError('')

    try {
      // Call manager agent
      const architectureResult = await callManagerAgent(problemStatement)
      setArchitecture(architectureResult)

      // Calculate costs
      const breakdown = calculateCredits({
        sessionsPerMonth,
        retrievalsPerSession,
        apiCallsPerSession,
        avgInputTokens,
        avgOutputTokens,
        selectedModel,
      })
      setCostBreakdown(breakdown)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to calculate credits'
      )
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const recalculateCosts = useCallback(() => {
    if (architecture) {
      const breakdown = calculateCredits({
        sessionsPerMonth,
        retrievalsPerSession,
        apiCallsPerSession,
        avgInputTokens,
        avgOutputTokens,
        selectedModel,
      })
      setCostBreakdown(breakdown)
    }
  }, [
    architecture,
    sessionsPerMonth,
    retrievalsPerSession,
    apiCallsPerSession,
    avgInputTokens,
    avgOutputTokens,
    selectedModel,
  ])

  const handleExportPDF = () => {
    if (!costBreakdown || !architecture) return

    const content = `
LYZR CREDIT CALCULATOR - COST SUMMARY
=====================================

PROBLEM STATEMENT
${problemStatement}

ARCHITECTURE OVERVIEW
Agents: ${architecture.agents.length}
Knowledge Bases: ${architecture.kbs}
Tools: ${architecture.tools.join(', ')}

MONTHLY USAGE PARAMETERS
Sessions per Month: ${sessionsPerMonth}
Retrievals per Session: ${retrievalsPerSession}
API Calls per Session: ${apiCallsPerSession}
Average Input Tokens: ${avgInputTokens}
Average Output Tokens: ${avgOutputTokens}
Model: ${PRICING_CONFIG.models[selectedModel].name}

COST BREAKDOWN
Component | Quantity | Unit Price | Monthly Usage | Monthly Cost
${costBreakdown.details
  .map(
    (d) =>
      `${d.component} | ${d.quantity} | $${d.unitPrice.toFixed(6)} | ${d.monthlyUsage} | $${d.monthlyCost.toFixed(2)}`
  )
  .join('\n')}

TOTAL MONTHLY COST: $${costBreakdown.totalMonthlyCost.toFixed(2)}
ESTIMATED ANNUAL COST: $${(costBreakdown.totalMonthlyCost * 12).toFixed(2)}
`

    const blob = new Blob([content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'credit-calculator-summary.txt'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1a1f36] via-[#1e2340] to-[#1a1f36] py-12 px-4 flex items-center justify-center">
      <div className="w-full max-w-4xl space-y-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-4xl font-bold text-white mb-2 gradient-text">
            Lyzr Credit Calculator
          </h1>
          <p className="text-slate-400">
            Calculate the monthly cost of your AI-powered application
          </p>
        </div>

        {/* Problem Statement Card */}
        <Card className="glass border-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white">
              <BarChart3 className="w-5 h-5 text-[#4F8EF7]" />
              Describe Your Application
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCalculate} className="space-y-4">
              <div>
                <Label htmlFor="problem-statement" className="text-gray-300">
                  Problem Statement
                </Label>
                <textarea
                  id="problem-statement"
                  value={problemStatement}
                  onChange={handleProblemStatementChange}
                  placeholder="Describe your app idea..."
                  rows={4}
                  className="w-full mt-2 p-3 bg-slate-800 border border-slate-700 rounded-md text-white placeholder-slate-500 focus:outline-none focus:border-[#4F8EF7] focus:ring-1 focus:ring-[#4F8EF7] resize-none"
                />
                <div className="mt-2 text-sm text-slate-400">
                  {charCount} characters
                </div>
              </div>

              {error && (
                <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-md text-red-400 text-sm">
                  {error}
                </div>
              )}

              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-[#4F8EF7] hover:bg-[#3F7FE7] text-white font-semibold py-2.5 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 loading-spinner" />
                    Calculating...
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-4 h-4" />
                    Calculate Credits
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Results Section */}
        {(architecture || costBreakdown) && (
          <>
            {/* Architecture Breakdown Card */}
            <Card className="glass border-0">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-white">
                  <Network className="w-5 h-5 text-[#4F8EF7]" />
                  Architecture Breakdown
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {architecture && (
                  <>
                    {/* Agents Flow */}
                    <div className="space-y-3">
                      <Label className="text-gray-300">Agent Architecture</Label>
                      <div className="flex flex-wrap gap-2">
                        {architecture.agents.map((agent, idx) => (
                          <div key={idx} className="flex items-center gap-2">
                            <div className="pill-badge">{agent.name}</div>
                            {agent.type === 'manager' && (
                              <span className="text-xs text-[#4F8EF7]">
                                (Manager)
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Grid of stats */}
                    <div className="grid grid-cols-3 gap-3">
                      <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700">
                        <div className="text-xs text-slate-400">Knowledge Bases</div>
                        <div className="text-2xl font-bold text-[#4F8EF7]">
                          {architecture.kbs}
                        </div>
                      </div>
                      <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700">
                        <div className="text-xs text-slate-400">Total Agents</div>
                        <div className="text-2xl font-bold text-[#4F8EF7]">
                          {architecture.agents.length}
                        </div>
                      </div>
                      <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700">
                        <div className="text-xs text-slate-400">Tools</div>
                        <div className="text-2xl font-bold text-[#4F8EF7]">
                          {architecture.tools.length}
                        </div>
                      </div>
                    </div>

                    {/* Tools */}
                    <div className="space-y-3">
                      <Label className="text-gray-300">Integrated Tools</Label>
                      <div className="flex flex-wrap gap-2">
                        {architecture.tools.map((tool, idx) => (
                          <span
                            key={idx}
                            className="pill-badge capitalize"
                          >
                            {tool}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Estimated usage */}
                    <div className="space-y-3 pt-4 border-t border-slate-700">
                      <Label className="text-gray-300">
                        Estimated Monthly Usage (from agent analysis)
                      </Label>
                      <div className="grid grid-cols-3 gap-3">
                        <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700">
                          <div className="text-xs text-slate-400">Sessions</div>
                          <div className="text-xl font-semibold text-white">
                            {architecture.estimatedMonthlyUsage.sessions.toLocaleString()}
                          </div>
                        </div>
                        <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700">
                          <div className="text-xs text-slate-400">Retrievals</div>
                          <div className="text-xl font-semibold text-white">
                            {architecture.estimatedMonthlyUsage.retrievals.toLocaleString()}
                          </div>
                        </div>
                        <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700">
                          <div className="text-xs text-slate-400">API Calls</div>
                          <div className="text-xl font-semibold text-white">
                            {architecture.estimatedMonthlyUsage.apiCalls.toLocaleString()}
                          </div>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Usage Adjustment Panel */}
            <Card className="glass border-0">
              <CardHeader>
                <CardTitle className="text-white">
                  Usage Adjustment
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Sessions per Month */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <Label className="text-gray-300">
                        Sessions per Month
                      </Label>
                      <span className="text-[#4F8EF7] font-semibold">
                        {sessionsPerMonth}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="10000"
                      step="10"
                      value={sessionsPerMonth}
                      onChange={(e) =>
                        setSessionsPerMonth(Number(e.target.value))
                      }
                      onMouseUp={recalculateCosts}
                      onTouchEnd={recalculateCosts}
                      className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-[#4F8EF7]"
                    />
                    <div className="text-xs text-slate-400">1 - 10,000</div>
                  </div>

                  {/* Retrievals per Session */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <Label className="text-gray-300">
                        Retrievals per Session
                      </Label>
                      <span className="text-[#4F8EF7] font-semibold">
                        {retrievalsPerSession}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="50"
                      step="1"
                      value={retrievalsPerSession}
                      onChange={(e) =>
                        setRetrievalsPerSession(Number(e.target.value))
                      }
                      onMouseUp={recalculateCosts}
                      onTouchEnd={recalculateCosts}
                      className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-[#4F8EF7]"
                    />
                    <div className="text-xs text-slate-400">1 - 50</div>
                  </div>

                  {/* API Calls per Session */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <Label className="text-gray-300">
                        API Calls per Session
                      </Label>
                      <span className="text-[#4F8EF7] font-semibold">
                        {apiCallsPerSession}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="20"
                      step="1"
                      value={apiCallsPerSession}
                      onChange={(e) =>
                        setApiCallsPerSession(Number(e.target.value))
                      }
                      onMouseUp={recalculateCosts}
                      onTouchEnd={recalculateCosts}
                      className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-[#4F8EF7]"
                    />
                    <div className="text-xs text-slate-400">1 - 20</div>
                  </div>

                  {/* Avg Input Tokens */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <Label className="text-gray-300">
                        Avg Input Tokens
                      </Label>
                      <span className="text-[#4F8EF7] font-semibold">
                        {avgInputTokens}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="100"
                      max="10000"
                      step="100"
                      value={avgInputTokens}
                      onChange={(e) => setAvgInputTokens(Number(e.target.value))}
                      onMouseUp={recalculateCosts}
                      onTouchEnd={recalculateCosts}
                      className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-[#4F8EF7]"
                    />
                    <div className="text-xs text-slate-400">100 - 10,000</div>
                  </div>

                  {/* Avg Output Tokens */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <Label className="text-gray-300">
                        Avg Output Tokens
                      </Label>
                      <span className="text-[#4F8EF7] font-semibold">
                        {avgOutputTokens}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="50"
                      max="5000"
                      step="50"
                      value={avgOutputTokens}
                      onChange={(e) =>
                        setAvgOutputTokens(Number(e.target.value))
                      }
                      onMouseUp={recalculateCosts}
                      onTouchEnd={recalculateCosts}
                      className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-[#4F8EF7]"
                    />
                    <div className="text-xs text-slate-400">50 - 5,000</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Model Selector */}
            <Card className="glass border-0">
              <CardHeader>
                <CardTitle className="text-white">Model Selection</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="model-select" className="text-gray-300">
                    Choose Your Model
                  </Label>
                  <Select
                    value={selectedModel}
                    onValueChange={(value: any) => {
                      setSelectedModel(value)
                      setTimeout(recalculateCosts, 0)
                    }}
                  >
                    <SelectTrigger
                      id="model-select"
                      className="bg-slate-800 border-slate-700 text-white"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-800 border-slate-700">
                      {Object.entries(PRICING_CONFIG.models).map(
                        ([key, model]) => (
                          <SelectItem key={key} value={key}>
                            {model.name} - ${model.inputCostPerThousand.toFixed(3)} input / ${model.outputCostPerThousand.toFixed(3)} output per 1K tokens
                          </SelectItem>
                        )
                      )}
                    </SelectContent>
                  </Select>
                </div>

                {/* Model Pricing Info */}
                <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-slate-700">
                  <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700">
                    <div className="text-xs text-slate-400">Input Tokens</div>
                    <div className="text-lg font-bold text-[#4F8EF7]">
                      ${PRICING_CONFIG.models[selectedModel].inputCostPerThousand.toFixed(3)}
                      <span className="text-xs text-slate-400">/1K</span>
                    </div>
                  </div>
                  <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700">
                    <div className="text-xs text-slate-400">Output Tokens</div>
                    <div className="text-lg font-bold text-[#4F8EF7]">
                      ${PRICING_CONFIG.models[selectedModel].outputCostPerThousand.toFixed(3)}
                      <span className="text-xs text-slate-400">/1K</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Cost Breakdown Table */}
            {costBreakdown && (
              <Card className="glass border-0">
                <CardHeader>
                  <CardTitle className="text-white">
                    Cost Breakdown
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Cost Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-slate-700">
                          <th className="text-left py-3 px-3 text-gray-400 font-semibold">
                            Component
                          </th>
                          <th className="text-right py-3 px-3 text-gray-400 font-semibold">
                            Quantity
                          </th>
                          <th className="text-right py-3 px-3 text-gray-400 font-semibold">
                            Unit Price
                          </th>
                          <th className="text-right py-3 px-3 text-gray-400 font-semibold">
                            Monthly Usage
                          </th>
                          <th className="text-right py-3 px-3 text-gray-400 font-semibold">
                            Monthly Cost
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {costBreakdown.details.map((detail, idx) => (
                          <tr
                            key={idx}
                            className="border-b border-slate-800 hover:bg-slate-800/30"
                          >
                            <td className="py-3 px-3 text-white">
                              {detail.component}
                            </td>
                            <td className="text-right py-3 px-3 text-gray-300">
                              {detail.quantity}
                            </td>
                            <td className="text-right py-3 px-3 text-gray-300">
                              ${detail.unitPrice.toFixed(6)}
                            </td>
                            <td className="text-right py-3 px-3 text-gray-300">
                              {detail.monthlyUsage.toLocaleString()}
                            </td>
                            <td className="text-right py-3 px-3 text-[#4F8EF7] font-semibold">
                              ${detail.monthlyCost.toFixed(2)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Cost Summary */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-slate-700">
                    <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700">
                      <div className="text-xs text-slate-400 mb-1">
                        Monthly Cost
                      </div>
                      <div className="text-3xl font-bold text-[#4F8EF7]">
                        ${costBreakdown.totalMonthlyCost.toFixed(2)}
                      </div>
                    </div>
                    <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700">
                      <div className="text-xs text-slate-400 mb-1">
                        Annual Cost (Estimated)
                      </div>
                      <div className="text-3xl font-bold text-[#5BA3FF]">
                        ${(costBreakdown.totalMonthlyCost * 12).toFixed(2)}
                      </div>
                    </div>
                    <div className="bg-gradient-to-br from-[#4F8EF7]/20 to-[#5BA3FF]/20 rounded-lg p-4 border border-[#4F8EF7]/30">
                      <div className="text-xs text-slate-300 mb-1">
                        Cost per Session
                      </div>
                      <div className="text-3xl font-bold text-[#4F8EF7]">
                        ${(costBreakdown.totalMonthlyCost / sessionsPerMonth).toFixed(3)}
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3 pt-4 border-t border-slate-700">
                    <Button
                      onClick={handleExportPDF}
                      variant="outline"
                      className="flex-1 border-slate-700 text-[#4F8EF7] hover:bg-slate-800 hover:text-[#5BA3FF] flex items-center justify-center gap-2"
                    >
                      <Download className="w-4 h-4" />
                      Export Summary
                    </Button>
                    <Button
                      onClick={() => {
                        setProblemStatement('')
                        setArchitecture(null)
                        setCostBreakdown(null)
                      }}
                      variant="outline"
                      className="flex-1 border-slate-700 text-gray-300 hover:bg-slate-800 flex items-center justify-center gap-2"
                    >
                      <RefreshCw className="w-4 h-4" />
                      New Calculation
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </div>
    </div>
  )
}
