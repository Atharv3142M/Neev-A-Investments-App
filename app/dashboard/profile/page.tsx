'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import BottomNavigation from '@/components/BottomNavigation'
import ClayCard from '@/components/ClayCard'
import ClayButton from '@/components/ClayButton'
import { createClient } from '@/lib/supabase/client'
import { useAuthStore } from '@/store/authStore'
import { useLanguage } from '@/context/LanguageContext'
import { cn } from '@/lib/utils'

export default function ProfilePage() {
  const router = useRouter()
  const { user, signOut } = useAuthStore()
  const { t, language, setLanguage } = useLanguage()
  const supabase = createClient()
  const [userData, setUserData] = useState<{
    phone: string
    kyc_status: string
    wallet_balance: number
  } | null>(null)
  const [voiceAssistant, setVoiceAssistant] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user) {
      fetchUserData()
      // Load voice assistant setting
      const voiceSetting = localStorage.getItem('neev-voice-assistant')
      if (voiceSetting === 'true') {
        setVoiceAssistant(true)
      }
    }
  }, [user])

  const fetchUserData = async () => {
    if (!user) return

    try {
      const { data, error } = await supabase
        .from('users')
        .select('phone, kyc_status, wallet_balance')
        .eq('id', user.id)
        .single()

      if (error) throw error
      if (data) {
        setUserData(data)
      }
    } catch (error) {
      console.error('Error fetching user data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDownloadStatement = () => {
    // Generate dummy PDF (in production, use a PDF library)
    const statementData = {
      user: user?.user_metadata?.name || 'User',
      phone: userData?.phone || '',
      balance: userData?.wallet_balance || 0,
      date: new Date().toLocaleDateString(),
    }
    
    // Create a simple text file as placeholder
    const blob = new Blob([JSON.stringify(statementData, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `neev-statement-${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleLogout = async () => {
    await signOut()
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('neev-unlocked')
    }
    router.push('/login')
  }

  const handleVoiceToggle = (enabled: boolean) => {
    setVoiceAssistant(enabled)
    localStorage.setItem('neev-voice-assistant', enabled.toString())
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
      <header className="sticky top-0 z-40 glass-nav px-4 py-4 mb-4">
        <div className="max-w-md mx-auto">
          <h1 className="text-xl font-heading font-bold text-slate-900">
            {t('profile')}
          </h1>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 space-y-4">
        {/* Profile Header */}
        <ClayCard className="p-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-20 h-20 rounded-full bg-emerald-600 flex items-center justify-center text-white text-3xl font-heading">
              {user?.user_metadata?.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <div>
              <h2 className="text-xl font-heading font-bold text-slate-900">
                {user?.user_metadata?.name || 'User'}
              </h2>
              <p className="text-sm text-slate-600 font-ui">
                {userData?.phone || user?.phone || 'No phone'}
              </p>
            </div>
          </div>
        </ClayCard>

        {/* Personal Details */}
        <ClayCard className="p-6">
          <h3 className="text-lg font-heading font-bold text-slate-900 mb-4">
            {t('personalDetails')}
          </h3>
          <div className="space-y-4">
            <div>
              <p className="text-xs text-slate-500 font-ui mb-1">{t('name')}</p>
              <p className="text-base font-ui text-slate-900">
                {user?.user_metadata?.name || 'Not set'}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 font-ui mb-1">{t('phone')}</p>
              <p className="text-base font-ui text-slate-900">
                {userData?.phone || user?.phone || 'Not set'}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 font-ui mb-1">{t('kycStatus')}</p>
              <div className="flex items-center gap-2">
                <span className={cn(
                  'px-3 py-1 rounded-clay text-xs font-ui font-semibold',
                  userData?.kyc_status === 'verified'
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-amber-100 text-amber-700'
                )}>
                  {userData?.kyc_status === 'verified' ? t('verified') : t('pending')}
                </span>
                {userData?.kyc_status !== 'verified' && (
                  <ClayButton
                    onClick={() => router.push('/kyc')}
                    size="sm"
                    className="text-xs"
                  >
                    {t('verifyIdentity')}
                  </ClayButton>
                )}
              </div>
            </div>
          </div>
        </ClayCard>

        {/* Actions */}
        <ClayCard className="p-6">
          <h3 className="text-lg font-heading font-bold text-slate-900 mb-4">
            {t('actions')}
          </h3>
          <div className="space-y-3">
            <button
              onClick={handleDownloadStatement}
              className="w-full p-4 rounded-clay shadow-clay bg-cream-400 text-slate-900 font-ui font-semibold text-left flex items-center justify-between hover:bg-cream-300 transition-colors"
            >
              <span>{t('downloadStatement')}</span>
              <span>📥</span>
            </button>
          </div>
        </ClayCard>

        {/* App Settings */}
        <ClayCard className="p-6">
          <h3 className="text-lg font-heading font-bold text-slate-900 mb-4">
            {t('appSettings')}
          </h3>
          <div className="space-y-4">
            {/* Language Toggle */}
            <div className="flex items-center justify-between">
              <div>
                <p className="font-ui font-semibold text-slate-900">{t('language')}</p>
                <p className="text-xs text-slate-500 font-ui">
                  {language === 'hi' ? 'हिंदी' : 'English'}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setLanguage('en')}
                  className={cn(
                    'px-4 py-2 rounded-clay font-ui font-semibold transition-all',
                    language === 'en'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-cream-400 text-slate-600'
                  )}
                >
                  EN
                </button>
                <button
                  onClick={() => setLanguage('hi')}
                  className={cn(
                    'px-4 py-2 rounded-clay font-ui font-semibold transition-all',
                    language === 'hi'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-cream-400 text-slate-600'
                  )}
                >
                  हिं
                </button>
              </div>
            </div>

            {/* Voice Assistant Toggle */}
            <div className="flex items-center justify-between">
              <div>
                <p className="font-ui font-semibold text-slate-900">{t('voiceAssistant')}</p>
                <p className="text-xs text-slate-500 font-ui">
                  {voiceAssistant ? 'Enabled' : 'Disabled'}
                </p>
              </div>
              <button
                onClick={() => handleVoiceToggle(!voiceAssistant)}
                className={cn(
                  'relative w-14 h-8 rounded-full transition-colors',
                  voiceAssistant ? 'bg-emerald-600' : 'bg-slate-300'
                )}
              >
                <motion.div
                  className="absolute top-1 w-6 h-6 bg-white rounded-full shadow-md"
                  animate={{ x: voiceAssistant ? 28 : 2 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                />
              </button>
            </div>
          </div>
        </ClayCard>

        {/* Logout */}
        <ClayButton
          onClick={handleLogout}
          variant="secondary"
          className="w-full"
        >
          {t('logout')}
        </ClayButton>
      </main>

      <BottomNavigation />
    </div>
  )
}

