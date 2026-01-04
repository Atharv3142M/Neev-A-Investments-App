'use client'

import { usePathname, useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { useLanguage } from '@/context/LanguageContext'

interface NavItem {
  label: string
  icon: string
  path: string
}

const navItems = (t: (key: string) => string): NavItem[] => [
  { label: t('home'), icon: '🏠', path: '/dashboard' },
  { label: t('portfolio'), icon: '📊', path: '/dashboard/portfolio' },
  { label: t('scan'), icon: '📷', path: '/dashboard/scan' },
  { label: t('profile'), icon: '👤', path: '/dashboard/profile' },
]

export default function BottomNavigation() {
  const pathname = usePathname()
  const router = useRouter()
  const { t } = useLanguage()

  return (
    <nav className="glass-nav fixed bottom-0 left-0 right-0 z-50 px-4 py-2 safe-area-inset-bottom">
      <div className="max-w-md mx-auto flex items-center justify-around">
        {navItems(t).map((item) => {
          const isActive = pathname === item.path
          return (
            <button
              key={item.path}
              onClick={() => router.push(item.path)}
              className={cn(
                'relative flex flex-col items-center justify-center gap-1 px-4 py-2 rounded-clay transition-all',
                isActive
                  ? 'text-emerald-600 scale-110'
                  : 'text-slate-600 hover:text-emerald-500'
              )}
            >
              <span className="text-2xl">{item.icon}</span>
              <span className="text-xs font-ui font-medium">{item.label}</span>
              {isActive && (
                <motion.div
                  className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-8 h-1 bg-emerald-600 rounded-full"
                  layoutId="activeTab"
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                />
              )}
            </button>
          )
        })}
      </div>
    </nav>
  )
}

