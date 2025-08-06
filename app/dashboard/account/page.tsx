'use client'

import { useState } from 'react'
import { useUser } from '@clerk/nextjs'
import { 
  User, 
  CreditCard, 
  Settings, 
  Crown,
  Calendar,
  TrendingUp,
  Zap,
  HardDrive,
  Globe,
  Upload,
  CheckCircle,
  AlertCircle,
  ExternalLink
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

interface UsageStats {
  menusCreated: number
  maxMenus: number
  imagesProcessed: number
  maxImages: number
  websitesGenerated: number
  maxWebsites: number
  storageUsedMB: number
  maxStorageMB: number
}

interface Subscription {
  tier: 'free' | 'pro' | 'enterprise'
  status: 'active' | 'canceled' | 'past_due' | 'trialing'
  currentPeriodEnd: string
  cancelAtPeriodEnd: boolean
  amount: number
  currency: string
  billingCycle: 'monthly' | 'yearly'
}

export default function AccountPage() {
  const { user } = useUser()
  const [isEditing, setIsEditing] = useState(false)
  const [profileData, setProfileData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.emailAddresses[0]?.emailAddress || ''
  })

  // Mock data - will be replaced with Convex queries
  const subscription: Subscription = {
    tier: 'pro',
    status: 'active',
    currentPeriodEnd: '2024-02-25',
    cancelAtPeriodEnd: false,
    amount: 2900, // in cents
    currency: 'USD',
    billingCycle: 'monthly'
  }

  const usage: UsageStats = {
    menusCreated: 8,
    maxMenus: 50,
    imagesProcessed: 23,
    maxImages: 100,
    websitesGenerated: 5,
    maxWebsites: 10,
    storageUsedMB: 125.5,
    maxStorageMB: 1000
  }

  const planFeatures = {
    free: {
      name: 'Free',
      price: 0,
      features: [
        '3 menus per month',
        '10 images per month',
        '1 website',
        'Basic themes',
        'Community support'
      ]
    },
    pro: {
      name: 'Pro',
      price: 29,
      features: [
        '50 menus per month',
        '100 images per month',
        '10 websites',
        'Premium themes',
        'Custom domains',
        'Analytics dashboard',
        'Priority support'
      ]
    },
    enterprise: {
      name: 'Enterprise',
      price: 99,
      features: [
        'Unlimited menus',
        'Unlimited images',
        'Unlimited websites',
        'Custom themes',
        'White-label solution',
        'API access',
        'Dedicated support'
      ]
    }
  }

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'pro':
        return 'bg-blue-100 text-blue-800'
      case 'enterprise':
        return 'bg-purple-100 text-purple-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getUsagePercentage = (used: number, max: number) => {
    return Math.round((used / max) * 100)
  }

  const getUsageColor = (percentage: number) => {
    if (percentage >= 90) return 'bg-red-500'
    if (percentage >= 75) return 'bg-yellow-500'
    return 'bg-blue-500'
  }

  const handleProfileSave = () => {
    // TODO: Implement profile update with Convex
    console.log('Saving profile:', profileData)
    setIsEditing(false)
  }

  const handleCancelSubscription = () => {
    // TODO: Implement subscription cancellation
    console.log('Canceling subscription')
  }

  const handleReactivateSubscription = () => {
    // TODO: Implement subscription reactivation
    console.log('Reactivating subscription')
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Account</h1>
        <p className="text-gray-600 mt-1">Manage your profile, subscription, and usage</p>
      </div>

      {/* Account Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <User className="h-5 w-5" />
              <span>Profile Information</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-start space-x-4">
              <Avatar className="h-20 w-20">
                <AvatarImage src={user?.imageUrl} alt={user?.fullName || ''} />
                <AvatarFallback className="text-lg">
                  {user?.firstName?.[0]}{user?.lastName?.[0]}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1 space-y-4">
                {isEditing ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        First Name
                      </label>
                      <Input
                        value={profileData.firstName}
                        onChange={(e) => setProfileData({
                          ...profileData,
                          firstName: e.target.value
                        })}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Last Name
                      </label>
                      <Input
                        value={profileData.lastName}
                        onChange={(e) => setProfileData({
                          ...profileData,
                          lastName: e.target.value
                        })}
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Email Address
                      </label>
                      <Input
                        value={profileData.email}
                        onChange={(e) => setProfileData({
                          ...profileData,
                          email: e.target.value
                        })}
                        type="email"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <h3 className="text-xl font-semibold text-gray-900">
                      {user?.fullName || `${profileData.firstName} ${profileData.lastName}`}
                    </h3>
                    <p className="text-gray-600">{profileData.email}</p>
                    <div className="flex items-center space-x-2">
                      <Badge className={getTierColor(subscription.tier)}>
                        <Crown className="h-3 w-3 mr-1" />
                        {subscription.tier.toUpperCase()}
                      </Badge>
                      <Badge variant="outline">
                        Account since {new Date(user?.createdAt || Date.now()).toLocaleDateString()}
                      </Badge>
                    </div>
                  </div>
                )}
                
                <div className="flex space-x-2">
                  {isEditing ? (
                    <>
                      <Button onClick={handleProfileSave}>Save Changes</Button>
                      <Button variant="outline" onClick={() => setIsEditing(false)}>
                        Cancel
                      </Button>
                    </>
                  ) : (
                    <Button onClick={() => setIsEditing(true)}>
                      Edit Profile
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <CreditCard className="h-5 w-5" />
              <span>Current Plan</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="text-center">
                <h3 className="text-2xl font-bold text-gray-900">
                  {planFeatures[subscription.tier].name}
                </h3>
                <p className="text-3xl font-bold text-blue-600 mt-2">
                  ${planFeatures[subscription.tier].price}
                  <span className="text-sm font-normal text-gray-500">/month</span>
                </p>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Status</span>
                  <Badge variant={subscription.status === 'active' ? 'default' : 'destructive'}>
                    {subscription.status}
                  </Badge>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Billing Cycle</span>
                  <span className="capitalize">{subscription.billingCycle}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Next Bill</span>
                  <span>{new Date(subscription.currentPeriodEnd).toLocaleDateString()}</span>
                </div>
              </div>
              
              <Separator />
              
              <div className="space-y-2">
                <Button className="w-full" variant="outline">
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Manage Billing
                </Button>
                {subscription.status === 'active' && !subscription.cancelAtPeriodEnd ? (
                  <Button 
                    className="w-full" 
                    variant="destructive"
                    onClick={handleCancelSubscription}
                  >
                    Cancel Subscription
                  </Button>
                ) : subscription.cancelAtPeriodEnd ? (
                  <Button 
                    className="w-full" 
                    onClick={handleReactivateSubscription}
                  >
                    Reactivate Subscription
                  </Button>
                ) : null}
              </div>
              
              {subscription.cancelAtPeriodEnd && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3">
                  <div className="flex items-center space-x-2">
                    <AlertCircle className="h-4 w-4 text-yellow-600" />
                    <p className="text-sm text-yellow-800">
                      Your subscription will end on {new Date(subscription.currentPeriodEnd).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Usage Statistics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <TrendingUp className="h-5 w-5" />
            <span>Usage This Month</span>
          </CardTitle>
          <CardDescription>
            Track your current usage against your plan limits
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Menus Created</span>
                <span className="text-sm text-gray-500">
                  {usage.menusCreated} / {usage.maxMenus}
                </span>
              </div>
              <Progress 
                value={getUsagePercentage(usage.menusCreated, usage.maxMenus)} 
                className="h-2"
              />
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Images Processed</span>
                <span className="text-sm text-gray-500">
                  {usage.imagesProcessed} / {usage.maxImages}
                </span>
              </div>
              <Progress 
                value={getUsagePercentage(usage.imagesProcessed, usage.maxImages)} 
                className="h-2"
              />
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Websites Generated</span>
                <span className="text-sm text-gray-500">
                  {usage.websitesGenerated} / {usage.maxWebsites}
                </span>
              </div>
              <Progress 
                value={getUsagePercentage(usage.websitesGenerated, usage.maxWebsites)} 
                className="h-2"
              />
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Storage Used</span>
                <span className="text-sm text-gray-500">
                  {usage.storageUsedMB} / {usage.maxStorageMB} MB
                </span>
              </div>
              <Progress 
                value={getUsagePercentage(usage.storageUsedMB, usage.maxStorageMB)} 
                className="h-2"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Plan Comparison */}
      <Card>
        <CardHeader>
          <CardTitle>Available Plans</CardTitle>
          <CardDescription>
            Compare features and upgrade or downgrade your plan
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {Object.entries(planFeatures).map(([tier, plan]) => (
              <div 
                key={tier}
                className={`border rounded-lg p-6 ${
                  subscription.tier === tier 
                    ? 'border-blue-500 bg-blue-50' 
                    : 'border-gray-200'
                }`}
              >
                <div className="text-center">
                  <h3 className="text-xl font-semibold text-gray-900">{plan.name}</h3>
                  <p className="text-3xl font-bold text-gray-900 mt-2">
                    ${plan.price}
                    <span className="text-sm font-normal text-gray-500">/month</span>
                  </p>
                  {subscription.tier === tier && (
                    <Badge className="mt-2">Current Plan</Badge>
                  )}
                </div>
                
                <ul className="mt-6 space-y-2">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-center space-x-2">
                      <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                      <span className="text-sm text-gray-600">{feature}</span>
                    </li>
                  ))}
                </ul>
                
                <div className="mt-6">
                  {subscription.tier === tier ? (
                    <Button className="w-full" disabled>
                      Current Plan
                    </Button>
                  ) : (
                    <Button 
                      className="w-full" 
                      variant={tier === 'enterprise' ? 'default' : 'outline'}
                    >
                      {tier === 'free' ? 'Downgrade' : 'Upgrade'} to {plan.name}
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}