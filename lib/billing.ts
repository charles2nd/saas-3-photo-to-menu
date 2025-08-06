import { stripe, SUBSCRIPTION_PLANS, getPriceId, StripeError, handleStripeError } from './stripe'
import Stripe from 'stripe'

export interface CreateCheckoutSessionParams {
  customerId?: string
  customerEmail: string
  priceId: string
  successUrl: string
  cancelUrl: string
  metadata?: Record<string, string>
  allowPromotionCodes?: boolean
  trialPeriodDays?: number
}

export interface CreateCustomerPortalSessionParams {
  customerId: string
  returnUrl: string
}

export interface CreateCustomerParams {
  email: string
  name?: string
  metadata?: Record<string, string>
}

/**
 * Create a Stripe customer
 */
export async function createStripeCustomer(params: CreateCustomerParams): Promise<Stripe.Customer> {
  try {
    const customer = await stripe.customers.create({
      email: params.email,
      name: params.name,
      metadata: params.metadata || {},
    })
    
    return customer
  } catch (error) {
    throw handleStripeError(error)
  }
}

/**
 * Create a checkout session for subscription
 */
export async function createCheckoutSession(params: CreateCheckoutSessionParams): Promise<Stripe.Checkout.Session> {
  try {
    const session = await stripe.checkout.sessions.create({
      customer: params.customerId,
      customer_email: params.customerId ? undefined : params.customerEmail,
      line_items: [
        {
          price: params.priceId,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: params.successUrl,
      cancel_url: params.cancelUrl,
      allow_promotion_codes: params.allowPromotionCodes ?? true,
      subscription_data: {
        trial_period_days: params.trialPeriodDays,
        metadata: params.metadata || {},
      },
      metadata: params.metadata || {},
      automatic_tax: { enabled: true },
      tax_id_collection: { enabled: true },
      customer_creation: params.customerId ? undefined : 'always',
    })

    return session
  } catch (error) {
    throw handleStripeError(error)
  }
}

/**
 * Create a customer portal session for managing billing
 */
export async function createCustomerPortalSession(params: CreateCustomerPortalSessionParams): Promise<Stripe.BillingPortal.Session> {
  try {
    const session = await stripe.billingPortal.sessions.create({
      customer: params.customerId,
      return_url: params.returnUrl,
    })

    return session
  } catch (error) {
    throw handleStripeError(error)
  }
}

/**
 * Get subscription by ID
 */
export async function getSubscription(subscriptionId: string): Promise<Stripe.Subscription> {
  try {
    const subscription = await stripe.subscriptions.retrieve(subscriptionId, {
      expand: ['default_payment_method', 'customer'],
    })
    
    return subscription
  } catch (error) {
    throw handleStripeError(error)
  }
}

/**
 * Cancel subscription
 */
export async function cancelSubscription(subscriptionId: string, cancelAtPeriodEnd = true): Promise<Stripe.Subscription> {
  try {
    const subscription = await stripe.subscriptions.update(subscriptionId, {
      cancel_at_period_end: cancelAtPeriodEnd,
    })
    
    return subscription
  } catch (error) {
    throw handleStripeError(error)
  }
}

/**
 * Reactivate a cancelled subscription
 */
export async function reactivateSubscription(subscriptionId: string): Promise<Stripe.Subscription> {
  try {
    const subscription = await stripe.subscriptions.update(subscriptionId, {
      cancel_at_period_end: false,
    })
    
    return subscription
  } catch (error) {
    throw handleStripeError(error)
  }
}

/**
 * Update subscription to new price
 */
export async function updateSubscriptionPrice(
  subscriptionId: string, 
  newPriceId: string,
  prorationBehavior: 'create_prorations' | 'none' = 'create_prorations'
): Promise<Stripe.Subscription> {
  try {
    const subscription = await stripe.subscriptions.retrieve(subscriptionId)
    
    const updatedSubscription = await stripe.subscriptions.update(subscriptionId, {
      items: [
        {
          id: subscription.items.data[0].id,
          price: newPriceId,
        },
      ],
      proration_behavior: prorationBehavior,
    })
    
    return updatedSubscription
  } catch (error) {
    throw handleStripeError(error)
  }
}

/**
 * Get customer's invoices
 */
export async function getCustomerInvoices(customerId: string, limit = 10): Promise<Stripe.Invoice[]> {
  try {
    const invoices = await stripe.invoices.list({
      customer: customerId,
      limit,
      expand: ['data.subscription'],
    })
    
    return invoices.data
  } catch (error) {
    throw handleStripeError(error)
  }
}

/**
 * Get customer by ID
 */
export async function getCustomer(customerId: string): Promise<Stripe.Customer> {
  try {
    const customer = await stripe.customers.retrieve(customerId) as Stripe.Customer
    return customer
  } catch (error) {
    throw handleStripeError(error)
  }
}

/**
 * Preview upcoming invoice for subscription changes
 */
export async function previewInvoice(customerId: string, subscriptionId: string, newPriceId?: string): Promise<Stripe.Invoice> {
  try {
    const params: Stripe.InvoiceCreatePreviewParams = {
      customer: customerId,
      subscription: subscriptionId,
    }

    if (newPriceId) {
      const subscription = await stripe.subscriptions.retrieve(subscriptionId)
      params.subscription_items = [
        {
          id: subscription.items.data[0].id,
          price: newPriceId,
        },
      ]
    }

    const invoice = await stripe.invoices.createPreview(params)
    return invoice
  } catch (error) {
    throw handleStripeError(error)
  }
}

/**
 * Apply coupon to subscription
 */
export async function applyCoupon(subscriptionId: string, couponId: string): Promise<Stripe.Subscription> {
  try {
    const subscription = await stripe.subscriptions.update(subscriptionId, {
      coupon: couponId,
    })
    
    return subscription
  } catch (error) {
    throw handleStripeError(error)
  }
}

/**
 * Create a setup intent for updating payment method
 */
export async function createSetupIntent(customerId: string): Promise<Stripe.SetupIntent> {
  try {
    const setupIntent = await stripe.setupIntents.create({
      customer: customerId,
      usage: 'off_session',
      payment_method_types: ['card'],
    })
    
    return setupIntent
  } catch (error) {
    throw handleStripeError(error)
  }
}

/**
 * Get usage records for metered billing (if needed in future)
 */
export async function getUsageRecords(subscriptionItemId: string): Promise<Stripe.UsageRecord[]> {
  try {
    const usageRecords = await stripe.subscriptionItems.listUsageRecordSummaries(subscriptionItemId)
    return usageRecords.data
  } catch (error) {
    throw handleStripeError(error)
  }
}

/**
 * Utility function to determine subscription tier from price ID
 */
export function getSubscriptionTierFromPriceId(priceId: string): 'free' | 'pro' | 'enterprise' {
  const proPriceIds = [
    process.env.STRIPE_PRO_MONTHLY_PRICE_ID,
    process.env.STRIPE_PRO_YEARLY_PRICE_ID,
  ]
  
  const enterprisePriceIds = [
    process.env.STRIPE_ENTERPRISE_MONTHLY_PRICE_ID,
    process.env.STRIPE_ENTERPRISE_YEARLY_PRICE_ID,
  ]
  
  if (proPriceIds.includes(priceId)) {
    return 'pro'
  } else if (enterprisePriceIds.includes(priceId)) {
    return 'enterprise'
  }
  
  return 'free'
}

/**
 * Utility function to get billing interval from price ID
 */
export function getBillingIntervalFromPriceId(priceId: string): 'monthly' | 'yearly' {
  const monthlyPriceIds = [
    process.env.STRIPE_PRO_MONTHLY_PRICE_ID,
    process.env.STRIPE_ENTERPRISE_MONTHLY_PRICE_ID,
  ]
  
  return monthlyPriceIds.includes(priceId) ? 'monthly' : 'yearly'
}

/**
 * Check if subscription is in trial period
 */
export function isTrialSubscription(subscription: Stripe.Subscription): boolean {
  return subscription.status === 'trialing' && 
         subscription.trial_end !== null && 
         subscription.trial_end > Math.floor(Date.now() / 1000)
}

/**
 * Check if subscription is cancelled but still active
 */
export function isCancelledSubscription(subscription: Stripe.Subscription): boolean {
  return subscription.cancel_at_period_end === true
}

/**
 * Calculate days remaining in trial or current period
 */
export function getDaysRemaining(endTimestamp: number): number {
  const now = Math.floor(Date.now() / 1000)
  const secondsRemaining = endTimestamp - now
  return Math.max(0, Math.ceil(secondsRemaining / (24 * 60 * 60)))
}