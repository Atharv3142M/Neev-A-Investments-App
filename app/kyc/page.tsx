'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion, AnimatePresence } from 'framer-motion'
import ClayCard from '@/components/ClayCard'
import ClayButton from '@/components/ClayButton'
import { cn } from '@/lib/utils'

const panSchema = z.object({
  pan: z
    .string()
    .length(10, 'PAN must be 10 characters')
    .regex(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, 'Invalid PAN format (e.g., ABCDE1234F)'),
  name: z.string().min(2, 'Name is required'),
})

type PanFormData = z.infer<typeof panSchema>

export default function KYCPage() {
  const router = useRouter()
  const [step, setStep] = useState<'pan' | 'verifying' | 'verified'>('pan')
  const [verifiedName, setVerifiedName] = useState('')

  const form = useForm<PanFormData>({
    resolver: zodResolver(panSchema),
    defaultValues: { pan: '', name: '' },
  })

  const handlePanSubmit = async (data: PanFormData) => {
    setStep('verifying')

    // Simulate NSDL verification delay
    setTimeout(() => {
      setVerifiedName(data.name)
      setStep('verified')
    }, 2500)
  }

  // Auto-uppercase PAN input
  const handlePanChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '')
    form.setValue('pan', value, { shouldValidate: true })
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
            KYC Verification
          </h1>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4">
        <AnimatePresence mode="wait">
          {step === 'pan' && (
            <motion.div
              key="pan"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <ClayCard className="p-8">
                <div className="text-center mb-6">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-emerald-100 flex items-center justify-center">
                    <span className="text-3xl">🆔</span>
                  </div>
                  <h2 className="text-2xl font-heading font-bold text-slate-900 mb-2">
                    Verify Your Identity
                  </h2>
                  <p className="text-slate-600 font-ui text-sm">
                    Enter your PAN card details for verification
                  </p>
                </div>

                <form onSubmit={form.handleSubmit(handlePanSubmit)} className="space-y-6">
                  <div>
                    <label htmlFor="pan" className="block text-sm font-ui font-medium text-slate-700 mb-2">
                      PAN Card Number
                    </label>
                    <input
                      id="pan"
                      type="text"
                      {...form.register('pan')}
                      onChange={handlePanChange}
                      placeholder="ABCDE1234F"
                      maxLength={10}
                      className={cn(
                        'w-full px-4 py-3 rounded-clay shadow-clay bg-cream-400 border font-ui text-lg uppercase tracking-widest',
                        'focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent',
                        form.formState.errors.pan
                          ? 'border-red-400'
                          : 'border-slate-200'
                      )}
                    />
                    {form.formState.errors.pan && (
                      <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="mt-2 text-sm text-red-600 font-ui"
                      >
                        {form.formState.errors.pan.message}
                      </motion.p>
                    )}
                    <p className="mt-2 text-xs text-slate-500 font-ui">
                      Format: ABCDE1234F (5 letters, 4 numbers, 1 letter)
                    </p>
                  </div>

                  <div>
                    <label htmlFor="name" className="block text-sm font-ui font-medium text-slate-700 mb-2">
                      Full Name (as per PAN)
                    </label>
                    <input
                      id="name"
                      type="text"
                      {...form.register('name')}
                      placeholder="Enter your full name"
                      className={cn(
                        'w-full px-4 py-3 rounded-clay shadow-clay bg-cream-400 border font-ui',
                        'focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent',
                        form.formState.errors.name
                          ? 'border-red-400'
                          : 'border-slate-200'
                      )}
                    />
                    {form.formState.errors.name && (
                      <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="mt-2 text-sm text-red-600 font-ui"
                      >
                        {form.formState.errors.name.message}
                      </motion.p>
                    )}
                  </div>

                  <ClayButton
                    type="submit"
                    variant="primary"
                    size="lg"
                    className="w-full"
                    disabled={!form.formState.isValid}
                  >
                    Verify with NSDL
                  </ClayButton>
                </form>
              </ClayCard>
            </motion.div>
          )}

          {step === 'verifying' && (
            <motion.div
              key="verifying"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="flex items-center justify-center min-h-[60vh]"
            >
              <ClayCard className="p-8 text-center">
                <div className="w-16 h-16 border-4 border-emerald-300 border-t-emerald-600 rounded-full animate-spin mx-auto mb-6" />
                <h3 className="text-xl font-heading font-bold text-slate-900 mb-2">
                  Verifying with NSDL...
                </h3>
                <p className="text-slate-600 font-ui text-sm">
                  Please wait while we verify your PAN details
                </p>
              </ClayCard>
            </motion.div>
          )}

          {step === 'verified' && (
            <motion.div
              key="verified"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-4"
            >
              <ClayCard className="p-8 text-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                  className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6"
                >
                  <span className="text-4xl">✓</span>
                </motion.div>
                <h2 className="text-2xl font-heading font-bold text-slate-900 mb-2">
                  KYC Verified!
                </h2>
                <p className="text-slate-600 font-ui mb-4">
                  Verified: <span className="font-semibold text-slate-900">{verifiedName}</span>
                </p>
                <p className="text-sm text-slate-500 font-ui mb-6">
                  Your identity has been successfully verified with NSDL
                </p>
                <ClayButton
                  onClick={() => router.push('/dashboard')}
                  variant="primary"
                  size="lg"
                  className="w-full"
                >
                  Continue to Dashboard
                </ClayButton>
              </ClayCard>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  )
}

