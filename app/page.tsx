'use client'

import Link from 'next/link'
import { Authenticated, Unauthenticated } from 'convex/react'
import { SignInButton, SignUpButton, UserButton } from '@clerk/nextjs'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  Camera, 
  Zap, 
  Globe, 
  TrendingUp, 
  Check, 
  Star, 
  ArrowRight, 
  Upload,
  Palette,
  Clock,
  DollarSign,
  Users,
  Award,
  Menu,
  X
} from 'lucide-react'
import { useState } from 'react'

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50">
      <Header />
      <main>
        <HeroSection />
        <ProblemSolutionSection />
        <FeaturesSection />
        <StatsSection />
        <SocialProofSection />
        <PricingPreviewSection />
        <FAQSection />
      </main>
      <Footer />
    </div>
  )
}

function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-orange-500 to-red-500 rounded-lg flex items-center justify-center">
              <Camera className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl text-gray-900">MenuMagic</span>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link href="#features" className="text-gray-600 hover:text-gray-900 transition-colors">
              Features
            </Link>
            <Link href="#pricing" className="text-gray-600 hover:text-gray-900 transition-colors">
              Pricing
            </Link>
            <Link href="#testimonials" className="text-gray-600 hover:text-gray-900 transition-colors">
              Reviews
            </Link>
            <Link href="#faq" className="text-gray-600 hover:text-gray-900 transition-colors">
              FAQ
            </Link>
          </nav>

          {/* Auth Buttons */}
          <div className="hidden md:flex items-center space-x-3">
            <Authenticated>
              <Link href="/dashboard">
                <Button variant="ghost">Dashboard</Button>
              </Link>
              <UserButton />
            </Authenticated>
            <Unauthenticated>
              <SignInButton mode="modal">
                <Button variant="ghost">Sign In</Button>
              </SignInButton>
              <SignUpButton mode="modal">
                <Button>Get Started</Button>
              </SignUpButton>
            </Unauthenticated>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t">
            <nav className="flex flex-col space-y-4">
              <Link href="#features" className="text-gray-600">Features</Link>
              <Link href="#pricing" className="text-gray-600">Pricing</Link>
              <Link href="#testimonials" className="text-gray-600">Reviews</Link>
              <Link href="#faq" className="text-gray-600">FAQ</Link>
              <div className="pt-4 border-t space-y-3">
                <Authenticated>
                  <Link href="/dashboard">
                    <Button variant="ghost" className="w-full">Dashboard</Button>
                  </Link>
                  <UserButton />
                </Authenticated>
                <Unauthenticated>
                  <SignInButton mode="modal">
                    <Button variant="ghost" className="w-full">Sign In</Button>
                  </SignInButton>
                  <SignUpButton mode="modal">
                    <Button className="w-full">Get Started</Button>
                  </SignUpButton>
                </Unauthenticated>
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  )
}

function HeroSection() {
  return (
    <section className="relative py-20 sm:py-32 overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 bg-gradient-to-r from-orange-50 to-red-50 opacity-50" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full max-w-6xl">
        <div className="absolute top-20 left-10 w-20 h-20 bg-orange-200 rounded-full opacity-20 animate-pulse" />
        <div className="absolute top-40 right-20 w-32 h-32 bg-red-200 rounded-full opacity-20 animate-pulse delay-1000" />
        <div className="absolute bottom-20 left-1/4 w-16 h-16 bg-yellow-200 rounded-full opacity-20 animate-pulse delay-500" />
      </div>

      <div className="relative container mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <Badge className="mb-6 bg-orange-100 text-orange-800 border-orange-200">
          Transform Your Restaurant Business
        </Badge>
        
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-6">
          Transform Menu Photos Into{' '}
          <span className="bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">
            Beautiful Websites
          </span>{' '}
          in Minutes
        </h1>
        
        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          Stop losing customers to outdated menus. Our AI-powered platform converts your menu photos 
          into professional websites that boost online orders and grow your food business.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
          <Unauthenticated>
            <SignUpButton mode="modal">
              <Button size="lg" className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white px-8 py-3">
                Start Free Trial <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </SignUpButton>
          </Unauthenticated>
          
          <Authenticated>
            <Link href="/dashboard">
              <Button size="lg" className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white px-8 py-3">
                Go to Dashboard <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
          </Authenticated>

          <Button variant="outline" size="lg" className="px-8 py-3">
            Watch Demo
          </Button>
        </div>

        <div className="text-sm text-gray-500 mb-8">
          <span className="inline-flex items-center">
            <Check className="w-4 h-4 text-green-500 mr-2" />
            14-day free trial
          </span>
          <span className="mx-4">•</span>
          <span className="inline-flex items-center">
            <Check className="w-4 h-4 text-green-500 mr-2" />
            No credit card required
          </span>
          <span className="mx-4">•</span>
          <span className="inline-flex items-center">
            <Check className="w-4 h-4 text-green-500 mr-2" />
            Setup in 5 minutes
          </span>
        </div>

        {/* Hero Image/Demo */}
        <div className="relative max-w-4xl mx-auto">
          <div className="bg-white rounded-2xl shadow-2xl p-4 sm:p-6 border">
            <div className="aspect-video bg-gradient-to-r from-gray-100 to-gray-200 rounded-lg flex items-center justify-center">
              <div className="text-center">
                <Camera className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">Demo Screenshot/Video Placeholder</p>
                <p className="text-sm text-gray-400">Before & After Menu Transformation</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function ProblemSolutionSection() {
  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Problem Side */}
          <div>
            <Badge className="mb-4 bg-red-100 text-red-800 border-red-200">
              The Problem
            </Badge>
            <h2 className="text-3xl font-bold text-gray-900 mb-6">
              Your Menu is Costing You Customers
            </h2>
            <div className="space-y-6">
              {[
                {
                  icon: Clock,
                  title: "Outdated PDF Menus",
                  description: "Customers can't find your current menu or prices online"
                },
                {
                  icon: TrendingUp,
                  title: "Lost Online Orders",
                  description: "No professional web presence means missed revenue"
                },
                {
                  icon: DollarSign,
                  title: "Expensive Web Development",
                  description: "Custom websites cost thousands and take months to build"
                }
              ].map((problem, index) => (
                <div key={index} className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <problem.icon className="w-6 h-6 text-red-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">{problem.title}</h3>
                    <p className="text-gray-600">{problem.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Solution Side */}
          <div>
            <Badge className="mb-4 bg-green-100 text-green-800 border-green-200">
              The Solution
            </Badge>
            <h2 className="text-3xl font-bold text-gray-900 mb-6">
              AI-Powered Menu Website Generation
            </h2>
            <div className="space-y-6">
              {[
                {
                  icon: Upload,
                  title: "Upload Your Menu Photo",
                  description: "Simply take a photo or upload your existing menu image"
                },
                {
                  icon: Zap,
                  title: "AI Processes Everything",
                  description: "Our AI extracts items, prices, and creates your website automatically"
                },
                {
                  icon: Globe,
                  title: "Professional Website Ready",
                  description: "Get a beautiful, mobile-friendly website in under 5 minutes"
                }
              ].map((solution, index) => (
                <div key={index} className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <solution.icon className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">{solution.title}</h3>
                    <p className="text-gray-600">{solution.description}</p>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="mt-8">
              <Unauthenticated>
                <SignUpButton mode="modal">
                  <Button size="lg" className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600">
                    Try It Free Now <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                </SignUpButton>
              </Unauthenticated>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function FeaturesSection() {
  const features = [
    {
      icon: Camera,
      title: "Smart Menu Recognition",
      description: "Advanced AI extracts menu items, prices, and descriptions from any photo with 99% accuracy"
    },
    {
      icon: Palette,
      title: "Beautiful Templates",
      description: "Choose from dozens of professional restaurant website templates that convert visitors to customers"
    },
    {
      icon: Globe,
      title: "Mobile-Optimized",
      description: "Your website looks perfect on all devices - phones, tablets, and desktops"
    },
    {
      icon: Zap,
      title: "Lightning Fast",
      description: "Get your professional website live in under 5 minutes, not weeks or months"
    },
    {
      icon: TrendingUp,
      title: "SEO Optimized",
      description: "Built-in SEO features help customers find your restaurant online and increase visibility"
    },
    {
      icon: Award,
      title: "Custom Domain",
      description: "Use your own domain name for a professional brand presence that customers trust"
    }
  ]

  return (
    <section id="features" className="py-20 bg-gray-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <Badge className="mb-4 bg-blue-100 text-blue-800 border-blue-200">
            Platform Features
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6">
            Everything You Need to Succeed Online
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Our platform combines cutting-edge AI with proven marketing strategies 
            to help your food business thrive in the digital world.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <Card key={index} className="hover:shadow-lg transition-shadow border-0 shadow-md">
              <CardHeader>
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <CardTitle className="text-xl">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-gray-600 text-base">
                  {feature.description}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}

function StatsSection() {
  const stats = [
    { number: "10,000+", label: "Restaurants Served", icon: Users },
    { number: "50,000+", label: "Menus Processed", icon: Camera },
    { number: "99.8%", label: "Accuracy Rate", icon: Award },
    { number: "5min", label: "Average Setup Time", icon: Clock }
  ]

  return (
    <section className="py-20 bg-gradient-to-r from-blue-600 to-purple-600">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">
            Trusted by Thousands of Food Businesses
          </h2>
          <p className="text-xl text-blue-100 max-w-2xl mx-auto">
            Join the growing community of restaurants that have transformed their online presence
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat, index) => (
            <div key={index} className="text-center">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <stat.icon className="w-8 h-8 text-white" />
              </div>
              <div className="text-4xl font-bold text-white mb-2">{stat.number}</div>
              <div className="text-blue-100">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function SocialProofSection() {
  const testimonials = [
    {
      name: "Maria Rodriguez",
      business: "Casa Maria Restaurant",
      image: "/testimonial-1.jpg",
      rating: 5,
      text: "MenuMagic transformed our business overnight! We went from having no online presence to receiving 40% more orders through our beautiful new website."
    },
    {
      name: "David Chen", 
      business: "Dragon Kitchen",
      image: "/testimonial-2.jpg",
      rating: 5,
      text: "I couldn't believe how easy it was. Just uploaded a photo of our menu and had a professional website in minutes. Our customers love being able to browse online."
    },
    {
      name: "Sarah Johnson",
      business: "The Corner Cafe",
      image: "/testimonial-3.jpg", 
      rating: 5,
      text: "The AI accuracy is incredible - it perfectly captured all our menu items and prices. We've saved thousands on web development and gained so many new customers."
    }
  ]

  return (
    <section id="testimonials" className="py-20 bg-white">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <Badge className="mb-4 bg-green-100 text-green-800 border-green-200">
            Customer Success Stories
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6">
            What Restaurant Owners Say About Us
          </h2>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <Card key={index} className="border-0 shadow-lg">
              <CardHeader>
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                    <Users className="w-6 h-6 text-gray-400" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">{testimonial.name}</CardTitle>
                    <CardDescription>{testimonial.business}</CardDescription>
                  </div>
                </div>
                <div className="flex items-center mt-2">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 text-yellow-400 fill-current" />
                  ))}
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 italic">"{testimonial.text}"</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="text-center mt-12">
          <Unauthenticated>
            <SignUpButton mode="modal">
              <Button size="lg" className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600">
                Join Thousands of Happy Customers <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </SignUpButton>
          </Unauthenticated>
        </div>
      </div>
    </section>
  )
}

function PricingPreviewSection() {
  const plans = [
    {
      name: "Starter",
      price: "$29",
      period: "/month",
      description: "Perfect for single location restaurants",
      features: [
        "1 Menu Website",
        "AI Menu Processing",
        "Mobile-Responsive Design", 
        "Basic Analytics",
        "Email Support"
      ],
      popular: false
    },
    {
      name: "Professional",
      price: "$79", 
      period: "/month",
      description: "Best for growing food businesses",
      features: [
        "3 Menu Websites",
        "AI Menu Processing",
        "Custom Domain",
        "Advanced Analytics",
        "Online Ordering Integration",
        "Priority Support"
      ],
      popular: true
    },
    {
      name: "Enterprise",
      price: "$199",
      period: "/month", 
      description: "For restaurant chains and franchises",
      features: [
        "Unlimited Websites",
        "White-Label Solution",
        "Advanced Customization",
        "Dedicated Account Manager",
        "Custom Integrations",
        "24/7 Phone Support"
      ],
      popular: false
    }
  ]

  return (
    <section id="pricing" className="py-20 bg-gray-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <Badge className="mb-4 bg-purple-100 text-purple-800 border-purple-200">
            Simple Pricing
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6">
            Choose Your Perfect Plan
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Start with our 14-day free trial. No credit card required. Cancel anytime.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {plans.map((plan, index) => (
            <Card key={index} className={`relative border-0 shadow-lg ${plan.popular ? 'ring-2 ring-purple-500 scale-105' : ''}`}>
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <Badge className="bg-purple-500 text-white">Most Popular</Badge>
                </div>
              )}
              
              <CardHeader className="text-center">
                <CardTitle className="text-2xl">{plan.name}</CardTitle>
                <div className="mt-4">
                  <span className="text-4xl font-bold text-gray-900">{plan.price}</span>
                  <span className="text-gray-500">{plan.period}</span>
                </div>
                <CardDescription className="mt-4">{plan.description}</CardDescription>
              </CardHeader>

              <CardContent>
                <ul className="space-y-4">
                  {plan.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-center space-x-3">
                      <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                      <span className="text-gray-600">{feature}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-8">
                  <Unauthenticated>
                    <SignUpButton mode="modal">
                      <Button 
                        className={`w-full ${plan.popular ? 'bg-purple-500 hover:bg-purple-600' : ''}`}
                        variant={plan.popular ? 'default' : 'outline'}
                      >
                        Start Free Trial
                      </Button>
                    </SignUpButton>
                  </Unauthenticated>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="text-center mt-12">
          <p className="text-gray-600 mb-4">Need a custom solution?</p>
          <Button variant="outline" size="lg">
            Contact Sales Team
          </Button>
        </div>
      </div>
    </section>
  )
}

function FAQSection() {
  const faqs = [
    {
      question: "How accurate is the AI menu recognition?",
      answer: "Our AI achieves 99.8% accuracy in recognizing menu items, prices, and descriptions. For the rare cases where adjustments are needed, you can easily edit any information through our intuitive dashboard."
    },
    {
      question: "How long does it take to create a website?",
      answer: "Most websites are generated in under 5 minutes. Simply upload your menu photo, choose a template, and your professional website will be ready to launch immediately."
    },
    {
      question: "Can I use my own domain name?",
      answer: "Yes! All paid plans include custom domain support. You can use your existing domain or we can help you register a new one that matches your brand."
    },
    {
      question: "Is there a free trial?",
      answer: "Yes, we offer a 14-day free trial with no credit card required. You'll have full access to all features and can cancel anytime during the trial period."
    },
    {
      question: "What types of menus work best?",
      answer: "Our AI works with all types of menu formats - printed menus, handwritten boards, digital displays, or even photos taken with your phone. The clearer the image, the better the results."
    },
    {
      question: "Can I customize the website design?",
      answer: "Absolutely! Choose from dozens of professional templates and customize colors, fonts, layouts, and add your own branding. Advanced customization options are available on higher-tier plans."
    }
  ]

  return (
    <section id="faq" className="py-20 bg-white">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <Badge className="mb-4 bg-gray-100 text-gray-800 border-gray-200">
            Frequently Asked Questions
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6">
            Got Questions? We Have Answers
          </h2>
        </div>

        <div className="max-w-4xl mx-auto">
          <div className="grid gap-6">
            {faqs.map((faq, index) => (
              <Card key={index} className="border-0 shadow-sm">
                <CardHeader>
                  <CardTitle className="text-xl text-left">{faq.question}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">{faq.answer}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        <div className="text-center mt-12">
          <p className="text-gray-600 mb-6">Still have questions?</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button variant="outline" size="lg">
              Contact Support
            </Button>
            <Button variant="outline" size="lg">
              Schedule Demo
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 py-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-8 h-8 bg-gradient-to-r from-orange-500 to-red-500 rounded-lg flex items-center justify-center">
                <Camera className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-xl text-white">MenuMagic</span>
            </div>
            <p className="text-gray-400 mb-6">
              Transform your menu photos into beautiful websites that drive more orders and grow your food business.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-gray-400 hover:text-white transition-colors">
                <span className="sr-only">Twitter</span>
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" />
                </svg>
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">
                <span className="sr-only">Facebook</span>
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                  <path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd" />
                </svg>
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">
                <span className="sr-only">LinkedIn</span>
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                  <path fillRule="evenodd" d="M19 0H5a5 5 0 00-5 5v14a5 5 0 005 5h14a5 5 0 005-5V5a5 5 0 00-5-5zM8 19H5V8h3v11zM6.5 6.732c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zM20 19h-3v-5.604c0-3.368-4-3.113-4 0V19h-3V8h3v1.765c1.396-2.586 7-2.777 7 2.476V19z" clipRule="evenodd" />
                </svg>
              </a>
            </div>
          </div>

          {/* Product */}
          <div>
            <h3 className="font-semibold text-white mb-4">Product</h3>
            <ul className="space-y-3">
              <li><Link href="#features" className="hover:text-white transition-colors">Features</Link></li>
              <li><Link href="#pricing" className="hover:text-white transition-colors">Pricing</Link></li>
              <li><Link href="/templates" className="hover:text-white transition-colors">Templates</Link></li>
              <li><Link href="/integrations" className="hover:text-white transition-colors">Integrations</Link></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="font-semibold text-white mb-4">Support</h3>
            <ul className="space-y-3">
              <li><Link href="/help" className="hover:text-white transition-colors">Help Center</Link></li>
              <li><Link href="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
              <li><Link href="/blog" className="hover:text-white transition-colors">Blog</Link></li>
              <li><Link href="/status" className="hover:text-white transition-colors">Status</Link></li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="font-semibold text-white mb-4">Company</h3>
            <ul className="space-y-3">
              <li><Link href="/about" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link href="/careers" className="hover:text-white transition-colors">Careers</Link></li>
              <li><Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-12 pt-8">
          <div className="flex flex-col sm:flex-row justify-between items-center">
            <p className="text-gray-400">
              © 2024 MenuMagic. All rights reserved.
            </p>
            <div className="flex items-center space-x-6 mt-4 sm:mt-0">
              <span className="text-gray-400">🇺🇸 English (US)</span>
              <a href="mailto:support@menumagic.com" className="text-gray-400 hover:text-white transition-colors">
                support@menumagic.com
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}