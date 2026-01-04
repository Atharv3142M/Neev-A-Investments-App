import React from 'react'
import { motion } from 'framer-motion'

interface ClayCardProps {
  children: React.ReactNode
  className?: string
  onClick?: () => void
  variant?: 'default' | 'elevated' | 'pressed'
}

export default function ClayCard({ 
  children, 
  className = '', 
  onClick,
  variant = 'default' 
}: ClayCardProps) {
  const shadowClasses = {
    default: 'shadow-clay',
    elevated: 'shadow-clay-lg',
    pressed: 'shadow-clay-pressed',
  }

  const baseClasses = `clay-card ${shadowClasses[variant]} ${className}`
  
  if (onClick) {
    return (
      <motion.div
        className={baseClasses}
        onClick={onClick}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        transition={{ duration: 0.2, ease: [0.34, 1.56, 0.64, 1] }}
      >
        {children}
      </motion.div>
    )
  }

  return (
    <div className={baseClasses}>
      {children}
    </div>
  )
}

