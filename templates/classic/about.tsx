import React from 'react';
import { Users, Award, Heart, Clock, Star, Utensils } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Section } from '../../components/ui/section';
import { TemplateProps } from '../../lib/template-types';
import { ClassicLayout } from './layout';

export function ClassicAboutPage({ data, currentPage }: TemplateProps) {
  const { website, menu } = data;

  // Default content if not provided
  const aboutContent = website.businessInfo.description || 
    `${website.businessInfo.name} has been a cornerstone of fine dining, where traditional recipes meet modern hospitality. Our commitment to excellence and authentic flavors creates an unforgettable experience for every guest.`;

  const heritage = [
    {
      icon: <Utensils className="w-8 h-8" />,
      title: "Culinary Heritage",
      description: "Recipes passed down through generations, each dish telling a story of tradition and authentic flavors that honor our culinary roots."
    },
    {
      icon: <Heart className="w-8 h-8" />,
      title: "Warm Hospitality",
      description: "Every guest is welcomed as family. Our dedication to service ensures each visit is memorable and each meal is an experience to treasure."
    },
    {
      icon: <Award className="w-8 h-8" />,
      title: "Award-Winning Excellence",
      description: "Recognition for our commitment to quality, from locally sourced ingredients to masterfully prepared dishes that exceed expectations."
    },
    {
      icon: <Users className="w-8 h-8" />,
      title: "Community Tradition",
      description: "Proud to be part of this community for years, bringing people together through the shared joy of exceptional food and genuine hospitality."
    }
  ];

  const milestones = [
    { year: "1985", event: "Restaurant Established", description: "Our journey began with a simple dream" },
    { year: "1992", event: "First Award", description: "Recognition for culinary excellence" },
    { year: "2001", event: "Expansion", description: "Growing to serve more families" },
    { year: "2024", event: "Still Growing", description: "Continuing our tradition of excellence" }
  ];

  return (
    <ClassicLayout data={data} currentPage={currentPage}>
      {/* Hero Section */}
      <Section variant="hero" className="bg-secondary">
        <div className="text-center max-w-4xl mx-auto">
          <div className="mb-6">
            <div className="inline-block p-4 bg-white rounded-full shadow-lg mb-4">
              <Heart className="w-12 h-12 text-primary" />
            </div>
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-primary mb-6 font-serif">
            Our Heritage
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto leading-relaxed font-serif italic">
            "{aboutContent}"
          </p>
          <div className="flex justify-center items-center gap-4 text-accent mt-8">
            <div className="w-16 h-0.5 bg-accent"></div>
            <Star className="w-6 h-6" />
            <div className="w-16 h-0.5 bg-accent"></div>
          </div>
        </div>
      </Section>

      {/* Story Section */}
      <Section variant="content" className="bg-background">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-primary mb-6 font-serif">
              A Legacy of Flavor
            </h2>
            <div className="prose prose-lg space-y-6">
              <p className="text-muted-foreground leading-relaxed font-serif">
                For decades, {website.businessInfo.name} has been more than just a restaurant—it's been 
                a gathering place where families create memories, friends share stories, and every meal 
                becomes a celebration of life's simple pleasures.
              </p>
              <p className="text-muted-foreground leading-relaxed font-serif">
                Our culinary philosophy is rooted in tradition yet embraces innovation. We believe that 
                the finest dishes come from the perfect harmony of time-honored techniques, premium 
                ingredients, and the passion that goes into every preparation.
              </p>
              <p className="text-muted-foreground leading-relaxed font-serif">
                From our signature {menu.cuisine || 'specialties'} to our carefully curated wine selection, 
                every aspect of your dining experience reflects our commitment to excellence and our deep 
                respect for the culinary arts.
              </p>
            </div>
            
            {/* Decorative Quote */}
            <div className="mt-8 p-6 bg-accent/5 border-l-4 border-accent">
              <p className="text-lg text-primary font-serif italic">
                "Good food is the foundation of genuine happiness, and we are honored to be part of 
                your most cherished moments."
              </p>
              <p className="text-sm text-muted-foreground mt-2 font-serif">— The {website.businessInfo.name} Family</p>
            </div>
          </div>
          
          <div className="relative">
            {/* Restaurant Image Placeholder */}
            <Card className="border-2 border-accent/20">
              <CardContent className="p-8">
                <div className="aspect-square bg-accent/10 rounded-lg flex flex-col items-center justify-center">
                  <Utensils className="w-16 h-16 text-primary mb-4" />
                  <p className="text-muted-foreground font-serif text-center">
                    Historic Restaurant Interior<br />
                    <span className="text-sm">Where tradition lives</span>
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </Section>

      {/* Values Section */}
      <Section variant="content" className="bg-accent/5">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-primary mb-4 font-serif">
            Our Founding Principles
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto font-serif italic">
            The timeless values that guide every aspect of our hospitality
          </p>
          <div className="flex justify-center items-center gap-4 text-accent mt-6">
            <div className="w-12 h-0.5 bg-accent"></div>
            <Star className="w-5 h-5" />
            <div className="w-12 h-0.5 bg-accent"></div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {heritage.map((value, index) => (
            <Card key={index} className="border-2 border-accent/20 hover:border-accent transition-colors">
              <CardContent className="pt-8 pb-6">
                <div className="flex items-start gap-4">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full flex-shrink-0">
                    <div className="text-primary">
                      {value.icon}
                    </div>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-primary mb-3 font-serif">{value.title}</h3>
                    <p className="text-muted-foreground leading-relaxed font-serif">
                      {value.description}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </Section>

      {/* Timeline Section */}
      <Section variant="content" className="bg-background">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-primary mb-4 font-serif">
            Our Journey Through Time
          </h2>
          <p className="text-xl text-muted-foreground font-serif italic">
            Milestones that shaped our story
          </p>
          <div className="flex justify-center items-center gap-4 text-accent mt-6">
            <div className="w-12 h-0.5 bg-accent"></div>
            <Clock className="w-5 h-5" />
            <div className="w-12 h-0.5 bg-accent"></div>
          </div>
        </div>

        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {milestones.map((milestone, index) => (
              <Card key={index} className="text-center border-2 border-accent/20">
                <CardHeader className="pb-4">
                  <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-white font-bold font-serif">{milestone.year}</span>
                  </div>
                  <CardTitle className="text-lg text-primary font-serif">{milestone.event}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground font-serif italic">
                    {milestone.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </Section>

      {/* Statistics */}
      <Section variant="content" className="bg-primary text-white">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 font-serif">
            A Legacy in Numbers
          </h2>
          <p className="text-xl opacity-90 font-serif italic">
            The story our years of service tell
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { label: "Years of Service", value: "39+" },
            { label: "Happy Families", value: "50,000+" },
            { label: "Signature Dishes", value: menu.metadata.totalItems.toString() },
            { label: "Community Events", value: "200+" }
          ].map((stat, index) => (
            <div key={index} className="text-center">
              <div className="text-4xl md:text-5xl font-bold text-accent mb-2 font-serif">
                {stat.value}
              </div>
              <div className="text-sm opacity-90 font-serif">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* Closing Message */}
      <Section variant="content" className="bg-secondary">
        <div className="text-center max-w-3xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-primary mb-6 font-serif">
            Welcome to Our Family
          </h2>
          <p className="text-lg text-muted-foreground leading-relaxed font-serif mb-8">
            When you dine with us, you become part of our extended family. We invite you to create 
            new memories, celebrate life's special moments, and experience the warmth of genuine 
            hospitality that has been our hallmark for generations.
          </p>
          <div className="flex justify-center items-center gap-4 text-accent">
            <div className="w-16 h-0.5 bg-accent"></div>
            <Heart className="w-6 h-6" />
            <div className="w-16 h-0.5 bg-accent"></div>
          </div>
        </div>
      </Section>
    </ClassicLayout>
  );
}