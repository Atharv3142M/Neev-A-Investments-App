'use client'

import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface PortfolioCardProps {
  totalValue: number
  growth: number
  sparklineData: number[]
}

export default function PortfolioCard({
  totalValue,
  growth,
  sparklineData,
}: PortfolioCardProps) {
  const maxValue = Math.max(...sparklineData)
  const minValue = Math.min(...sparklineData)
  const range = maxValue - minValue || 1

  // Generate SVG path for sparkline
  const pathData = sparklineData
    .map((value, index) => {
      const x = (index / (sparklineData.length - 1)) * 100
      const y = 100 - ((value - minValue) / range) * 80 - 10 // 10% padding
      return `${index === 0 ? 'M' : 'L'} ${x} ${y}`
    })
    .join(' ')

  return (
    <div className="clay-card p-6 relative overflow-hidden">
      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-emerald-50/30 to-blue-50/30 pointer-events-none" />
      
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-4">
          <div>
              <p className="text-sm text-slate-600 font-ui mb-1">Total Portfolio Value</p>
              <p className="text-3xl font-ui font-bold number text-slate-900">
                ₹{totalValue.toLocaleString()}
              </p>
          </div>
          <div className={cn(
            'px-3 py-1.5 rounded-clay text-sm font-ui font-semibold',
            growth >= 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
          )}>
            {growth >= 0 ? '+' : ''}{growth.toFixed(2)}%
          </div>
        </div>

        {/* Sparkline Chart */}
        <div className="h-16 w-full">
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="w-full h-full"
          >
            <defs>
              <linearGradient id="sparklineGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#10B981" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
              </linearGradient>
            </defs>
            <motion.path
              d={pathData}
              fill="none"
              stroke="#10B981"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1, ease: 'easeInOut' }}
            />
            <motion.path
              d={`${pathData} L 100 90 L 0 90 Z`}
              fill="url(#sparklineGradient)"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.5 }}
            />
          </svg>
        </div>
      </div>
    </div>
  )
}

