'use client'

declare global {
  interface Window {
    Razorpay: any
  }
}

export function loadRazorpay(): Promise<void> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve()
      return
    }

    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload = () => resolve()
    script.onerror = () => {
      throw new Error('Failed to load Razorpay SDK')
    }
    document.body.appendChild(script)
  })
}

export interface RazorpayOptions {
  key: string
  amount: number
  currency: string
  name: string
  description: string
  order_id: string
  handler: (response: any) => void
  prefill?: {
    contact?: string
    email?: string
  }
  theme?: {
    color: string
  }
}

export async function openRazorpay(options: RazorpayOptions) {
  await loadRazorpay()
  
  const razorpay = new window.Razorpay({
    ...options,
    modal: {
      ondismiss: () => {
        // Handle payment cancellation
      },
    },
  })

  razorpay.open()
}

