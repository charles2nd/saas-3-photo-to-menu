import React from 'react';
import { ArrowRight, Star, Sparkles, Award } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Card, CardContent } from '../../components/ui/card';
import { Section } from '../../components/ui/section';
import { MenuItemCard } from '../../components/ui/menu-item-card';
import { TemplateProps } from '../../lib/template-types';
import { ElegantLayout } from './layout';

export function ElegantHomePage({ data, currentPage }: TemplateProps) {
  const { website, menu, items } = data;
  
  // Get featured items
  const featuredItems = items.filter(item => item.isSpecial).slice(0, 3) || 
                       items.slice(0, 3);

  return (
    <ElegantLayout data={data} currentPage={currentPage}>
      {/* Hero Section */}
      <Section variant="hero" className="bg-gradient-to-b from-secondary to-background relative overflow-hidden min-h-screen flex items-center">
        {/* Decorative elements */}
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23c9a96e" fill-opacity="0.05"%3E%3Cpath d="M30 30c0-11.046-8.954-20-20-20s-20 8.954-20 20 8.954 20 20 20 20-8.954 20-20zm0 0c0 11.046 8.954 20 20 20s20-8.954 20-20-8.954-20-20-20-20 8.954-20 20z"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-30"></div>
        
        <div className="relative text-center max-w-4xl mx-auto">
          {/* Decorative top element */}
          <div className="mb-8">
            <div className="flex justify-center items-center space-x-4 mb-6">
              <div className="w-16 h-px bg-accent"></div>
              <Sparkles className="w-6 h-6 text-accent" />
              <div className="w-16 h-px bg-accent"></div>
            </div>
          </div>

          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-primary mb-6 tracking-tight">
            {website.businessInfo.name}
          </h1>
          
          {website.businessInfo.description && (
            <p className="text-xl md:text-2xl text-muted-foreground mb-8 max-w-2xl mx-auto font-light italic">
              {website.businessInfo.description}
            </p>
          )}
          
          <div className="flex flex-col sm:flex-row gap-6 justify-center mb-12">
            <Button size="lg" className="text-lg px-10 py-4 bg-accent hover:bg-accent/90 text-white tracking-wide">
              Explore Menu
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
            <Button variant="outline" size="lg" className="text-lg px-10 py-4 border-primary text-primary hover:bg-primary hover:text-white tracking-wide">
              Make Reservation
            </Button>
          </div>

          {/* Decorative bottom element */}
          <div className="flex justify-center items-center space-x-4">
            <div className="w-12 h-px bg-accent"></div>
            <Star className="w-5 h-5 text-accent" />
            <div className="w-12 h-px bg-accent"></div>
          </div>
        </div>
      </Section>

      {/* Experience Section */}
      <Section variant="content" className="bg-background">
        <div className="text-center mb-16">
          <div className="flex justify-center items-center space-x-4 mb-6">
            <div className="w-12 h-px bg-accent"></div>
            <Award className="w-6 h-6 text-accent" />
            <div className="w-12 h-px bg-accent"></div>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-primary mb-6 tracking-tight">
            An Elevated Experience
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto font-light leading-relaxed">
            Where culinary artistry meets sophisticated ambiance, creating moments 
            that linger long after the last bite.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {[
            {
              title: "Culinary Excellence",
              description: "Each dish is a masterpiece, crafted with precision and passion by our award-winning culinary team."
            },
            {
              title: "Sophisticated Ambiance",
              description: "An atmosphere of refined elegance that enhances every moment of your dining journey."
            },
            {
              title: "Personalized Service",
              description: "Attentive, intuitive service that anticipates your needs and exceeds expectations."
            }
          ].map((feature, index) => (
            <div key={index} className="text-center">
              <div className="w-20 h-20 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <Star className="w-8 h-8 text-accent" />
              </div>
              <h3 className="text-2xl font-semibold text-primary mb-4 tracking-wide">
                {feature.title}
              </h3>
              <p className="text-muted-foreground leading-relaxed font-light">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </Section>

      {/* Featured Items */}
      {featuredItems.length > 0 && (
        <Section variant="content" className="bg-secondary/30">
          <div className="text-center mb-16">
            <div className="flex justify-center items-center space-x-4 mb-6">
              <div className="w-12 h-px bg-accent"></div>
              <Sparkles className="w-6 h-6 text-accent" />
              <div className="w-12 h-px bg-accent"></div>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-primary mb-6 tracking-tight">
              Signature Creations
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto font-light italic">
              Discover our most celebrated dishes, each one a testament to our culinary philosophy
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
            {featuredItems.map((item, index) => (
              <Card key={item._id} className="border-0 shadow-lg bg-white hover:shadow-xl transition-all duration-300">
                <CardContent className="p-0">
                  {item.imageUrl && (
                    <div className="aspect-square w-full overflow-hidden">
                      <img 
                        src={item.imageUrl} 
                        alt={item.name}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                  )}
                  <div className="p-8">
                    <div className="text-center mb-4">
                      <div className="w-8 h-px bg-accent mx-auto mb-4"></div>
                      <h3 className="text-2xl font-semibold text-primary mb-2 tracking-wide">
                        {item.name}
                      </h3>
                      {item.description && (
                        <p className="text-muted-foreground font-light leading-relaxed">
                          {item.description}
                        </p>
                      )}
                      {website.customization.layout.showCart && item.price && (
                        <div className="mt-6">
                          <span className="text-2xl font-bold text-accent">
                            ${item.price.toFixed(2)}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center">
            <Button size="lg" variant="outline" className="border-accent text-accent hover:bg-accent hover:text-white px-10 tracking-wide">
              View Complete Menu
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </div>
        </Section>
      )}

      {/* Reservation CTA */}
      <Section variant="content" className="bg-primary text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary to-primary/80"></div>
        <div className="relative text-center">
          <div className="flex justify-center items-center space-x-4 mb-6">
            <div className="w-12 h-px bg-accent"></div>
            <Star className="w-6 h-6 text-accent" />
            <div className="w-12 h-px bg-accent"></div>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight">
            Reserve Your Experience
          </h2>
          <p className="text-xl mb-8 opacity-90 font-light max-w-2xl mx-auto">
            Join us for an unforgettable culinary journey where every detail is crafted 
            to perfection and every moment is designed to delight.
          </p>
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <Button size="lg" variant="secondary" className="text-lg px-10 py-4 bg-accent hover:bg-accent/90 text-white tracking-wide">
              Make Reservation
            </Button>
            <Button size="lg" variant="outline" className="text-lg px-10 py-4 border-white text-white hover:bg-white hover:text-primary tracking-wide">
              Private Dining
            </Button>
          </div>
        </div>
      </Section>
    </ElegantLayout>
  );
}