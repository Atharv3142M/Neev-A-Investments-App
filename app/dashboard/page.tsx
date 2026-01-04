'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import BottomNavigation from '@/components/BottomNavigation'
import PortfolioCard from '@/components/PortfolioCard'
import TransactionHistory, { Transaction } from '@/components/TransactionHistory'
import WealthChart from '@/components/WealthChart'
import ClayCard from '@/components/ClayCard'
import { format } from 'date-fns'
import { createClient } from '@/lib/supabase/client'
import { useAuthStore } from '@/store/authStore'
import { useLanguage } from '@/context/LanguageContext'

export default function DashboardPage() {
  const router = useRouter()
  const { user } = useAuthStore()
  const { t, language } = useLanguage()
  const [totalValue, setTotalValue] = useState(0)
  const [walletBalance, setWalletBalance] = useState(0)
  const [growth, setGrowth] = useState(0)
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [sparklineData, setSparklineData] = useState<number[]>([])
  const [loading, setLoading] = useState(true)

  const supabase = createClient()

  useEffect(() => {
    if (user) {
      fetchDashboardData()
    }
  }, [user])

  const fetchDashboardData = async () => {
    if (!user) return

    try {
      setLoading(true)

      // Fetch user wallet balance
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('wallet_balance')
        .eq('id', user.id)
        .single()

      if (userData) {
        setWalletBalance(userData.wallet_balance || 0)
      }

      // Fetch investments and calculate total value
      const { data: investments, error: invError } = await supabase
        .from('investments')
        .select('amount, current_value, created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (investments && investments.length > 0) {
        const total = investments.reduce((sum, inv) => sum + Number(inv.current_value), 0)
        const totalInvested = investments.reduce((sum, inv) => sum + Number(inv.amount), 0)
        setTotalValue(total)
        
        // Calculate growth percentage
        if (totalInvested > 0) {
          const growthPercent = ((total - totalInvested) / totalInvested) * 100
          setGrowth(growthPercent)
        }

        // Generate sparkline data from investment history
        const sparkline = investments
          .slice()
          .reverse()
          .map((inv) => Number(inv.current_value))
        setSparklineData(sparkline)
      }

      // Fetch recent transactions
      const { data: txData, error: txError } = await supabase
        .from('transactions')
        .select('id, amount, type, created_at, status')
        .eq('user_id', user.id)
        .eq('status', 'success')
        .order('created_at', { ascending: false })
        .limit(10)

      if (txData) {
        const formattedTransactions: Transaction[] = txData.map((tx) => ({
          id: tx.id,
          amount: Number(tx.amount),
          type: tx.type === 'debit' ? 'investment' : tx.type === 'credit' ? 'dividend' : 'withdrawal',
          date: new Date(tx.created_at),
        }))
        setTransactions(formattedTransactions)
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  // Refresh data when component mounts (after returning from invest page)
  useEffect(() => {
    const handleFocus = () => {
      fetchDashboardData()
    }
    window.addEventListener('focus', handleFocus)
    return () => window.removeEventListener('focus', handleFocus)
  }, [])

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return t('welcome')
    if (hour < 17) return t('goodAfternoon')
    return t('goodEvening')
  }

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
      {/* Header */}
      <header className="sticky top-0 z-40 glass-nav px-4 py-4 mb-4">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-heading font-bold text-slate-900">
              {getGreeting()}, {user?.user_metadata?.name || t('profile')}
            </h1>
            <p className="text-sm text-slate-600 font-ui">
              {format(new Date(), language === 'hi' ? 'dd MMMM, yyyy' : 'EEEE, MMMM dd')}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button className="w-10 h-10 rounded-full bg-cream-400 flex items-center justify-center text-xl">
              🔔
            </button>
            <button className="w-10 h-10 rounded-full bg-emerald-600 flex items-center justify-center text-white text-lg font-heading">
              {user?.user_metadata?.name?.[0]?.toUpperCase() || 'U'}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 space-y-4">
        {/* Portfolio Card */}
        <PortfolioCard
          totalValue={totalValue}
          growth={growth}
          sparklineData={sparklineData.length > 0 ? sparklineData : [totalValue]}
        />

        {/* Wallet Balance Card */}
        <ClayCard className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600 font-ui mb-1">{t('availableBalance')}</p>
              <p className="text-2xl font-ui font-bold number text-slate-900">
                ₹{walletBalance.toLocaleString()}
              </p>
            </div>
            <div className="w-20 h-20 relative">
              <svg viewBox="0 0 100 100" className="w-full h-full">
                <ellipse cx="50" cy="70" rx="30" ry="20" fill="#D4733E" />
                <ellipse cx="50" cy="50" rx="25" ry="30" fill="#E88B5C" />
                <ellipse cx="50" cy="30" rx="28" ry="8" fill="#B85A2E" />
              </svg>
            </div>
          </div>
        </ClayCard>

        {/* Wealth Projection Chart */}
        <WealthChart
          initialInvestment={totalValue}
          monthlyContribution={500}
          years={10}
        />

        {/* Transaction History */}
        <TransactionHistory transactions={transactions} />

        {/* AI Advisor Card */}
        <ClayCard className="p-6 cursor-pointer" onClick={() => router.push('/dashboard/advisor')}>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-heading font-bold text-slate-900 mb-1">
                {t('neevAIAdvisor')}
              </h3>
              <p className="text-sm text-slate-600 font-ui">
                {t('getPersonalizedPlan')}
              </p>
            </div>
            <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center">
              <span className="text-2xl">🤖</span>
            </div>
          </div>
        </ClayCard>

        {/* Floating Action Button - Navigate to invest page */}
        <motion.button
          onClick={() => router.push('/dashboard/invest')}
          className="fixed bottom-24 right-4 w-16 h-16 rounded-full clay-button bg-emerald-600 text-white text-2xl shadow-clay-lg z-40"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          aria-label="Invest money"
        >
          +
        </motion.button>
      </main>

      {/* Bottom Navigation */}
      <BottomNavigation />
    </div>
  )
}
