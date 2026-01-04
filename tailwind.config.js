/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      // Premium Fintech Color Palette
      colors: {
        // Primary: Emerald (Growth, Trust)
        primary: {
          50: '#ECFDF5',
          100: '#D1FAE5',
          200: '#A7F3D0',
          300: '#6EE7B7',
          400: '#34D399',
          500: '#10B981', // Primary Emerald
          600: '#059669',
          700: '#047857',
          800: '#065F46',
          900: '#064E3B',
        },
        // Text: Slate (Professional)
        slate: {
          50: '#F8FAFC',
          100: '#F1F5F9',
          200: '#E2E8F0',
          300: '#CBD5E1',
          400: '#94A3B8',
          500: '#64748B',
          600: '#475569',
          700: '#334155',
          800: '#1E293B',
          900: '#0F172A', // Primary Text
        },
        // Background: Soft Off-White
        cream: {
          50: '#FEFEFB',
          100: '#FDFCF8',
          200: '#FAF9F3',
          300: '#F7F5ED',
          400: '#F4F1E7',
          500: '#F1EDE1', // Background
          600: '#E8E0D0',
          700: '#DBCFB8',
          800: '#CEBEA0',
          900: '#C1AD88',
        },
        // Legacy support (keep for existing components)
        terracotta: {
          500: '#10B981', // Map to emerald
          600: '#059669',
        },
        forest: {
          500: '#10B981',
          900: '#0F172A',
        },
      },
      // Claymorphism Typography - Large scaling (1.2x standard)
      fontSize: {
        'xs': ['0.75rem', { lineHeight: '1.2', letterSpacing: '0.05em' }], // 0.9rem base
        'sm': ['0.875rem', { lineHeight: '1.2', letterSpacing: '0.05em' }], // 1.05rem base
        'base': ['1rem', { lineHeight: '1.5', letterSpacing: '0.02em' }], // 1.2rem base
        'lg': ['1.125rem', { lineHeight: '1.5', letterSpacing: '0.02em' }], // 1.35rem base
        'xl': ['1.25rem', { lineHeight: '1.5', letterSpacing: '0.02em' }], // 1.5rem base
        '2xl': ['1.5rem', { lineHeight: '1.4', letterSpacing: '0.01em' }], // 1.8rem base
        '3xl': ['1.875rem', { lineHeight: '1.3', letterSpacing: '0' }], // 2.25rem base
        '4xl': ['2.25rem', { lineHeight: '1.2', letterSpacing: '-0.02em' }], // 2.7rem base
        '5xl': ['3rem', { lineHeight: '1.1', letterSpacing: '-0.02em' }], // 3.6rem base
        '6xl': ['3.75rem', { lineHeight: '1', letterSpacing: '-0.03em' }], // 4.5rem base
      },
      fontFamily: {
        // Inter Variable for everything (premium, consistent)
        heading: ['Inter Variable', 'Inter', 'sans-serif'],
        body: ['Inter Variable', 'Inter', 'sans-serif'],
        ui: ['Inter Variable', 'Inter', 'sans-serif'],
      },
      // High-Fidelity Claymorphism Shadows - Multi-layer realistic depth
      boxShadow: {
        // Premium ceramic/paper feel with complex shadows
        'clay-sm': 'inset -1px -1px 2px rgba(255, 255, 255, 0.8), inset 1px 1px 2px rgba(0, 0, 0, 0.08), 0 1px 2px rgba(0, 0, 0, 0.05), 0 2px 4px rgba(0, 0, 0, 0.08)',
        'clay': 'inset -2px -2px 4px rgba(255, 255, 255, 0.85), inset 2px 2px 4px rgba(0, 0, 0, 0.1), 0 2px 4px rgba(0, 0, 0, 0.08), 0 4px 8px rgba(0, 0, 0, 0.12), 0 8px 16px rgba(0, 0, 0, 0.06)',
        'clay-md': 'inset -3px -3px 6px rgba(255, 255, 255, 0.9), inset 3px 3px 6px rgba(0, 0, 0, 0.12), 0 4px 8px rgba(0, 0, 0, 0.1), 0 8px 16px rgba(0, 0, 0, 0.15), 0 16px 32px rgba(0, 0, 0, 0.08)',
        'clay-lg': 'inset -4px -4px 8px rgba(255, 255, 255, 0.9), inset 4px 4px 8px rgba(0, 0, 0, 0.15), 0 8px 16px rgba(0, 0, 0, 0.12), 0 16px 32px rgba(0, 0, 0, 0.18), 0 32px 64px rgba(0, 0, 0, 0.1)',
        // Pressed state (inverted)
        'clay-pressed': 'inset 2px 2px 4px rgba(0, 0, 0, 0.25), inset -2px -2px 4px rgba(255, 255, 255, 0.4), 0 1px 2px rgba(0, 0, 0, 0.1)',
        // Glassmorphism for bottom nav
        'glass': '0 8px 32px rgba(0, 0, 0, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.6)',
      },
      backgroundImage: {
        'noise': "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.03'/%3E%3C/svg%3E\")",
        'gradient-clay': 'linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, rgba(0, 0, 0, 0.05) 100%)',
      },
      borderRadius: {
        'clay': '1rem', // 16px - rounded-2xl (tighter, more professional)
        'premium': '1.25rem', // 20px - for cards
      },
      // Animation for soft press effect
      transitionDuration: {
        'clay': '200ms',
      },
      transitionTimingFunction: {
        'clay': 'cubic-bezier(0.34, 1.56, 0.64, 1)',
      },
    },
  },
  plugins: [],
}

