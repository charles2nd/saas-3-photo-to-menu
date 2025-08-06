import React from 'react';
import { ArrowRight, Star, Clock, MapPin, Utensils, Heart } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Section } from '../../components/ui/section';
import { MenuItemCard } from '../../components/ui/menu-item-card';
import { TemplateProps } from '../../lib/template-types';
import { ClassicLayout } from './layout';

export function ClassicHomePage({ data, currentPage }: TemplateProps) {
  const { website, menu, items } = data;
  
  // Get featured items (marked as special or first few items)
  const featuredItems = items.filter(item => item.isSpecial).slice(0, 4) || 
                       items.slice(0, 4);

  const traditions = [
    {
      icon: <Utensils className="w-8 h-8" />,
      title: "Traditional Recipes",
      description: "Time-honored recipes passed down through generations, prepared with authentic techniques and the finest ingredients."
    },
    {
      icon: <Heart className="w-8 h-8" />,
      title: "Family Atmosphere",
      description: "A warm, welcoming environment where every guest is treated like family. Experience hospitality at its finest."
    },
    {
      icon: <Star className="w-8 h-8" />,
      title: "Excellence in Service",
      description: "Our dedicated team ensures every visit is memorable, with attentive service and attention to every detail."
    }
  ];

  return (
    <ClassicLayout data={data} currentPage={currentPage}>
      {/* Welcome Banner */}
      <Section variant="hero" className="bg-secondary relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-accent/10"></div>
        <div className="relative text-center max-w-4xl mx-auto">
          <div className="mb-6">
            <div className="inline-block p-4 bg-white rounded-full shadow-lg mb-4">
              <Utensils className="w-12 h-12 text-primary" />
            </div>
          </div>
          
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-primary mb-6">
            Welcome to Our Table
          </h1>
          
          <p className="text-xl md:text-2xl text-muted-foreground mb-8 max-w-3xl mx-auto font-serif italic">
            "Where tradition meets taste, and every meal tells a story"
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="text-lg px-8 bg-primary hover:bg-primary/90">
              Explore Our Menu
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
            <Button variant="outline" size="lg" className="text-lg px-8 border-primary text-primary hover:bg-primary hover:text-white">
              Make Reservation
            </Button>
          </div>

          {/* Decorative Elements */}
          <div className="mt-12 flex justify-center items-center gap-4 text-accent">
            <div className="w-16 h-0.5 bg-accent"></div>
            <Star className="w-6 h-6" />
            <div className="w-16 h-0.5 bg-accent"></div>
          </div>
        </div>
      </Section>

      {/* About Section */}
      <Section variant="content" className="bg-background">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-primary mb-6 font-serif">
            Our Story & Tradition
          </h2>
          <div className="max-w-3xl mx-auto">
            <p className="text-lg text-muted-foreground leading-relaxed mb-6 font-serif">
              For generations, our family has been dedicated to preserving the authentic flavors 
              and time-honored cooking traditions that make each dish a masterpiece. Every recipe 
              tells a story, every ingredient is carefully selected, and every meal is prepared with love.
            </p>
            <div className="flex justify-center items-center gap-4 text-accent">
              <div className="w-12 h-0.5 bg-accent"></div>
              <Heart className="w-5 h-5" />
              <div className="w-12 h-0.5 bg-accent"></div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {traditions.map((tradition, index) => (
            <Card key={index} className="text-center border-2 border-secondary hover:border-accent transition-colors">
              <CardContent className="pt-8 pb-6">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-accent/10 rounded-full mb-6">
                  <div className="text-primary">
                    {tradition.icon}
                  </div>
                </div>
                <h3 className="text-xl font-bold mb-4 text-primary font-serif">{tradition.title}</h3>
                <p className="text-muted-foreground leading-relaxed font-serif">
                  {tradition.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </Section>

      {/* Featured Specialties */}
      {featuredItems.length > 0 && (
        <Section variant="content" className="bg-secondary">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-primary mb-4 font-serif">
              Chef's Specialties
            </h2>
            <p className="text-xl text-muted-foreground font-serif italic">
              Signature dishes crafted with passion and expertise
            </p>
            <div className="flex justify-center items-center gap-4 text-accent mt-4">
              <div className="w-12 h-0.5 bg-accent"></div>
              <Star className="w-5 h-5" />
              <div className="w-12 h-0.5 bg-accent"></div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            {featuredItems.map((item) => (
              <Card key={item._id} className="border-2 border-accent/20 hover:border-accent transition-colors">
                <CardContent className="p-0">
                  {item.imageUrl && (
                    <div className="aspect-video w-full overflow-hidden">
                      <img 
                        src={item.imageUrl} 
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-3">
                      <h3 className="text-xl font-bold text-primary font-serif">{item.name}</h3>
                      {website.customization.layout.showCart && item.price && (
                        <span className="text-lg font-bold text-accent">
                          ${item.price.toFixed(2)}
                        </span>
                      )}
                    </div>
                    {item.description && (
                      <p className="text-muted-foreground leading-relaxed font-serif">
                        {item.description}
                      </p>
                    )}
                    {item.dietaryInfo.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-3">
                        {item.dietaryInfo.map((diet) => (
                          <span 
                            key={diet} 
                            className="px-2 py-1 bg-accent/10 text-accent text-xs rounded-full font-medium"
                          >
                            {diet}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center">
            <Button size="lg" variant="outline" className="border-primary text-primary hover:bg-primary hover:text-white">
              View Complete Menu
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </div>
        </Section>
      )}

      {/* Visit Us Section */}
      <Section variant="content" className="bg-background">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Hours */}
          {website.businessInfo.hours && (
            <Card className="border-2 border-accent/20">
              <CardHeader className="bg-accent/5">
                <CardTitle className="text-2xl font-bold text-primary flex items-center gap-3 font-serif">
                  <Clock className="w-6 h-6 text-accent" />
                  Hours of Service
                </CardTitle>
              </CardHeader>
              <CardContent className="p-8">
                <div className="space-y-4">
                  {Object.entries(website.businessInfo.hours).map(([day, hours]) => (
                    hours && (
                      <div key={day} className="flex justify-between items-center py-3 border-b border-accent/20 last:border-b-0">
                        <span className="font-bold capitalize text-primary font-serif">{day}</span>
                        <span className="text-muted-foreground font-serif">
                          {hours.open} - {hours.close}
                        </span>
                      </div>
                    )
                  ))}
                </div>
                <div className="text-center mt-6">
                  <p className="text-sm text-muted-foreground font-serif italic">
                    "We look forward to welcoming you"
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Location */}
          <Card className="border-2 border-accent/20">
            <CardHeader className="bg-accent/5">
              <CardTitle className="text-2xl font-bold text-primary flex items-center gap-3 font-serif">
                <MapPin className="w-6 h-6 text-accent" />
                Find Us
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8">
              <div className="space-y-6">
                {website.businessInfo.address && (
                  <div>
                    <h4 className="font-bold mb-2 text-primary font-serif">Address</h4>
                    <p className="text-muted-foreground font-serif">{website.businessInfo.address}</p>
                  </div>
                )}
                {website.businessInfo.phone && (
                  <div>
                    <h4 className="font-bold mb-2 text-primary font-serif">Reservations</h4>
                    <p className="text-muted-foreground font-serif">{website.businessInfo.phone}</p>
                  </div>
                )}
                {website.businessInfo.email && (
                  <div>
                    <h4 className="font-bold mb-2 text-primary font-serif">Email</h4>
                    <p className="text-muted-foreground font-serif">{website.businessInfo.email}</p>
                  </div>
                )}
                <div className="pt-4 border-t border-accent/20">
                  <Button variant="outline" className="w-full border-accent text-accent hover:bg-accent hover:text-white">
                    Get Directions
                    <MapPin className="ml-2 w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </Section>

      {/* Call to Action */}
      <Section variant="content" className="bg-primary text-white">
        <div className="text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 font-serif">
            Experience Our Hospitality
          </h2>
          <p className="text-xl mb-8 opacity-90 font-serif italic max-w-2xl mx-auto">
            Join us for an unforgettable dining experience where tradition, flavor, and hospitality come together.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" variant="secondary" className="text-lg px-8">
              Make a Reservation
            </Button>
            <Button size="lg" variant="outline" className="text-lg px-8 border-white text-white hover:bg-white hover:text-primary">
              View Menu
            </Button>
          </div>
        </div>
      </Section>
    </ClassicLayout>
  );
}