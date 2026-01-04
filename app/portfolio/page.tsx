'use client'

import BottomNavigation from '@/components/BottomNavigation'
import ClayCard from '@/components/ClayCard'

export default function PortfolioPage() {
  return (
    <div className="min-h-screen bg-cream-500 pb-20 safe-area-inset-bottom">
      <header className="sticky top-0 z-40 glass-nav px-4 py-4 mb-4">
        <div className="max-w-md mx-auto">
          <h1 className="text-xl font-heading font-bold text-forest-900">Portfolio</h1>
        </div>
      </header>
      
      <main className="max-w-md mx-auto px-4">
        <ClayCard className="p-6">
          <p className="text-forest-700 font-ui">Portfolio details coming soon...</p>
        </ClayCard>
      </main>
      
      <BottomNavigation />
    </div>
  )
}

