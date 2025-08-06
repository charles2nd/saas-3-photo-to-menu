import Stripe from 'stripe'
import { loadStripe, Stripe as StripeType } from '@stripe/stripe-js'

// Server-side Stripe instance
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-12-18.acacia',
  typescript: true,
})

// Client-side Stripe instance (memoized)
let stripePromise: Promise<StripeType | null>
export const getStripe = () => {
  if (!stripePromise) {
    stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)
  }
  return stripePromise
}

// Subscription plan configuration
export const SUBSCRIPTION_PLANS = {
  free: {
    name: 'Free',
    description: 'Perfect for getting started',
    price: 0,
    interval: null,
    features: {
      maxMenus: 3,
      maxImagesPerMonth: 10,
      maxWebsites: 1,
      customDomain: false,
      premiumThemes: false,
      analytics: false,
      apiAccess: false,
      prioritySupport: false,
    },
    limits: {
      maxStorageMB: 100,
      maxBandwidthMB: 1000,
    },
  },
  pro: {
    name: 'Pro',
    description: 'For growing businesses',
    monthly: {
      priceId: process.env.STRIPE_PRO_MONTHLY_PRICE_ID!,
      price: 19,
      interval: 'month' as const,
    },
    yearly: {
      priceId: process.env.STRIPE_PRO_YEARLY_PRICE_ID!,
      price: 190, // 2 months free
      interval: 'year' as const,
    },
    features: {
      maxMenus: 50,
      maxImagesPerMonth: 200,
      maxWebsites: 10,
      customDomain: true,
      premiumThemes: true,
      analytics: true,
      apiAccess: true,
      prioritySupport: false,
    },
    limits: {
      maxStorageMB: 5000,
      maxBandwidthMB: 50000,
    },
  },
  enterprise: {
    name: 'Enterprise',
    description: 'For large organizations',
    monthly: {
      priceId: process.env.STRIPE_ENTERPRISE_MONTHLY_PRICE_ID!,
      price: 99,
      interval: 'month' as const,
    },
    yearly: {
      priceId: process.env.STRIPE_ENTERPRISE_YEARLY_PRICE_ID!,
      price: 990, // 2 months free
      interval: 'year' as const,
    },
    features: {
      maxMenus: -1, // unlimited
      maxImagesPerMonth: -1, // unlimited
      maxWebsites: -1, // unlimited
      customDomain: true,
      premiumThemes: true,
      analytics: true,
      apiAccess: true,
      prioritySupport: true,
    },
    limits: {
      maxStorageMB: -1, // unlimited
      maxBandwidthMB: -1, // unlimited
    },
  },
} as const

export type SubscriptionPlan = keyof typeof SUBSCRIPTION_PLANS
export type SubscriptionInterval = 'monthly' | 'yearly'

// Helper functions
export function formatPrice(price: number, currency = 'USD') {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(price)
}

export function getPriceId(plan: SubscriptionPlan, interval: SubscriptionInterval) {
  if (plan === 'free') return null
  
  const planConfig = SUBSCRIPTION_PLANS[plan]
  if ('monthly' in planConfig && 'yearly' in planConfig) {
    return interval === 'monthly' ? planConfig.monthly.priceId : planConfig.yearly.priceId
  }
  return null
}

export function getPrice(plan: SubscriptionPlan, interval: SubscriptionInterval) {
  if (plan === 'free') return 0
  
  const planConfig = SUBSCRIPTION_PLANS[plan]
  if ('monthly' in planConfig && 'yearly' in planConfig) {
    return interval === 'monthly' ? planConfig.monthly.price : planConfig.yearly.price
  }
  return 0
}

export function isUnlimited(value: number) {
  return value === -1
}

export function formatLimit(value: number, unit = '') {
  if (isUnlimited(value)) return 'Unlimited'
  return `${value.toLocaleString()}${unit}`
}

// Webhook event types we handle
export const STRIPE_WEBHOOK_EVENTS = [
  'customer.subscription.created',
  'customer.subscription.updated',
  'customer.subscription.deleted',
  'invoice.payment_succeeded',
  'invoice.payment_failed',
  'customer.subscription.trial_will_end',
  'checkout.session.completed',
  'customer.created',
  'customer.updated',
] as const

export type StripeWebhookEvent = typeof STRIPE_WEBHOOK_EVENTS[number]

// Error types for better error handling
export class StripeError extends Error {
  constructor(
    message: string,
    public code?: string,
    public statusCode?: number,
    public original?: any
  ) {
    super(message)
    this.name = 'StripeError'
  }
}

export function handleStripeError(error: any): StripeError {
  if (error.type) {
    // Stripe error
    return new StripeError(
      error.message || 'Payment processing error',
      error.code,
      error.statusCode,
      error
    )
  }
  
  // Generic error
  return new StripeError(
    error.message || 'An unexpected payment error occurred',
    undefined,
    500,
    error
  )
}