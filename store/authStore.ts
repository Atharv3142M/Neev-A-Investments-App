import { create } from 'zustand'
import { User } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/client'

interface AuthState {
  user: User | null
  loading: boolean
  initialized: boolean
  setUser: (user: User | null) => void
  setLoading: (loading: boolean) => void
  initialize: () => Promise<void>
  signOut: () => Promise<void>
}

// Extended User type for mock users
export type ExtendedUser = User | {
  id: string
  phone?: string
  user_metadata?: {
    name?: string
  }
}

export const useAuthStore = create<AuthState>((set) => {
  const supabase = createClient()

  return {
    user: null,
    loading: true,
    initialized: false,
    setUser: (user) => set({ user }),
    setLoading: (loading) => set({ loading }),
    initialize: async () => {
      try {
        // Check for dev user in localStorage first
        if (typeof window !== 'undefined') {
          const devUser = localStorage.getItem('neev-dev-user')
          if (devUser) {
            try {
              const parsed = JSON.parse(devUser)
              set({ user: parsed, loading: false, initialized: true })
              return
            } catch (e) {
              // Invalid dev user, continue to Supabase check
            }
          }
        }

        const { data: { user } } = await supabase.auth.getUser()
        set({ user, loading: false, initialized: true })
      } catch (error) {
        console.error('Auth initialization error:', error)
        set({ user: null, loading: false, initialized: true })
      }
    },
    signOut: async () => {
      await supabase.auth.signOut()
      // Clear dev user from localStorage
      if (typeof window !== 'undefined') {
        localStorage.removeItem('neev-dev-user')
      }
      set({ user: null })
    },
  }
})

