import React from 'react';
import { ArrowRight, Star, Clock, MapPin } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Card, CardContent } from '../../components/ui/card';
import { Section } from '../../components/ui/section';
import { MenuItemCard } from '../../components/ui/menu-item-card';
import { TemplateProps } from '../../lib/template-types';
import { ModernLayout } from './layout';

export function ModernHomePage({ data, currentPage }: TemplateProps) {
  const { website, menu, items } = data;
  
  // Get featured items (marked as special or first few items)
  const featuredItems = items.filter(item => item.isSpecial).slice(0, 3) || 
                       items.slice(0, 3);

  const features = [
    {
      icon: <Clock className="w-6 h-6" />,
      title: "Fast Service",
      description: "Quick preparation and timely delivery"
    },
    {
      icon: <Star className="w-6 h-6" />,
      title: "Quality Ingredients",
      description: "Fresh, locally sourced ingredients"
    },
    {
      icon: <MapPin className="w-6 h-6" />,
      title: "Great Location",
      description: "Conveniently located in the heart of the city"
    }
  ];

  return (
    <ModernLayout data={data} currentPage={currentPage}>
      {/* Hero Section */}
      <Section variant="hero" className="bg-gradient-to-br from-primary/10 via-background to-accent/5">
        <div className="text-center max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
            Welcome to{' '}
            <span className="text-primary">{website.businessInfo.name}</span>
          </h1>
          
          {website.businessInfo.description && (
            <p className="text-xl md:text-2xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              {website.businessInfo.description}
            </p>
          )}
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="text-lg px-8">
              View Menu
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
            <Button variant="outline" size="lg" className="text-lg px-8">
              Reserve Table
            </Button>
          </div>

          {/* Quick Info */}
          <div className="mt-12 flex flex-wrap justify-center gap-6 text-sm text-muted-foreground">
            {website.businessInfo.address && (
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                <span>{website.businessInfo.address}</span>
              </div>
            )}
            {website.businessInfo.phone && (
              <div className="flex items-center gap-2">
                <span>📞</span>
                <span>{website.businessInfo.phone}</span>
              </div>
            )}
          </div>
        </div>
      </Section>

      {/* Features Section */}
      <Section variant="feature" className="bg-muted/20">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Why Choose Us?
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Discover what makes our restaurant special
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <Card key={index} className="text-center border-0 shadow-lg">
              <CardContent className="pt-8">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full mb-6">
                  <div className="text-primary">
                    {feature.icon}
                  </div>
                </div>
                <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </Section>

      {/* Featured Items */}
      {featuredItems.length > 0 && (
        <Section variant="content">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Featured Dishes
            </h2>
            <p className="text-xl text-muted-foreground">
              Try our most popular items
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {featuredItems.map((item) => (
              <MenuItemCard 
                key={item._id} 
                item={item}
                layout="card"
                showImage={true}
                showDescription={true}
                showPrice={website.customization.layout.showCart || menu.settings.showPrices}
                showDietaryInfo={true}
              />
            ))}
          </div>

          <div className="text-center">
            <Button size="lg" variant="outline">
              View Full Menu
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </div>
        </Section>
      )}

      {/* Hours & Location */}
      <Section variant="content" className="bg-muted/20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Hours */}
          {website.businessInfo.hours && (
            <Card>
              <CardContent className="p-8">
                <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
                  <Clock className="w-6 h-6 text-primary" />
                  Opening Hours
                </h3>
                <div className="space-y-3">
                  {Object.entries(website.businessInfo.hours).map(([day, hours]) => (
                    hours && (
                      <div key={day} className="flex justify-between items-center py-2 border-b last:border-b-0">
                        <span className="font-medium capitalize">{day}</span>
                        <span className="text-muted-foreground">
                          {hours.open} - {hours.close}
                        </span>
                      </div>
                    )
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Contact Info */}
          <Card>
            <CardContent className="p-8">
              <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
                <MapPin className="w-6 h-6 text-primary" />
                Visit Us
              </h3>
              <div className="space-y-4">
                {website.businessInfo.address && (
                  <div>
                    <h4 className="font-medium mb-1">Address</h4>
                    <p className="text-muted-foreground">{website.businessInfo.address}</p>
                  </div>
                )}
                {website.businessInfo.phone && (
                  <div>
                    <h4 className="font-medium mb-1">Phone</h4>
                    <p className="text-muted-foreground">{website.businessInfo.phone}</p>
                  </div>
                )}
                {website.businessInfo.email && (
                  <div>
                    <h4 className="font-medium mb-1">Email</h4>
                    <p className="text-muted-foreground">{website.businessInfo.email}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </Section>
    </ModernLayout>
  );
}