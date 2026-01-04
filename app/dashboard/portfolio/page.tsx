'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts'
import ClayCard from '@/components/ClayCard'
import BottomNavigation from '@/components/BottomNavigation'
import { createClient } from '@/lib/supabase/client'
import { useAuthStore } from '@/store/authStore'
import { useLanguage } from '@/context/LanguageContext'
import { cn } from '@/lib/utils'

interface Investment {
  id: string
  type: 'liquid' | 'gold' | 'index'
  amount: number
  current_value: number
  created_at: string
}

const COLORS = {
  liquid: '#3B82F6', // Blue
  gold: '#F59E0B', // Amber
  index: '#10B981', // Emerald
}

const TYPE_LABELS = {
  liquid: 'Liquid Funds',
  gold: 'Digital Gold',
  index: 'Index Funds',
}

export default function PortfolioPage() {
  const router = useRouter()
  const { user } = useAuthStore()
  const { t } = useLanguage()
  const supabase = createClient()
  const [investments, setInvestments] = useState<Investment[]>([])
  const [loading, setLoading] = useState(true)
  const [totalInvested, setTotalInvested] = useState(0)
  const [currentValue, setCurrentValue] = useState(0)

  useEffect(() => {
    if (user) {
      fetchInvestments()
    }
  }, [user])

  const fetchInvestments = async () => {
    if (!user) return

    try {
      const { data, error } = await supabase
        .from('investments')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (error) throw error

      if (data) {
        setInvestments(data as Investment[])
        
        // Calculate totals
        const invested = data.reduce((sum, inv) => sum + Number(inv.amount), 0)
        const value = data.reduce((sum, inv) => sum + Number(inv.current_value), 0)
        
        setTotalInvested(invested)
        setCurrentValue(value)
      }
    } catch (error) {
      console.error('Error fetching investments:', error)
    } finally {
      setLoading(false)
    }
  }

  // Prepare data for donut chart
  const chartData = investments.reduce((acc, inv) => {
    const existing = acc.find((item) => item.name === TYPE_LABELS[inv.type])
    if (existing) {
      existing.value += Number(inv.current_value)
    } else {
      acc.push({
        name: TYPE_LABELS[inv.type],
        value: Number(inv.current_value),
        color: COLORS[inv.type],
      })
    }
    return acc
  }, [] as Array<{ name: string; value: number; color: string }>)

  const totalReturns = currentValue - totalInvested
  const returnPercentage = totalInvested > 0 ? ((totalReturns / totalInvested) * 100) : 0

  if (loading) {
    return (
      <div className="min-h-screen bg-cream-500 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-emerald-300 border-t-emerald-600 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-700 font-ui">{t('loading')}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-cream-500 pb-20 safe-area-inset-bottom">
      <header className="sticky top-0 z-40 glass-nav px-4 py-4 mb-4">
        <div className="max-w-md mx-auto flex items-center">
          <button
            onClick={() => router.back()}
            className="mr-4 text-slate-700 text-xl"
          >
            ←
          </button>
          <h1 className="text-xl font-heading font-bold text-slate-900">
            {t('portfolio')}
          </h1>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 space-y-4">
        {/* Summary Cards */}
        <div className="grid grid-cols-2 gap-4">
          <ClayCard className="p-4">
            <p className="text-xs text-slate-600 font-ui mb-1">{t('totalInvested')}</p>
            <p className="text-2xl font-ui font-bold number text-slate-900">
              ₹{totalInvested.toLocaleString()}
            </p>
          </ClayCard>
          <ClayCard className="p-4">
            <p className="text-xs text-slate-600 font-ui mb-1">{t('currentValue')}</p>
            <p className="text-2xl font-ui font-bold number text-slate-900">
              ₹{currentValue.toLocaleString()}
            </p>
          </ClayCard>
        </div>

        {/* Returns Card */}
        <ClayCard className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600 font-ui mb-1">{t('totalReturns')}</p>
              <p className={cn(
                'text-3xl font-ui font-bold number',
                totalReturns >= 0 ? 'text-emerald-600' : 'text-red-600'
              )}>
                {totalReturns >= 0 ? '+' : ''}₹{totalReturns.toLocaleString()}
              </p>
            </div>
            <div className={cn(
              'px-4 py-2 rounded-clay text-lg font-ui font-semibold',
              returnPercentage >= 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
            )}>
              {returnPercentage >= 0 ? '+' : ''}{returnPercentage.toFixed(2)}%
            </div>
          </div>
        </ClayCard>

        {/* Donut Chart */}
        {chartData.length > 0 ? (
          <ClayCard className="p-6">
            <h3 className="text-lg font-heading font-bold text-slate-900 mb-4">
              {t('activeInvestments')}
            </h3>
            <div className="h-64 mb-4">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number) => `₹${value.toLocaleString()}`}
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #E2E8F0',
                      borderRadius: '12px',
                    }}
                  />
                  <Legend
                    wrapperStyle={{ paddingTop: '20px' }}
                    iconType="circle"
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Legend */}
            <div className="space-y-2">
              {chartData.map((item, index) => (
                <div key={index} className="flex items-center justify-between p-2 rounded-lg bg-slate-50">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-sm font-ui text-slate-900">{item.name}</span>
                  </div>
                  <span className="text-sm font-ui font-semibold number text-slate-900">
                    ₹{item.value.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </ClayCard>
        ) : (
          <ClayCard className="p-6 text-center">
            <p className="text-slate-600 font-ui mb-2">{t('noInvestments')}</p>
            <p className="text-sm text-slate-500 font-ui">{t('startInvestingToSee')}</p>
            <ClayButton
              onClick={() => router.push('/dashboard/invest')}
              className="mt-4"
            >
              {t('startInvesting')}
            </ClayButton>
          </ClayCard>
        )}

        {/* Investment List */}
        {investments.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-lg font-heading font-bold text-slate-900 px-1">
              {t('activeInvestments')}
            </h3>
            {investments.map((investment) => {
              const returnAmount = Number(investment.current_value) - Number(investment.amount)
              const returnPercent = Number(investment.amount) > 0
                ? ((returnAmount / Number(investment.amount)) * 100)
                : 0

              return (
                <ClayCard key={investment.id} className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="font-ui font-semibold text-slate-900">
                        {TYPE_LABELS[investment.type]}
                      </p>
                      <p className="text-xs text-slate-500 font-ui">
                        {new Date(investment.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-ui font-bold number text-slate-900">
                        ₹{Number(investment.current_value).toLocaleString()}
                      </p>
                      <p className={cn(
                        'text-xs font-ui',
                        returnPercent >= 0 ? 'text-emerald-600' : 'text-red-600'
                      )}>
                        {returnPercent >= 0 ? '+' : ''}{returnPercent.toFixed(2)}%
                      </p>
                    </div>
                  </div>
                  <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-600 transition-all"
                      style={{
                        width: `${Math.min(100, (Number(investment.current_value) / Number(investment.amount)) * 100)}%`,
                      }}
                    />
                  </div>
                </ClayCard>
              )
            })}
          </div>
        )}
      </main>

      <BottomNavigation />
    </div>
  )
}

