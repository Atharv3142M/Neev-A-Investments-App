'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion } from 'framer-motion'
import ClayCard from '@/components/ClayCard'
import ClayButton from '@/components/ClayButton'
import { cn } from '@/lib/utils'
import { useLanguage } from '@/context/LanguageContext'
import { createClient } from '@/lib/supabase/client'
import { useAuthStore } from '@/store/authStore'

const amountSchema = z.object({
  amount: z
    .number()
    .min(10, 'Minimum investment is ₹10')
    .max(50000, 'Maximum investment is ₹50,000')
    .multipleOf(1, 'Amount must be a whole number'),
})

type AmountFormData = z.infer<typeof amountSchema>

const QUICK_AMOUNTS = [100, 500, 1000]

export default function InvestPage() {
  const router = useRouter()
  const { t } = useLanguage()
  const { user } = useAuthStore()
  const supabase = createClient()
  const [isProcessing, setIsProcessing] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)
  const [windowSize, setWindowSize] = useState({ width: 0, height: 0 })

  // Set window size on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setWindowSize({ width: window.innerWidth, height: window.innerHeight })
    }
  }, [])

  const form = useForm<AmountFormData>({
    resolver: zodResolver(amountSchema),
    defaultValues: { amount: 0 },
  })

  const amount = form.watch('amount')

  // Format amount with commas
  const formatAmount = (value: number) => {
    return value.toLocaleString('en-IN')
  }

  const handleQuickSelect = (quickAmount: number) => {
    form.setValue('amount', quickAmount, { shouldValidate: true })
  }

  const handleSubmit = async (data: AmountFormData) => {
    if (!user) return

    setIsProcessing(true)
    
    // Update window size for confetti
    if (typeof window !== 'undefined') {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      })
    }

    try {
      // Create investment record in Supabase
      const { error: invError } = await supabase
        .from('investments')
        .insert({
          user_id: user.id,
          type: 'liquid', // Default, can be changed based on risk preference
          amount: data.amount,
          current_value: data.amount, // Initial value equals investment
        })

      if (invError) throw invError

      // Create transaction record
      const { error: txError } = await supabase
        .from('transactions')
        .insert({
          user_id: user.id,
          amount: data.amount,
          type: 'debit',
          status: 'success',
          metadata: { type: 'investment' },
        })

      if (txError) throw txError

      // Update wallet balance
      const { data: userData } = await supabase
        .from('users')
        .select('wallet_balance')
        .eq('id', user.id)
        .single()

      if (userData) {
        const newBalance = (userData.wallet_balance || 0) - data.amount
        await supabase
          .from('users')
          .update({ wallet_balance: newBalance })
          .eq('id', user.id)
      }

      setIsProcessing(false)
      setShowSuccess(true)
      
      // Redirect after 3 seconds
      setTimeout(() => {
        router.push('/dashboard')
      }, 3000)
    } catch (error) {
      console.error('Investment error:', error)
      setIsProcessing(false)
      // Show error state
    }
  }

  if (isProcessing) {
    return (
      <div className="min-h-screen bg-cream-500 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="w-20 h-20 border-4 border-emerald-300 border-t-emerald-600 rounded-full animate-spin mx-auto mb-6" />
          <p className="text-2xl font-heading font-bold text-slate-900 mb-2">
            {t('processingPayment')}
          </p>
          <p className="text-slate-600 font-ui">
            {t('pleaseWait')}
          </p>
        </div>
      </div>
    )
  }

  if (showSuccess) {
    return (
      <div className="min-h-screen bg-cream-500 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center max-w-md w-full"
        >
          <ClayCard className="p-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
              className="w-24 h-24 bg-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6"
            >
              <span className="text-5xl">✓</span>
            </motion.div>
            <h1 className="text-3xl font-heading font-bold text-slate-900 mb-4">
              {t('investmentSuccessful')}
            </h1>
            <p className="text-xl font-ui text-slate-700 mb-2">
              ₹{formatAmount(amount)} {t('hasBeenInvested')}
            </p>
            <p className="text-slate-600 font-ui mb-6">
              {t('redirectingDashboard')}
            </p>
          </ClayCard>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-cream-500 pb-20 safe-area-inset-bottom">
      <header className="sticky top-0 z-40 glass-nav px-4 py-4 mb-4">
        <div className="max-w-md mx-auto flex items-center">
          <button
            onClick={() => router.back()}
            className="mr-4 text-forest-700 text-xl"
          >
            ←
          </button>
          <h1 className="text-xl font-heading font-bold text-slate-900">
            {t('investMoney')}
          </h1>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4">
        <ClayCard className="p-8">
          <h2 className="text-2xl font-heading font-bold text-slate-900 mb-2 text-center">
            {t('howMuchInvest')}
          </h2>
          <p className="text-center text-slate-600 mb-8 font-ui text-sm">
            {t('minimumAmount')}
          </p>

          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            {/* Large Central Input */}
            <div>
              <label htmlFor="amount" className="block text-sm font-ui font-medium text-slate-700 mb-3 text-center">
                {t('investmentAmount')} (₹)
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-3xl font-ui font-bold text-forest-600">
                  ₹
                </span>
                <input
                  id="amount"
                  type="number"
                  {...form.register('amount', { valueAsNumber: true })}
                  placeholder="0"
                  min={10}
                  max={50000}
                  step={1}
                  className={cn(
                    'w-full pl-12 pr-4 py-6 rounded-clay shadow-clay bg-cream-400 border-2 font-ui text-4xl number text-center',
                    'focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent',
                    form.formState.errors.amount
                      ? 'border-red-400'
                      : 'border-slate-200'
                  )}
                />
                {amount > 0 && (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-2xl font-ui font-semibold text-slate-500"
                  >
                    {formatAmount(amount)}
                  </motion.p>
                )}
              </div>
              {form.formState.errors.amount && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mt-3 clay-card p-3 bg-red-50 border-red-300"
                >
                  <p className="text-sm text-red-700 font-ui text-center">
                    {form.formState.errors.amount.message}
                  </p>
                </motion.div>
              )}
            </div>

            {/* Quick Select Chips */}
            <div>
              <p className="text-sm font-ui font-medium text-slate-700 mb-3 text-center">
                {t('quickSelect')}
              </p>
              <div className="flex gap-3 justify-center">
                {QUICK_AMOUNTS.map((quickAmount) => (
                  <button
                    key={quickAmount}
                    type="button"
                    onClick={() => handleQuickSelect(quickAmount)}
                    className={cn(
                      'px-6 py-3 rounded-clay shadow-clay font-ui font-semibold transition-all',
                      amount === quickAmount
                        ? 'bg-emerald-600 text-white scale-105'
                        : 'bg-cream-400 text-slate-900 hover:scale-105'
                    )}
                  >
                    +₹{formatAmount(quickAmount)}
                  </button>
                ))}
              </div>
            </div>

            {/* Pay Button */}
            <ClayButton
              type="submit"
              variant="primary"
              size="lg"
              className="w-full"
              disabled={!form.formState.isValid || amount < 10}
            >
              {t('invest')} ₹{amount > 0 ? formatAmount(amount) : '0'}
            </ClayButton>
          </form>
        </ClayCard>
      </main>
    </div>
  )
}

