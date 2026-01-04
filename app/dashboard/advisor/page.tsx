'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { calculateAllocation, UserProfile } from '@/lib/roboAdvisor'
import ClayCard from '@/components/ClayCard'
import ClayButton from '@/components/ClayButton'
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts'
import { cn } from '@/lib/utils'
import { useLanguage } from '@/context/LanguageContext'
import { createClient } from '@/lib/supabase/client'
import { useAuthStore } from '@/store/authStore'

const QUESTIONS = [
  {
    id: 'age',
    question: 'What is your age?',
    type: 'number',
    placeholder: 'Enter your age',
  },
  {
    id: 'goal',
    question: 'What is your investment goal?',
    type: 'select',
    options: ['Buy Bike', 'Buy House', 'Retirement', 'Emergency Fund', 'Vacation'],
  },
  {
    id: 'risk',
    question: 'On a scale of 1-10, what is your risk appetite?',
    type: 'slider',
    min: 1,
    max: 10,
  },
]

export default function AdvisorPage() {
  const router = useRouter()
  const { t } = useLanguage()
  const { user } = useAuthStore()
  const supabase = createClient()
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Record<string, any>>({})
  const [showPlan, setShowPlan] = useState(false)
  const [investmentAmount] = useState(100)

  const currentQuestion = QUESTIONS[step]
  const isLastStep = step === QUESTIONS.length - 1

  const handleAnswer = (value: any) => {
    setAnswers({ ...answers, [currentQuestion.id]: value })
  }

  const handleNext = () => {
    if (isLastStep) {
      setShowPlan(true)
    } else {
      setStep(step + 1)
    }
  }

  const handleBack = () => {
    if (step > 0) {
      setStep(step - 1)
    } else {
      router.back()
    }
  }

  const profile: UserProfile = {
    age: answers.age || 25,
    goal: answers.goal || 'Retirement',
    riskAppetite: answers.risk || 5,
  }

  const plan = showPlan ? calculateAllocation(profile, investmentAmount) : null

  const COLORS = plan?.allocation.map((a) => a.color) || []

  return (
    <div className="min-h-screen bg-cream-500 pb-20 safe-area-inset-bottom">
      <header className="sticky top-0 z-40 glass-nav px-4 py-4 mb-4">
        <div className="max-w-md mx-auto flex items-center">
          <button onClick={handleBack} className="mr-4 text-slate-700 text-xl">
            ←
          </button>
          <h1 className="text-xl font-heading font-bold text-slate-900">
            {t('neevAI')}
          </h1>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4">
        {!showPlan ? (
          <ClayCard className="p-6">
            {/* Progress Indicator */}
            <div className="mb-6">
              <div className="flex justify-between text-xs text-slate-500 font-ui mb-2">
                <span>{t('question')} {step + 1} {t('of')} {QUESTIONS.length}</span>
                <span>{Math.round(((step + 1) / QUESTIONS.length) * 100)}%</span>
              </div>
              <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-emerald-600 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${((step + 1) / QUESTIONS.length) * 100}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            </div>

            {/* Question */}
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <h2 className="text-2xl font-heading font-bold text-slate-900">
                  {currentQuestion.id === 'age' && t('whatIsYourAge')}
                  {currentQuestion.id === 'goal' && t('whatIsInvestmentGoal')}
                  {currentQuestion.id === 'risk' && t('riskAppetite')}
                </h2>

                {/* Input based on type */}
                {currentQuestion.type === 'number' && (
                  <input
                    type="number"
                    value={answers[currentQuestion.id] || ''}
                    onChange={(e) => handleAnswer(Number(e.target.value))}
                    placeholder={currentQuestion.id === 'age' ? t('enterYourAge') : currentQuestion.placeholder}
                    className="w-full px-4 py-3 rounded-clay shadow-clay bg-cream-400 border border-slate-200 font-ui text-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                )}

                {currentQuestion.type === 'select' && (
                  <div className="space-y-3">
                    {currentQuestion.options?.map((option) => (
                      <button
                        key={option}
                        onClick={() => handleAnswer(option)}
                        className={cn(
                          'w-full px-4 py-3 rounded-clay shadow-clay text-left font-ui transition-all',
                          answers[currentQuestion.id] === option
                            ? 'bg-emerald-600 text-white'
                            : 'bg-cream-400 text-slate-900 hover:bg-cream-300'
                        )}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                )}

                {currentQuestion.type === 'slider' && (
                  <div className="space-y-4">
                    <input
                      type="range"
                      min={currentQuestion.min}
                      max={currentQuestion.max}
                      value={answers[currentQuestion.id] || 5}
                      onChange={(e) => handleAnswer(Number(e.target.value))}
                      className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                    />
                    <div className="flex justify-between text-sm text-slate-600 font-ui">
                      <span>{t('lowRisk')}</span>
                      <span className="text-lg font-bold text-emerald-600">
                        {answers[currentQuestion.id] || 5}
                      </span>
                      <span>{t('highRisk')}</span>
                    </div>
                  </div>
                )}

                <ClayButton
                  onClick={handleNext}
                  disabled={!answers[currentQuestion.id]}
                  className="w-full"
                >
                  {isLastStep ? t('getMyPlan') : t('next')}
                </ClayButton>
              </motion.div>
            </AnimatePresence>
          </ClayCard>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            {/* Personalized Plan Card */}
            <ClayCard className="p-6">
              <h2 className="text-2xl font-heading font-bold text-slate-900 mb-2">
                {t('personalizedPlan')}
              </h2>
              <p className="text-slate-600 font-ui text-sm mb-6">
                {plan?.recommendation}
              </p>

              {/* Pie Chart */}
              <div className="h-64 mb-6">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={plan?.allocation}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="percentage"
                    >
                      {plan?.allocation.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value: number) => `₹${value.toLocaleString()}`}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Allocation Breakdown */}
              <div className="space-y-3">
                {plan?.allocation.map((asset, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: asset.color }}
                      />
                      <div>
                        <p className="font-ui font-semibold text-slate-900">
                          {asset.asset}
                        </p>
                        <p className="text-xs text-slate-500 font-ui">
                          {asset.description}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-ui font-bold text-slate-900 number">
                        ₹{asset.amount.toLocaleString()}
                      </p>
                      <p className="text-xs text-slate-500 font-ui">
                        {asset.percentage}%
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Expected Return */}
              <div className="mt-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200">
                <p className="text-sm text-emerald-700 font-ui mb-1">
                  {t('expectedAnnualReturn')}
                </p>
                <p className="text-2xl font-ui font-bold text-emerald-900 number">
                  {plan?.expectedReturn.toFixed(1)}%
                </p>
                <p className="text-xs text-emerald-600 font-ui mt-1">
                  {t('basedOnRiskProfile', { riskLevel: plan?.riskLevel || 'moderate' })}
                </p>
              </div>

              <ClayButton
                onClick={async () => {
                  // Auto-invest the recommended amount
                  if (user && plan) {
                    try {
                      // Create investment
                      await supabase.from('investments').insert({
                        user_id: user.id,
                        type: plan.riskLevel === 'aggressive' ? 'index' : plan.riskLevel === 'moderate' ? 'index' : 'liquid',
                        amount: investmentAmount,
                        current_value: investmentAmount,
                      })

                      // Create transaction
                      await supabase.from('transactions').insert({
                        user_id: user.id,
                        amount: investmentAmount,
                        type: 'debit',
                        status: 'success',
                        metadata: { source: 'ai-advisor' },
                      })
                    } catch (error) {
                      console.error('Auto-invest error:', error)
                    }
                  }
                  router.push('/dashboard/invest')
                }}
                className="w-full mt-6"
              >
                {t('startInvesting')}
              </ClayButton>
            </ClayCard>
          </motion.div>
        )}
      </main>
    </div>
  )
}

