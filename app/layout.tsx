import type { Metadata } from 'next'
import './globals.css'
import ProtectedLayout from '@/components/ProtectedLayout'
import ErrorBoundary from '@/components/ErrorBoundary'
import AppLock from '@/components/AppLock'
import { LanguageProvider } from '@/context/LanguageContext'

export const metadata: Metadata = {
  title: 'Neev - Micro-Investment Platform for Rural India',
  description: 'A safe and simple way to grow your savings',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <ErrorBoundary>
          <LanguageProvider>
            <AppLock>
              <ProtectedLayout>{children}</ProtectedLayout>
            </AppLock>
          </LanguageProvider>
        </ErrorBoundary>
      </body>
    </html>
  )
}

