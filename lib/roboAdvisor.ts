/**
 * Neev AI Robo-Advisor Engine
 * Deterministic asset allocation based on user profile
 */

export interface UserProfile {
  age: number
  goal: string
  riskAppetite: number // 1-10 scale
  monthlyInvestment?: number
}

export interface AssetAllocation {
  asset: string
  percentage: number
  amount: number
  description: string
  color: string
}

export interface InvestmentPlan {
  allocation: AssetAllocation[]
  totalAmount: number
  expectedReturn: number // Annual percentage
  riskLevel: 'conservative' | 'moderate' | 'aggressive'
  recommendation: string
}

/**
 * Calculate asset allocation based on user profile
 */
export function calculateAllocation(
  profile: UserProfile,
  investmentAmount: number
): InvestmentPlan {
  const { age, riskAppetite, goal } = profile

  // Determine risk level
  let riskLevel: 'conservative' | 'moderate' | 'aggressive'
  let allocation: AssetAllocation[]
  let expectedReturn: number

  if (riskAppetite >= 7) {
    // High Risk: Aggressive Growth
    riskLevel = 'aggressive'
    expectedReturn = 12.5 // Annual return %
    allocation = [
      {
        asset: 'Nifty 50 Index',
        percentage: 80,
        amount: (investmentAmount * 80) / 100,
        description: 'Large-cap equity for long-term growth',
        color: '#10B981', // Emerald
      },
      {
        asset: 'Digital Gold',
        percentage: 20,
        amount: (investmentAmount * 20) / 100,
        description: 'Hedge against inflation',
        color: '#F59E0B', // Amber
      },
    ]
  } else if (riskAppetite >= 4) {
    // Moderate Risk: Balanced
    riskLevel = 'moderate'
    expectedReturn = 9.5
    allocation = [
      {
        asset: 'Nifty 50 Index',
        percentage: 50,
        amount: (investmentAmount * 50) / 100,
        description: 'Equity for growth',
        color: '#10B981',
      },
      {
        asset: 'Liquid Funds',
        percentage: 30,
        amount: (investmentAmount * 30) / 100,
        description: 'Stable returns with liquidity',
        color: '#3B82F6', // Blue
      },
      {
        asset: 'Digital Gold',
        percentage: 20,
        amount: (investmentAmount * 20) / 100,
        description: 'Portfolio diversification',
        color: '#F59E0B',
      },
    ]
  } else {
    // Low Risk: Conservative
    riskLevel = 'conservative'
    expectedReturn = 6.5
    allocation = [
      {
        asset: 'Liquid Funds',
        percentage: 90,
        amount: (investmentAmount * 90) / 100,
        description: 'Safe, stable returns',
        color: '#3B82F6',
      },
      {
        asset: 'Digital Gold',
        percentage: 10,
        amount: (investmentAmount * 10) / 100,
        description: 'Minimal exposure for safety',
        color: '#F59E0B',
      },
    ]
  }

  // Age-based adjustments
  if (age > 50) {
    // Reduce equity exposure for older users
    allocation = allocation.map((asset) => {
      if (asset.asset === 'Nifty 50 Index') {
        return {
          ...asset,
          percentage: Math.max(0, asset.percentage - 20),
          amount: (investmentAmount * Math.max(0, asset.percentage - 20)) / 100,
        }
      }
      if (asset.asset === 'Liquid Funds') {
        return {
          ...asset,
          percentage: asset.percentage + 20,
          amount: (investmentAmount * (asset.percentage + 20)) / 100,
        }
      }
      return asset
    })
  }

  // Goal-based recommendations
  let recommendation = ''
  if (goal.toLowerCase().includes('retirement')) {
    recommendation = `Based on your retirement goal, we recommend a ${riskLevel} approach. Start with ₹${investmentAmount.toLocaleString()} and increase by 10% annually.`
  } else if (goal.toLowerCase().includes('bike') || goal.toLowerCase().includes('vehicle')) {
    recommendation = `For your vehicle purchase, we suggest a ${riskLevel} strategy. You can expect to reach your goal in 3-5 years with consistent investing.`
  } else {
    recommendation = `Your ${riskLevel} investment plan is optimized for your risk profile. Stay invested for best results.`
  }

  return {
    allocation,
    totalAmount: investmentAmount,
    expectedReturn,
    riskLevel,
    recommendation,
  }
}

/**
 * Calculate compound interest projection
 */
export function calculateCompoundInterest(
  principal: number,
  monthlyContribution: number,
  annualRate: number,
  years: number
): { year: number; value: number }[] {
  const monthlyRate = annualRate / 12 / 100
  const months = years * 12
  const projection: { year: number; value: number }[] = []

  let currentValue = principal

  for (let month = 0; month <= months; month++) {
    if (month > 0) {
      // Apply monthly interest
      currentValue = currentValue * (1 + monthlyRate)
      // Add monthly contribution
      currentValue += monthlyContribution
    }

    // Record yearly values
    if (month % 12 === 0) {
      projection.push({
        year: month / 12,
        value: Math.round(currentValue),
      })
    }
  }

  return projection
}

/**
 * Calculate XIRR (Extended Internal Rate of Return)
 * Simplified version for demonstration
 */
export function calculateXIRR(
  investments: { date: Date; amount: number }[],
  currentValue: number,
  currentDate: Date
): number {
  // Simplified XIRR calculation
  // In production, use a proper XIRR library
  const totalInvested = investments.reduce((sum, inv) => sum + inv.amount, 0)
  const totalReturn = currentValue - totalInvested
  const avgYears = investments.length > 0
    ? (currentDate.getTime() - investments[0].date.getTime()) / (365.25 * 24 * 60 * 60 * 1000)
    : 1

  if (avgYears <= 0 || totalInvested <= 0) return 0

  // Approximate annualized return
  const annualizedReturn = Math.pow(currentValue / totalInvested, 1 / avgYears) - 1
  return annualizedReturn * 100
}

