# Neev - Micro-Investment Platform for Rural India

Production-grade Fintech MVP with Supabase backend, Razorpay payments, and real-time transaction tracking.

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React, TypeScript
- **Styling**: Tailwind CSS with Claymorphism design system
- **Animations**: Framer Motion
- **Backend**: Supabase (PostgreSQL + Auth)
- **Payments**: Razorpay
- **Validation**: Zod + React Hook Form
- **State Management**: Zustand
- **Date Handling**: date-fns

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Variables

Create a `.env.local` file in the root directory:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# Razorpay Configuration
NEXT_PUBLIC_RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
```

### 3. Database Setup

1. Create a new Supabase project at [supabase.com](https://supabase.com)
2. Go to SQL Editor and run the schema from `supabase/schema.sql`
3. Enable Row Level Security (RLS) is already configured in the schema

### 4. Razorpay Setup

1. Create a Razorpay account at [razorpay.com](https://razorpay.com)
2. Get your Test API keys from the dashboard
3. Add them to `.env.local`

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Features

### Authentication
- Phone number OTP login via Supabase Auth
- Protected routes with automatic redirect
- Session management with Zustand

### Payment Flow
- Real Razorpay integration
- Input validation (₹10 - ₹50,000)
- Payment verification and transaction logging
- Real-time balance updates

### Dashboard
- Portfolio value with sparkline chart
- Wallet balance display
- Transaction history from database
- Real-time data fetching

### Design System
- High-fidelity Claymorphism UI
- Multi-layer shadows for depth
- Inter typography for professional look
- Mobile-first responsive design

## Project Structure

```
├── app/
│   ├── api/              # API routes (Razorpay, payments)
│   ├── dashboard/        # Main dashboard page
│   ├── login/            # Authentication page
│   └── layout.tsx        # Root layout with ProtectedLayout
├── components/
│   ├── BottomNavigation.tsx
│   ├── PaymentBottomSheet.tsx
│   ├── PortfolioCard.tsx
│   ├── ProtectedLayout.tsx
│   └── RiskSlider.tsx
├── lib/
│   ├── supabase/         # Supabase client setup
│   └── razorpay.ts       # Razorpay SDK wrapper
├── store/
│   └── authStore.ts      # Zustand auth state
└── supabase/
    └── schema.sql        # Database schema
```

## Development Notes

- **Phone OTP**: In development mode, any 6-digit OTP will work for testing
- **Razorpay Test Mode**: Use test card numbers from Razorpay docs
- **PIN**: For testing payment flow, use PIN `1234` (if PIN entry is still in code)

## Production Checklist

- [ ] Set up production Supabase project
- [ ] Configure Razorpay production keys
- [ ] Set up webhook endpoints for payment verification
- [ ] Enable phone OTP provider in Supabase
- [ ] Configure CORS for API routes
- [ ] Set up error monitoring (Sentry, etc.)
- [ ] Add analytics tracking
- [ ] Performance optimization

## License

MIT
