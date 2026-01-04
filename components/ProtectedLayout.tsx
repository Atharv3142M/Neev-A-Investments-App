'use client'

import { useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { useAuthStore } from '@/store/authStore'

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const pathname = usePathname()
  const { user, loading, initialized, initialize } = useAuthStore()

  useEffect(() => {
    initialize()
  }, [initialize])

  useEffect(() => {
    if (initialized && !loading) {
      // Allow access to login and onboarding pages without auth
      const publicPaths = ['/login', '/']
      if (publicPaths.includes(pathname)) {
        if (user) {
          router.push('/dashboard')
        }
        return
      }

      // Require auth for all other pages
      if (!user) {
        router.push('/login')
      }
    }
  }, [user, loading, initialized, pathname, router])

  // Show loading state while checking auth
  if (!initialized || loading) {
    return (
      <div className="min-h-screen bg-cream-500 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-terracotta-300 border-t-terracotta-600 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-forest-700 font-ui">Loading...</p>
        </div>
      </div>
    )
  }

  // Allow login page without auth
  if (pathname === '/login' || pathname === '/') {
    return <>{children}</>
  }

  // Require auth for protected pages
  if (!user) {
    return null // Will redirect in useEffect
  }

  return <>{children}</>
}

