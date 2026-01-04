'use client'

import { useState, useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import ClayCard from './ClayCard'
import { cn } from '@/lib/utils'

interface AppLockProps {
  children: React.ReactNode
}

const CORRECT_PIN = '1234'

export default function AppLock({ children }: AppLockProps) {
  const pathname = usePathname()
  const [isUnlocked, setIsUnlocked] = useState(false)
  const [pin, setPin] = useState('')
  const [error, setError] = useState(false)
  const [isBlurred, setIsBlurred] = useState(false)

  // Skip lock on public pages
  const publicPaths = ['/login', '/']
  const isPublicPage = publicPaths.includes(pathname)

  // Check if app was previously unlocked
  useEffect(() => {
    if (isPublicPage) {
      setIsUnlocked(true)
      return
    }

    if (typeof window !== 'undefined') {
      const unlocked = sessionStorage.getItem('neev-unlocked')
      if (unlocked === 'true') {
        setIsUnlocked(true)
      }
    }
  }, [isPublicPage])

  // Privacy mode: Blur on tab switch
  useEffect(() => {
    if (typeof window === 'undefined') return

    const handleBlur = () => {
      if (isUnlocked) {
        setIsBlurred(true)
      }
    }

    const handleFocus = () => {
      setIsBlurred(false)
    }

    window.addEventListener('blur', handleBlur)
    window.addEventListener('focus', handleFocus)

    return () => {
      window.removeEventListener('blur', handleBlur)
      window.removeEventListener('focus', handleFocus)
    }
  }, [isUnlocked])

  const handlePinInput = (digit: string) => {
    if (pin.length < 4) {
      const newPin = pin + digit
      setPin(newPin)
      setError(false)

      if (newPin.length === 4) {
        if (newPin === CORRECT_PIN) {
          setIsUnlocked(true)
          if (typeof window !== 'undefined') {
            sessionStorage.setItem('neev-unlocked', 'true')
          }
          setPin('')
        } else {
          setError(true)
          setTimeout(() => {
            setPin('')
            setError(false)
          }, 1000)
        }
      }
    }
  }

  const handleBackspace = () => {
    setPin(pin.slice(0, -1))
    setError(false)
  }

  // Show PIN screen if not unlocked
  if (!isUnlocked) {
    return (
      <div className="min-h-screen bg-cream-500 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-sm"
        >
          <ClayCard className="p-8">
            <div className="text-center mb-8">
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-slate-100 flex items-center justify-center">
                <span className="text-4xl">🔒</span>
              </div>
              <h2 className="text-2xl font-heading font-bold text-slate-900 mb-2">
                App Locked
              </h2>
              <p className="text-slate-600 font-ui text-sm">
                Enter your 4-digit PIN to continue
              </p>
            </div>

            {/* PIN Display */}
            <div className={cn(
              'flex gap-3 justify-center mb-8',
              error && 'shake'
            )}>
              {[0, 1, 2, 3].map((index) => (
                <div
                  key={index}
                  className={cn(
                    'w-14 h-14 rounded-clay shadow-clay flex items-center justify-center transition-all',
                    pin.length > index
                      ? 'bg-emerald-600 scale-105'
                      : 'bg-cream-400 border border-slate-200',
                    error && 'bg-red-500 border-red-600'
                  )}
                >
                  {pin.length > index && (
                    <span className="text-2xl text-white">•</span>
                  )}
                </div>
              ))}
            </div>

            {error && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center text-red-600 font-ui text-sm mb-4"
              >
                Wrong PIN. Please try again.
              </motion.p>
            )}

            {/* Number Pad */}
            <div className="grid grid-cols-3 gap-3">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                <button
                  key={num}
                  onClick={() => handlePinInput(num.toString())}
                  className="clay-button bg-cream-400 text-slate-900 py-4 text-xl font-ui font-semibold active:scale-95"
                >
                  {num}
                </button>
              ))}
              <div /> {/* Empty space */}
              <button
                onClick={() => handlePinInput('0')}
                className="clay-button bg-cream-400 text-slate-900 py-4 text-xl font-ui font-semibold active:scale-95"
              >
                0
              </button>
              <button
                onClick={handleBackspace}
                className="clay-button bg-cream-400 text-slate-900 py-4 active:scale-95"
              >
                ⌫
              </button>
            </div>

            <p className="text-center text-xs text-slate-500 font-ui mt-6">
              Default PIN: 1234
            </p>
          </ClayCard>
        </motion.div>
      </div>
    )
  }

  // Show blurred content if tab is not focused
  if (isBlurred) {
    return (
      <div className="relative">
        <div className="filter blur-md pointer-events-none">
          {children}
        </div>
        <div className="absolute inset-0 flex items-center justify-center bg-black/20 backdrop-blur-sm">
          <ClayCard className="p-6">
            <div className="text-center">
              <span className="text-4xl mb-4 block">👁️</span>
              <p className="text-slate-900 font-ui font-semibold">
                App is locked for privacy
              </p>
              <p className="text-slate-600 font-ui text-sm mt-2">
                Click anywhere to unlock
              </p>
            </div>
          </ClayCard>
        </div>
      </div>
    )
  }

  return <>{children}</>
}

