import React from 'react';
import { Users, Award, Heart, Clock } from 'lucide-react';
import { Card, CardContent } from '../../components/ui/card';
import { Section } from '../../components/ui/section';
import { TemplateProps } from '../../lib/template-types';
import { ModernLayout } from './layout';

export function ModernAboutPage({ data, currentPage }: TemplateProps) {
  const { website, menu } = data;

  // Default content if not provided
  const aboutContent = website.businessInfo.description || 
    `Welcome to ${website.businessInfo.name}, where exceptional cuisine meets warm hospitality. We are passionate about delivering an unforgettable dining experience with every visit.`;

  const values = [
    {
      icon: <Heart className="w-6 h-6" />,
      title: "Passion for Food",
      description: "We love what we do and it shows in every dish we serve."
    },
    {
      icon: <Users className="w-6 h-6" />,
      title: "Community Focus",
      description: "We're proud to be part of this community and serve our neighbors."
    },
    {
      icon: <Award className="w-6 h-6" />,
      title: "Quality First",
      description: "We use only the finest ingredients and maintain the highest standards."
    },
    {
      icon: <Clock className="w-6 h-6" />,
      title: "Years of Experience",
      description: "Our team brings decades of culinary expertise to every meal."
    }
  ];

  const stats = [
    { label: "Years in Business", value: "10+" },
    { label: "Happy Customers", value: "10,000+" },
    { label: "Menu Items", value: menu.metadata.totalItems.toString() },
    { label: "Daily Specials", value: "5" }
  ];

  return (
    <ModernLayout data={data} currentPage={currentPage}>
      {/* Hero Section */}
      <Section variant="hero" className="bg-gradient-to-br from-primary/10 via-background to-accent/5">
        <div className="text-center max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
            About{' '}
            <span className="text-primary">{website.businessInfo.name}</span>
          </h1>
          
          <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            {aboutContent}
          </p>
        </div>
      </Section>

      {/* Story Section */}
      <Section variant="content">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold mb-6">Our Story</h2>
            <div className="prose prose-lg text-muted-foreground space-y-4">
              <p>
                Founded with a simple mission: to bring people together through exceptional food 
                and warm hospitality. {website.businessInfo.name} has been a cornerstone of the 
                community, serving dishes that celebrate both tradition and innovation.
              </p>
              <p>
                Our journey began with a passion for {menu.cuisine || 'great food'} and a commitment 
                to using only the freshest, locally-sourced ingredients. Every dish tells a story, 
                and every meal is crafted with care and attention to detail.
              </p>
              <p>
                From our family to yours, we invite you to experience the warmth and flavors that 
                make {website.businessInfo.name} truly special.
              </p>
            </div>
          </div>
          
          <div className="relative">
            {/* Placeholder for restaurant image */}
            <div className="aspect-square bg-muted rounded-lg flex items-center justify-center">
              <div className="text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="w-8 h-8 text-primary" />
                </div>
                <p className="text-muted-foreground">Restaurant Image</p>
              </div>
            </div>
          </div>
        </div>
      </Section>

      {/* Values Section */}
      <Section variant="feature" className="bg-muted/20">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Our Values</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            The principles that guide everything we do
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {values.map((value, index) => (
            <Card key={index} className="text-center border-0 shadow-lg">
              <CardContent className="pt-8 pb-6">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full mb-6">
                  <div className="text-primary">
                    {value.icon}
                  </div>
                </div>
                <h3 className="text-lg font-semibold mb-3">{value.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {value.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </Section>

      {/* Stats Section */}
      <Section variant="content">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">By the Numbers</h2>
          <p className="text-xl text-muted-foreground">
            A few statistics that showcase our journey
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat, index) => (
            <div key={index} className="text-center">
              <div className="text-4xl md:text-5xl font-bold text-primary mb-2">
                {stat.value}
              </div>
              <div className="text-sm text-muted-foreground font-medium">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* Team Section (Optional) */}
      <Section variant="content" className="bg-muted/20">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Meet the Team</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            The passionate people behind your favorite dishes
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3].map((member) => (
            <Card key={member} className="text-center">
              <CardContent className="pt-6">
                <div className="w-24 h-24 bg-muted rounded-full mx-auto mb-4 flex items-center justify-center">
                  <Users className="w-10 h-10 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold mb-1">Team Member {member}</h3>
                <p className="text-sm text-muted-foreground mb-3">Position</p>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Passionate about creating exceptional dining experiences.
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </Section>
    </ModernLayout>
  );
}