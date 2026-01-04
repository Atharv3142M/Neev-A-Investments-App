'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import ClayCard from '@/components/ClayCard'
import ClayButton from '@/components/ClayButton'
import RiskSlider from '@/components/RiskSlider'
import { useLanguage } from '@/context/LanguageContext'

export default function OnboardingPage() {
  const router = useRouter()
  const { language, setLanguage, t } = useLanguage()
  const [step, setStep] = useState<'language' | 'risk'>('language')
  const [selectedLanguage, setSelectedLanguage] = useState<'hindi' | 'english' | null>(null)
  const [riskLevel, setRiskLevel] = useState<'safe' | 'growth' | null>(null)

  const languages = [
    { code: 'hindi' as const, label: 'हिंदी', flag: '🇮🇳', lang: 'hi' as const },
    { code: 'english' as const, label: 'English', flag: '🇬🇧', lang: 'en' as const },
  ]

  const handleLanguageSelect = (lang: 'hindi' | 'english', langCode: 'en' | 'hi') => {
    setSelectedLanguage(lang)
    setLanguage(langCode)
    setTimeout(() => setStep('risk'), 300)
  }

  const handleRiskChange = (level: 'safe' | 'growth') => {
    setRiskLevel(level)
  }

  const handleContinue = () => {
    if (riskLevel) {
      // Store risk preference (could be saved to user profile)
      // Navigate to dashboard
      router.push('/dashboard')
    }
  }

  return (
    <main className="min-h-screen bg-cream-500 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Logo/Title */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-heading font-bold text-slate-900 mb-2">
            Neev
          </h1>
          <p className="text-xl text-slate-700 font-ui">
            Foundation for Your Future
          </p>
        </div>

        {/* Language Selection Step */}
        {step === 'language' && (
          <ClayCard className="p-8">
            <h2 className="text-3xl font-heading font-bold text-slate-900 mb-6 text-center">
              {t('language')} चुनें / Choose Your Language
            </h2>
            <div className="grid grid-cols-2 gap-4">
              {languages.map((lang) => (
                <ClayButton
                  key={lang.code}
                  onClick={() => handleLanguageSelect(lang.code, lang.lang)}
                  variant={language === lang.lang ? 'primary' : 'secondary'}
                  size="lg"
                  className="flex flex-col items-center justify-center h-32"
                >
                  <span className="text-4xl mb-2">{lang.flag}</span>
                  <span className="text-xl font-heading">{lang.label}</span>
                </ClayButton>
              ))}
            </div>
          </ClayCard>
        )}

        {/* Risk Selection Step */}
        {step === 'risk' && (
          <ClayCard className="p-8">
            <h2 className="text-3xl font-heading font-bold text-slate-900 mb-2 text-center">
              {t('riskAppetite')}
            </h2>
            <p className="text-center text-slate-700 mb-8 font-ui">
              {language === 'hi' ? 'चुनें कि आप अपना पैसा कैसे बढ़ाना चाहते हैं' : 'Select how you want your money to grow'}
            </p>

            <RiskSlider onRiskChange={handleRiskChange} />

            {riskLevel && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="mt-8"
              >
                <ClayButton
                  onClick={handleContinue}
                  variant="primary"
                  size="lg"
                  className="w-full"
                >
                  {t('continue')} {language === 'hi' ? 'डैशबोर्ड पर' : 'to Dashboard'}
                </ClayButton>
              </motion.div>
            )}
          </ClayCard>
        )}
      </div>
    </main>
  )
}

