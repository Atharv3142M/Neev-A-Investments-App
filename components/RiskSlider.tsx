'use client'

import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'

interface RiskSliderProps {
  onRiskChange: (riskLevel: 'safe' | 'growth') => void
  defaultValue?: 'safe' | 'growth'
}

export default function RiskSlider({ onRiskChange, defaultValue = 'safe' }: RiskSliderProps) {
  const [isHighRisk, setIsHighRisk] = useState<'safe' | 'growth'>(defaultValue)
  const [isDragging, setIsDragging] = useState(false)

  const handleToggle = () => {
    const newValue = isHighRisk === 'safe' ? 'growth' : 'safe'
    setIsHighRisk(newValue)
    onRiskChange(newValue)
  }

  return (
    <div className="w-full max-w-md mx-auto">
      {/* Container with two distinct halves */}
      <div className="relative h-24 rounded-clay shadow-clay border-2 border-terracotta-200 overflow-hidden cursor-pointer" onClick={handleToggle}>
        {/* Background with layout animation */}
        <motion.div
          className="absolute inset-0"
          layout
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        >
          {/* Safe Zone (Left) - Deep Forest Green */}
          <motion.div
            className={cn(
              'absolute left-0 top-0 bottom-0 w-1/2',
              isHighRisk === 'safe' ? 'bg-forest-400' : 'bg-forest-200'
            )}
            animate={{
              opacity: isHighRisk === 'safe' ? 0.4 : 0.2,
            }}
            transition={{ duration: 0.3 }}
          />
          
          {/* Growth Zone (Right) - Teal/Blue */}
          <motion.div
            className={cn(
              'absolute right-0 top-0 bottom-0 w-1/2',
              isHighRisk === 'growth' ? 'bg-teal-400' : 'bg-teal-200'
            )}
            animate={{
              opacity: isHighRisk === 'growth' ? 0.4 : 0.2,
            }}
            transition={{ duration: 0.3 }}
          />
        </motion.div>

        {/* Labels */}
        <div className="relative h-full flex items-center justify-between px-6 z-10 pointer-events-none">
          {/* Safe Mode Label */}
          <motion.div
            className="flex flex-col items-center"
            animate={{
              color: isHighRisk === 'safe' ? '#1B5E3E' : '#47CB83',
              fontWeight: isHighRisk === 'safe' ? 700 : 500,
            }}
            transition={{ duration: 0.2 }}
          >
            <span className="text-2xl mb-1">🔒</span>
            <span className="text-sm font-heading">Safe Mode</span>
            <span className="text-xs font-ui">Liquid Funds</span>
          </motion.div>

          {/* Growth Mode Label */}
          <motion.div
            className="flex flex-col items-center"
            animate={{
              color: isHighRisk === 'growth' ? '#0D9488' : '#5EEAD4',
              fontWeight: isHighRisk === 'growth' ? 700 : 500,
            }}
            transition={{ duration: 0.2 }}
          >
            <span className="text-2xl mb-1">📈</span>
            <span className="text-sm font-heading">Growth Mode</span>
            <span className="text-xs font-ui">Index Funds</span>
          </motion.div>
        </div>

        {/* Thumb that snaps between positions */}
        <motion.div
          className="absolute top-1/2 -translate-y-1/2 w-16 h-16 rounded-clay bg-terracotta-500 shadow-clay-lg border-2 border-terracotta-600 z-20 pointer-events-none"
          animate={{
            x: isHighRisk === 'safe' ? '0%' : 'calc(100% - 4rem)', // 4rem = 64px (w-16)
          }}
          transition={{
            type: 'spring',
            stiffness: 400,
            damping: 30,
          }}
        >
          <div className="w-full h-full flex items-center justify-center">
            <motion.div
              className="w-8 h-8 bg-white rounded-full flex items-center justify-center"
              animate={{
                rotate: isHighRisk === 'growth' ? 180 : 0,
              }}
              transition={{ duration: 0.3 }}
            >
              <AnimatePresence mode="wait">
                <motion.span
                  key={isHighRisk}
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  exit={{ scale: 0, rotate: 180 }}
                  transition={{ duration: 0.2 }}
                  className="text-lg"
                >
                  {isHighRisk === 'safe' ? '🔒' : '📈'}
                </motion.span>
              </AnimatePresence>
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* Instruction text */}
      <motion.p
        className="mt-4 text-center text-forest-700 text-sm font-ui"
        animate={{ opacity: isDragging ? 0.7 : 1 }}
      >
        {isDragging ? 'Release to confirm' : 'Tap to switch between Safe and Growth modes'}
      </motion.p>
    </div>
  )
}
