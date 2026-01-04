'use client'

import React, { Component, ErrorInfo, ReactNode } from 'react'
import { motion } from 'framer-motion'
import ClayCard from './ClayCard'
import ClayButton from './ClayButton'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
  error: Error | null
}

export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo)
  }

  handleReload = () => {
    window.location.reload()
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-cream-500 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-md w-full"
          >
            <ClayCard className="p-8 text-center">
              {/* Dropped coin jar illustration */}
              <motion.div
                initial={{ y: -20, rotate: -10 }}
                animate={{ y: 0, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 200 }}
                className="mb-6"
              >
                <div className="w-32 h-32 mx-auto relative">
                  <svg viewBox="0 0 100 100" className="w-full h-full">
                    {/* Spilled coins */}
                    <circle cx="30" cy="80" r="8" fill="#FFD700" opacity="0.8" />
                    <circle cx="50" cy="85" r="6" fill="#FFD700" opacity="0.8" />
                    <circle cx="70" cy="82" r="7" fill="#FFD700" opacity="0.8" />
                    {/* Broken pot */}
                    <ellipse cx="50" cy="50" rx="25" ry="30" fill="#D4733E" opacity="0.6" />
                    <path d="M 30 40 L 70 40 L 65 50 L 35 50 Z" fill="#B85A2E" opacity="0.6" />
                    {/* Crack lines */}
                    <path d="M 50 30 L 50 70" stroke="#8B4513" strokeWidth="1" />
                    <path d="M 35 45 L 65 55" stroke="#8B4513" strokeWidth="1" />
                  </svg>
                </div>
              </motion.div>

              <h1 className="text-3xl font-heading font-bold text-forest-900 mb-3">
                Oops! Something went wrong
              </h1>
              <p className="text-forest-600 font-ui mb-6">
                We encountered an unexpected error. Don't worry, your data is safe.
              </p>

              {process.env.NODE_ENV === 'development' && this.state.error && (
                <div className="mb-6 p-4 bg-red-50 rounded-clay border border-red-200">
                  <p className="text-xs font-mono text-red-700 break-all">
                    {this.state.error.message}
                  </p>
                </div>
              )}

              <ClayButton
                onClick={this.handleReload}
                variant="primary"
                size="lg"
                className="w-full"
              >
                Refresh App
              </ClayButton>
            </ClayCard>
          </motion.div>
        </div>
      )
    }

    return this.props.children
  }
}

