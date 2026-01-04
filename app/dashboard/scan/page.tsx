'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import BottomNavigation from '@/components/BottomNavigation'
import PaymentBottomSheet from '@/components/PaymentBottomSheet'
import ClayCard from '@/components/ClayCard'
import { useLanguage } from '@/context/LanguageContext'

export default function ScanPage() {
  const router = useRouter()
  const { t } = useLanguage()
  const [isScanning, setIsScanning] = useState(false)
  const [merchantDetected, setMerchantDetected] = useState(false)
  const [isPaymentSheetOpen, setIsPaymentSheetOpen] = useState(false)
  const [merchantName, setMerchantName] = useState('')

  const handleScan = () => {
    setIsScanning(true)
    
    // Simulate QR scan after 3 seconds
    setTimeout(() => {
      setIsScanning(false)
      setMerchantDetected(true)
      setMerchantName('Chai Wala')
      
      // Auto-open payment sheet after showing merchant
      setTimeout(() => {
        setIsPaymentSheetOpen(true)
      }, 1500)
    }, 3000)
  }

  const handlePaymentSuccess = (amount: number) => {
    // Reset state
    setMerchantDetected(false)
    setMerchantName('')
    setIsPaymentSheetOpen(false)
    
    // Show success and redirect
    setTimeout(() => {
      router.push('/dashboard')
    }, 2000)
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
            {t('scan')}
          </h1>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4">
        {!isScanning && !merchantDetected ? (
          <div className="space-y-6">
            <ClayCard className="p-8 text-center">
              <div className="w-32 h-32 mx-auto mb-6 rounded-full bg-slate-100 flex items-center justify-center">
                <span className="text-6xl">📷</span>
              </div>
              <h2 className="text-2xl font-heading font-bold text-slate-900 mb-2">
                {t('scanQRCode')}
              </h2>
              <p className="text-slate-600 font-ui mb-6">
                {t('pointCameraAtQR')}
              </p>
              <button
                onClick={handleScan}
                className="w-full py-4 rounded-clay shadow-clay bg-emerald-600 text-white font-ui font-semibold text-lg"
              >
                {t('scanQRCode')}
              </button>
            </ClayCard>
          </div>
        ) : isScanning ? (
          <div className="relative h-[70vh] rounded-clay overflow-hidden">
            {/* Camera Viewfinder */}
            <div className="absolute inset-0 bg-black">
              {/* Viewfinder frame */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-64 h-64 border-4 border-white rounded-2xl relative">
                  {/* Corner indicators */}
                  <div className="absolute -top-1 -left-1 w-8 h-8 border-t-4 border-l-4 border-emerald-500 rounded-tl-lg" />
                  <div className="absolute -top-1 -right-1 w-8 h-8 border-t-4 border-r-4 border-emerald-500 rounded-tr-lg" />
                  <div className="absolute -bottom-1 -left-1 w-8 h-8 border-b-4 border-l-4 border-emerald-500 rounded-bl-lg" />
                  <div className="absolute -bottom-1 -right-1 w-8 h-8 border-b-4 border-r-4 border-emerald-500 rounded-br-lg" />
                </div>
              </div>

              {/* Scanning overlay */}
              <div className="absolute bottom-0 left-0 right-0 p-8 bg-gradient-to-t from-black/80 to-transparent">
                <div className="text-center">
                  <div className="w-12 h-12 border-4 border-emerald-300 border-t-emerald-600 rounded-full animate-spin mx-auto mb-4" />
                  <p className="text-white font-ui font-semibold text-lg">
                    {t('scanning')}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : merchantDetected ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-4"
          >
            <ClayCard className="p-8 text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: 'spring' }}
                className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6"
              >
                <span className="text-4xl">✓</span>
              </motion.div>
              <h2 className="text-2xl font-heading font-bold text-slate-900 mb-2">
                {t('merchantDetected')}
              </h2>
              <p className="text-xl font-ui text-slate-700 mb-6">
                {t('payingTo')}: <span className="font-semibold">{merchantName}</span>
              </p>
              <p className="text-sm text-slate-500 font-ui">
                {t('pleaseWait')}
              </p>
            </ClayCard>
          </motion.div>
        ) : null}
      </main>

      <BottomNavigation />

      {/* Payment Sheet */}
      <PaymentBottomSheet
        isOpen={isPaymentSheetOpen}
        onClose={() => {
          setIsPaymentSheetOpen(false)
          setMerchantDetected(false)
        }}
        onSuccess={handlePaymentSuccess}
        investmentType="liquid"
      />
    </div>
  )
}

