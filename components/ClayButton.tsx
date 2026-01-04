import React from 'react'
import { motion } from 'framer-motion'

interface ClayButtonProps {
  children: React.ReactNode
  onClick?: () => void
  variant?: 'primary' | 'secondary' | 'success'
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  className?: string
  type?: 'button' | 'submit' | 'reset'
}

export default function ClayButton({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  disabled = false,
  className = '',
  type = 'button',
}: ClayButtonProps) {
  const variantClasses = {
    primary: 'bg-emerald-600 text-white border-emerald-700 hover:bg-emerald-700',
    secondary: 'bg-cream-400 text-slate-900 border-slate-300 hover:bg-cream-300',
    success: 'bg-emerald-600 text-white border-emerald-700 hover:bg-emerald-700',
  }

  const sizeClasses = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg',
  }

  const baseClasses = `clay-button ${variantClasses[variant]} ${sizeClasses[size]} ${className} ${
    disabled ? 'opacity-50 cursor-not-allowed' : ''
  }`

  return (
    <motion.button
      type={type}
      className={baseClasses}
      onClick={onClick}
      disabled={disabled}
      whileHover={!disabled ? { scale: 1.05 } : {}}
      whileTap={!disabled ? { scale: 0.95 } : {}}
      transition={{ duration: 0.2, ease: [0.34, 1.56, 0.64, 1] }}
    >
      {children}
    </motion.button>
  )
}

