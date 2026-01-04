'use client'

import { useState, useMemo } from 'react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { motion } from 'framer-motion'
import { calculateCompoundInterest } from '@/lib/roboAdvisor'
import ClayCard from './ClayCard'
import { cn } from '@/lib/utils'

interface WealthChartProps {
  initialInvestment?: number
  monthlyContribution?: number
  years?: number
}

export default function WealthChart({
  initialInvestment = 0,
  monthlyContribution = 50,
  years = 10,
}: WealthChartProps) {
  const [dailyAmount, setDailyAmount] = useState(50)

  // Calculate monthly from daily
  const monthlyAmount = useMemo(() => dailyAmount * 30, [dailyAmount])

  // Calculate projections
  const bankProjection = useMemo(() => {
    return calculateCompoundInterest(initialInvestment, monthlyAmount, 3, years)
  }, [initialInvestment, monthlyAmount, years])

  const neevProjection = useMemo(() => {
    return calculateCompoundInterest(initialInvestment, monthlyAmount, 12, years)
  }, [initialInvestment, monthlyAmount, years])

  // Combine data for chart
  const chartData = useMemo(() => {
    return bankProjection.map((bank, index) => ({
      year: bank.year,
      'Bank Savings (3%)': bank.value,
      'Neev Investing (12%)': neevProjection[index]?.value || 0,
    }))
  }, [bankProjection, neevProjection])

  // Final values
  const bankFinal = bankProjection[bankProjection.length - 1]?.value || 0
  const neevFinal = neevProjection[neevProjection.length - 1]?.value || 0
  const difference = neevFinal - bankFinal

  // Format currency
  const formatCurrency = (value: number) => {
    if (value >= 100000) {
      return `₹${(value / 100000).toFixed(1)}L`
    }
    return `₹${value.toLocaleString()}`
  }

  const formatTooltip = (value: number) => {
    return `₹${value.toLocaleString('en-IN')}`
  }

  return (
    <ClayCard className="p-6">
      <div className="mb-6">
        <h3 className="text-xl font-heading font-bold text-slate-900 mb-2">
          Wealth Projection
        </h3>
        <p className="text-sm text-slate-600 font-ui">
          See how your money grows over time
        </p>
      </div>

      {/* Slider */}
      <div className="mb-6">
        <label className="block text-sm font-ui font-medium text-slate-700 mb-3">
          If I invest ₹{dailyAmount}/day...
        </label>
        <input
          type="range"
          min="10"
          max="500"
          step="10"
          value={dailyAmount}
          onChange={(e) => setDailyAmount(Number(e.target.value))}
          className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
        />
        <div className="flex justify-between text-xs text-slate-500 font-ui mt-1">
          <span>₹10/day</span>
          <span>₹500/day</span>
        </div>
      </div>

      {/* Chart */}
      <div className="h-64 mb-6">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorBank" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#94A3B8" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#94A3B8" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorNeev" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10B981" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
            <XAxis
              dataKey="year"
              stroke="#64748B"
              fontSize={12}
              tickFormatter={(value) => `${value}Y`}
            />
            <YAxis
              stroke="#64748B"
              fontSize={12}
              tickFormatter={(value) => {
                if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`
                return `₹${(value / 1000).toFixed(0)}K`
              }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'white',
                border: '1px solid #E2E8F0',
                borderRadius: '12px',
                padding: '8px 12px',
              }}
              formatter={formatTooltip}
              labelFormatter={(label) => `Year ${label}`}
            />
            <Legend
              wrapperStyle={{ paddingTop: '20px' }}
              iconType="circle"
            />
            <Area
              type="monotone"
              dataKey="Bank Savings (3%)"
              stroke="#94A3B8"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorBank)"
            />
            <Area
              type="monotone"
              dataKey="Neev Investing (12%)"
              stroke="#10B981"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#colorNeev)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Projection Summary */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid grid-cols-2 gap-4"
      >
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
          <p className="text-xs text-slate-600 font-ui mb-1">Bank Savings</p>
          <p className="text-lg font-ui font-bold text-slate-900 number">
            {formatCurrency(bankFinal)}
          </p>
          <p className="text-xs text-slate-500 font-ui mt-1">in {years} years</p>
        </div>
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
          <p className="text-xs text-emerald-700 font-ui mb-1">Neev Investing</p>
          <p className="text-lg font-ui font-bold text-emerald-900 number">
            {formatCurrency(neevFinal)}
          </p>
          <p className="text-xs text-emerald-600 font-ui mt-1">in {years} years</p>
        </div>
      </motion.div>

      {/* Difference Highlight */}
      {difference > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-4 p-4 rounded-xl bg-gradient-to-r from-emerald-50 to-emerald-100 border border-emerald-200"
        >
          <p className="text-sm font-ui text-emerald-900 text-center">
            <span className="font-semibold">You'll have {formatCurrency(difference)} more</span>
            <br />
            <span className="text-xs">by investing with Neev</span>
          </p>
        </motion.div>
      )}
    </ClayCard>
  )
}

