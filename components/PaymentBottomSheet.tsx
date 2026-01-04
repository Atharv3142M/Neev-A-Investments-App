'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { cn } from '@/lib/utils'
import { openRazorpay } from '@/lib/razorpay'
import { useAuthStore } from '@/store/authStore'

type PaymentState = 'idle' | 'amount-input' | 'processing' | 'success' | 'error'

interface PaymentBottomSheetProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: (amount: number) => void
  investmentType?: 'liquid' | 'gold' | 'index'
}

const amountSchema = z.object({
  amount: z
    .number()
    .min(10, 'Minimum investment is ₹10')
    .max(50000, 'Maximum investment is ₹50,000')
    .multipleOf(1, 'Amount must be a whole number'),
})

type AmountFormData = z.infer<typeof amountSchema>

export default function PaymentBottomSheet({
  isOpen,
  onClose,
  onSuccess,
  investmentType = 'liquid',
}: PaymentBottomSheetProps) {
  const [state, setState] = useState<PaymentState>('idle')
  const [error, setError] = useState<string | null>(null)
  const { user } = useAuthStore()

  const amountForm = useForm<AmountFormData>({
    resolver: zodResolver(amountSchema),
    defaultValues: { amount: 0 },
  })

  useEffect(() => {
    if (isOpen) {
      setState('amount-input')
      amountForm.reset()
      setError(null)
    } else {
      setState('idle')
    }
  }, [isOpen])

  const handleAmountSubmit = async (data: AmountFormData) => {
    setState('processing')
    setError(null)

    try {
      // Create Razorpay order
      const orderResponse = await fetch('/api/razorpay/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: data.amount,
          investmentType,
        }),
      })

      if (!orderResponse.ok) {
        throw new Error('Failed to create payment order')
      }

      const { orderId, amount, currency } = await orderResponse.json()

      // Open Razorpay checkout
      await openRazorpay({
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
        amount: amount,
        currency: currency,
        name: 'Neev',
        description: `Investment of ₹${data.amount}`,
        order_id: orderId,
        prefill: {
          contact: user?.phone || '',
        },
        theme: {
          color: '#D4733E', // Terracotta
        },
        handler: async (response: any) => {
          // Verify payment on backend
          const verifyResponse = await fetch('/api/payments/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              amount: data.amount,
              investmentType,
            }),
          })

          if (verifyResponse.ok) {
            setState('success')
            setTimeout(() => {
              onSuccess(data.amount)
              amountForm.reset()
              setState('idle')
              onClose()
            }, 2000)
          } else {
            throw new Error('Payment verification failed')
          }
        },
      })
    } catch (err: any) {
      console.error('Payment error:', err)
      setError(err.message || 'Payment failed. Please try again.')
      setState('error')
    }
  }

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        />

        {/* Bottom Sheet */}
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          className="relative w-full max-w-md mx-auto bg-cream-500 rounded-t-[2rem] shadow-clay-lg"
        >
          {/* Handle */}
          <div className="flex justify-center pt-3 pb-2">
            <div className="w-12 h-1.5 bg-forest-300 rounded-full" />
          </div>

          <div className="px-6 pb-8 safe-area-inset-bottom">
            {/* Amount Input */}
            {state === 'amount-input' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="text-2xl font-heading font-bold text-forest-900 mb-2">
                    Enter Amount
                  </h2>
                  <p className="text-forest-600 text-sm font-ui">
                    Minimum ₹10, Maximum ₹50,000
                  </p>
                </div>

                <form onSubmit={amountForm.handleSubmit(handleAmountSubmit)} className="space-y-4">
                  <div>
                    <label htmlFor="amount" className="block text-sm font-ui font-medium text-forest-700 mb-2">
                      Investment Amount (₹)
                    </label>
                    <input
                      id="amount"
                      type="number"
                      {...amountForm.register('amount', { valueAsNumber: true })}
                      placeholder="100"
                      min={10}
                      max={50000}
                      step={1}
                      className={cn(
                        'w-full px-4 py-3 rounded-clay shadow-clay bg-cream-400 border-2 font-ui text-lg number',
                        'focus:outline-none focus:ring-2 focus:ring-terracotta-500 focus:border-transparent',
                        amountForm.formState.errors.amount
                          ? 'border-red-400'
                          : 'border-terracotta-200'
                      )}
                    />
                    {amountForm.formState.errors.amount && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="mt-2 clay-card p-3 bg-red-50 border-red-300"
                      >
                        <p className="text-sm text-red-700 font-ui">
                          {amountForm.formState.errors.amount.message}
                        </p>
                      </motion.div>
                    )}
                  </div>

                  {error && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="clay-card p-3 bg-red-50 border-red-300"
                    >
                      <p className="text-sm text-red-700 font-ui">{error}</p>
                    </motion.div>
                  )}

                  <button
                    type="submit"
                    disabled={!amountForm.formState.isValid || amountForm.formState.isSubmitting}
                    className={cn(
                      'w-full py-3 rounded-clay shadow-clay font-ui font-semibold transition-all',
                      amountForm.formState.isValid
                        ? 'bg-terracotta-500 text-white hover:bg-terracotta-600'
                        : 'bg-forest-300 text-forest-500 cursor-not-allowed'
                    )}
                  >
                    {amountForm.formState.isSubmitting ? 'Processing...' : 'Continue to Payment'}
                  </button>
                </form>
              </motion.div>
            )}

            {/* Processing */}
            {state === 'processing' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center py-12 space-y-4"
              >
                <div className="w-16 h-16 border-4 border-terracotta-300 border-t-terracotta-600 rounded-full animate-spin" />
                <p className="text-forest-700 font-ui">Opening payment gateway...</p>
              </motion.div>
            )}

            {/* Success */}
            {state === 'success' && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center justify-center py-12 space-y-4"
              >
                <div className="w-20 h-20 bg-forest-500 rounded-full flex items-center justify-center">
                  <span className="text-4xl">✓</span>
                </div>
                <p className="text-xl font-heading font-bold text-forest-900">
                  Payment Successful!
                </p>
                <p className="text-forest-600 text-center font-ui">
                  Your investment has been processed successfully
                </p>
              </motion.div>
            )}

            {/* Error */}
            {state === 'error' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-4"
              >
                <div className="clay-card p-6 bg-red-50 border-red-300 text-center">
                  <p className="text-lg font-heading font-bold text-red-700 mb-2">
                    Payment Failed
                  </p>
                  <p className="text-sm text-red-600 font-ui">{error}</p>
                </div>
                <button
                  onClick={() => {
                    setState('amount-input')
                    setError(null)
                  }}
                  className="w-full py-3 rounded-clay shadow-clay bg-terracotta-500 text-white font-ui font-semibold"
                >
                  Try Again
                </button>
              </motion.div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
