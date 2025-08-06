'use client'

import { useState } from 'react'
import { useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Check, X, Crown, Zap, Shield, ArrowRight, Star } from 'lucide-react'
import { SUBSCRIPTION_PLANS, formatPrice, formatLimit } from '@/lib/stripe'
import { useQuery } from 'convex/react'
import { api } from '@/convex/_generated/api'

export default function PricingPage() {
  const { user, isLoaded } = useUser()
  const router = useRouter()
  const [billingInterval, setBillingInterval] = useState<'monthly' | 'yearly'>('monthly')
  const [loading, setLoading] = useState<string | null>(null)

  // Get current subscription status
  const currentSubscription = useQuery(api.subscriptions.getCurrentSubscription, 
    isLoaded && user ? {} : 'skip'
  )

  const handleUpgrade = async (plan: 'pro' | 'enterprise') => {
    if (!user) {
      router.push('/sign-in?redirect_url=' + encodeURIComponent('/pricing'))
      return
    }

    setLoading(plan)
    
    try {
      const response = await fetch('/api/stripe/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          plan,
          interval: billingInterval,
          customerEmail: user.primaryEmailAddress?.emailAddress,
          userId: user.id,
        }),
      })

      const { url, error } = await response.json()
      
      if (error) {
        throw new Error(error)
      }

      if (url) {
        window.location.href = url
      }
    } catch (error) {
      console.error('Error creating checkout session:', error)
      // You might want to show a toast notification here
    } finally {
      setLoading(null)
    }
  }

  const currentTier = currentSubscription?.tier || 'free'

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-16">
        {/* Header */}
        <div className="text-center mb-16">
          <Badge variant="secondary" className="mb-4">
            <Crown className="w-4 h-4 mr-2" />
            Pricing Plans
          </Badge>
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            Choose Your Perfect Plan
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
            Transform your menu images into beautiful websites. Start free and upgrade as you grow.
          </p>

          {/* Billing Toggle */}
          <Tabs 
            value={billingInterval} 
            onValueChange={(value) => setBillingInterval(value as 'monthly' | 'yearly')}
            className="w-fit mx-auto"
          >
            <TabsList className="grid w-full grid-cols-2 mb-8">
              <TabsTrigger value="monthly">Monthly</TabsTrigger>
              <TabsTrigger value="yearly" className="relative">
                Yearly
                <Badge variant="secondary" className="ml-2 text-xs">
                  2 months free
                </Badge>
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-3 gap-8 max-w-7xl mx-auto mb-16">
          {/* Free Plan */}
          <Card className={`relative ${currentTier === 'free' ? 'ring-2 ring-blue-500' : ''}`}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-2xl">{SUBSCRIPTION_PLANS.free.name}</CardTitle>
                {currentTier === 'free' && (
                  <Badge variant="default">Current Plan</Badge>
                )}
              </div>
              <CardDescription>{SUBSCRIPTION_PLANS.free.description}</CardDescription>
              <div className="text-4xl font-bold">
                {formatPrice(0)}
                <span className="text-lg font-normal text-gray-500">/forever</span>
              </div>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 mb-6">
                <li className="flex items-center">
                  <Check className="w-5 h-5 text-green-500 mr-3" />
                  <span>{formatLimit(SUBSCRIPTION_PLANS.free.features.maxMenus)} menus</span>
                </li>
                <li className="flex items-center">
                  <Check className="w-5 h-5 text-green-500 mr-3" />
                  <span>{formatLimit(SUBSCRIPTION_PLANS.free.features.maxImagesPerMonth)} images/month</span>
                </li>
                <li className="flex items-center">
                  <Check className="w-5 h-5 text-green-500 mr-3" />
                  <span>{formatLimit(SUBSCRIPTION_PLANS.free.features.maxWebsites)} website</span>
                </li>
                <li className="flex items-center">
                  <Check className="w-5 h-5 text-green-500 mr-3" />
                  <span>Basic themes</span>
                </li>
                <li className="flex items-center">
                  <Check className="w-5 h-5 text-green-500 mr-3" />
                  <span>Community support</span>
                </li>
                <li className="flex items-center">
                  <X className="w-5 h-5 text-gray-400 mr-3" />
                  <span className="text-gray-500">Custom domain</span>
                </li>
                <li className="flex items-center">
                  <X className="w-5 h-5 text-gray-400 mr-3" />
                  <span className="text-gray-500">Premium themes</span>
                </li>
                <li className="flex items-center">
                  <X className="w-5 h-5 text-gray-400 mr-3" />
                  <span className="text-gray-500">Analytics</span>
                </li>
              </ul>
              <Button 
                variant="outline" 
                className="w-full" 
                disabled={currentTier === 'free'}
                onClick={() => router.push(user ? '/dashboard' : '/sign-up')}
              >
                {currentTier === 'free' ? 'Current Plan' : 'Get Started Free'}
              </Button>
            </CardContent>
          </Card>

          {/* Pro Plan */}
          <Card className={`relative border-blue-500 ${currentTier === 'pro' ? 'ring-2 ring-blue-500' : ''}`}>
            {/* Popular Badge */}
            <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
              <Badge className="bg-blue-500 text-white px-4 py-1">
                <Star className="w-4 h-4 mr-1" />
                Most Popular
              </Badge>
            </div>

            <CardHeader className="pt-8">
              <div className="flex items-center justify-between">
                <CardTitle className="text-2xl text-blue-600">
                  <Zap className="w-6 h-6 inline mr-2" />
                  {SUBSCRIPTION_PLANS.pro.name}
                </CardTitle>
                {currentTier === 'pro' && (
                  <Badge variant="default">Current Plan</Badge>
                )}
              </div>
              <CardDescription>For growing businesses</CardDescription>
              <div className="text-4xl font-bold">
                {formatPrice(billingInterval === 'monthly' 
                  ? SUBSCRIPTION_PLANS.pro.monthly.price 
                  : SUBSCRIPTION_PLANS.pro.yearly.price / 12
                )}
                <span className="text-lg font-normal text-gray-500">/month</span>
              </div>
              {billingInterval === 'yearly' && (
                <p className="text-sm text-green-600">
                  Save {formatPrice(SUBSCRIPTION_PLANS.pro.monthly.price * 12 - SUBSCRIPTION_PLANS.pro.yearly.price)} annually
                </p>
              )}
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 mb-6">
                <li className="flex items-center">
                  <Check className="w-5 h-5 text-green-500 mr-3" />
                  <span>{formatLimit(SUBSCRIPTION_PLANS.pro.features.maxMenus)} menus</span>
                </li>
                <li className="flex items-center">
                  <Check className="w-5 h-5 text-green-500 mr-3" />
                  <span>{formatLimit(SUBSCRIPTION_PLANS.pro.features.maxImagesPerMonth)} images/month</span>
                </li>
                <li className="flex items-center">
                  <Check className="w-5 h-5 text-green-500 mr-3" />
                  <span>{formatLimit(SUBSCRIPTION_PLANS.pro.features.maxWebsites)} websites</span>
                </li>
                <li className="flex items-center">
                  <Check className="w-5 h-5 text-green-500 mr-3" />
                  <span>Custom domain</span>
                </li>
                <li className="flex items-center">
                  <Check className="w-5 h-5 text-green-500 mr-3" />
                  <span>Premium themes</span>
                </li>
                <li className="flex items-center">
                  <Check className="w-5 h-5 text-green-500 mr-3" />
                  <span>Advanced analytics</span>
                </li>
                <li className="flex items-center">
                  <Check className="w-5 h-5 text-green-500 mr-3" />
                  <span>API access</span>
                </li>
                <li className="flex items-center">
                  <Check className="w-5 h-5 text-green-500 mr-3" />
                  <span>Email support</span>
                </li>
              </ul>
              <Button 
                className="w-full bg-blue-500 hover:bg-blue-600" 
                disabled={loading === 'pro' || currentTier === 'pro'}
                onClick={() => handleUpgrade('pro')}
              >
                {loading === 'pro' ? (
                  'Processing...'
                ) : currentTier === 'pro' ? (
                  'Current Plan'
                ) : currentTier === 'enterprise' ? (
                  'Downgrade to Pro'
                ) : (
                  <>
                    Upgrade to Pro
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Enterprise Plan */}
          <Card className={`relative ${currentTier === 'enterprise' ? 'ring-2 ring-purple-500' : ''}`}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-2xl text-purple-600">
                  <Shield className="w-6 h-6 inline mr-2" />
                  {SUBSCRIPTION_PLANS.enterprise.name}
                </CardTitle>
                {currentTier === 'enterprise' && (
                  <Badge variant="default">Current Plan</Badge>
                )}
              </div>
              <CardDescription>For large organizations</CardDescription>
              <div className="text-4xl font-bold">
                {formatPrice(billingInterval === 'monthly' 
                  ? SUBSCRIPTION_PLANS.enterprise.monthly.price 
                  : SUBSCRIPTION_PLANS.enterprise.yearly.price / 12
                )}
                <span className="text-lg font-normal text-gray-500">/month</span>
              </div>
              {billingInterval === 'yearly' && (
                <p className="text-sm text-green-600">
                  Save {formatPrice(SUBSCRIPTION_PLANS.enterprise.monthly.price * 12 - SUBSCRIPTION_PLANS.enterprise.yearly.price)} annually
                </p>
              )}
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 mb-6">
                <li className="flex items-center">
                  <Check className="w-5 h-5 text-green-500 mr-3" />
                  <span>Unlimited menus</span>
                </li>
                <li className="flex items-center">
                  <Check className="w-5 h-5 text-green-500 mr-3" />
                  <span>Unlimited images</span>
                </li>
                <li className="flex items-center">
                  <Check className="w-5 h-5 text-green-500 mr-3" />
                  <span>Unlimited websites</span>
                </li>
                <li className="flex items-center">
                  <Check className="w-5 h-5 text-green-500 mr-3" />
                  <span>Custom domain</span>
                </li>
                <li className="flex items-center">
                  <Check className="w-5 h-5 text-green-500 mr-3" />
                  <span>All premium themes</span>
                </li>
                <li className="flex items-center">
                  <Check className="w-5 h-5 text-green-500 mr-3" />
                  <span>Advanced analytics</span>
                </li>
                <li className="flex items-center">
                  <Check className="w-5 h-5 text-green-500 mr-3" />
                  <span>Full API access</span>
                </li>
                <li className="flex items-center">
                  <Check className="w-5 h-5 text-green-500 mr-3" />
                  <span>Priority support</span>
                </li>
                <li className="flex items-center">
                  <Check className="w-5 h-5 text-green-500 mr-3" />
                  <span>White-label options</span>
                </li>
              </ul>
              <Button 
                variant="outline" 
                className="w-full border-purple-500 text-purple-600 hover:bg-purple-50" 
                disabled={loading === 'enterprise' || currentTier === 'enterprise'}
                onClick={() => handleUpgrade('enterprise')}
              >
                {loading === 'enterprise' ? (
                  'Processing...'
                ) : currentTier === 'enterprise' ? (
                  'Current Plan'
                ) : (
                  <>
                    Upgrade to Enterprise
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* FAQ Section */}
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Frequently Asked Questions</h2>
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-lg font-semibold mb-3">Can I change plans anytime?</h3>
              <p className="text-gray-600">
                Yes! You can upgrade or downgrade your plan at any time. Changes are prorated automatically.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-3">Is there a free trial?</h3>
              <p className="text-gray-600">
                All paid plans include a 14-day free trial. No credit card required to start.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-3">What payment methods do you accept?</h3>
              <p className="text-gray-600">
                We accept all major credit cards, PayPal, and bank transfers for annual plans.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-3">Can I cancel anytime?</h3>
              <p className="text-gray-600">
                Absolutely. Cancel anytime from your billing dashboard. No cancellation fees.
              </p>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center mt-16 p-8 bg-white rounded-2xl shadow-lg">
          <h2 className="text-2xl font-bold mb-4">Ready to transform your menu?</h2>
          <p className="text-gray-600 mb-6">
            Join thousands of restaurants who have already digitized their menus with our platform.
          </p>
          <Button 
            size="lg" 
            className="bg-blue-500 hover:bg-blue-600"
            onClick={() => router.push(user ? '/dashboard' : '/sign-up')}
          >
            Get Started Today
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </div>
    </div>
  )
}