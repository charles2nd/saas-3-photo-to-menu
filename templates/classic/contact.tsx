import React, { useState } from 'react';
import { Phone, Mail, MapPin, Clock, Send, Heart, Star } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { Section } from '../../components/ui/section';
import { TemplateProps } from '../../lib/template-types';
import { ClassicLayout } from './layout';

export function ClassicContactPage({ data, currentPage }: TemplateProps) {
  const { website } = data;
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
    subject: 'Dinner Reservation'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate form submission
    setTimeout(() => {
      setIsSubmitting(false);
      alert('Thank you for reaching out! We\'ll contact you shortly to confirm your reservation.');
      setFormData({
        name: '',
        email: '',
        phone: '',
        message: '',
        subject: 'Dinner Reservation'
      });
    }, 1000);
  };

  const contactMethods = [
    {
      icon: <Phone className="w-8 h-8" />,
      title: "Reservations",
      subtitle: "Call us directly",
      content: website.businessInfo.phone || "Coming Soon",
      action: website.businessInfo.phone ? `tel:${website.businessInfo.phone}` : undefined,
      description: "We recommend reservations, especially for weekend dining"
    },
    {
      icon: <Mail className="w-8 h-8" />,
      title: "Email Us",
      subtitle: "Send us a message",
      content: website.businessInfo.email || "Coming Soon",
      action: website.businessInfo.email ? `mailto:${website.businessInfo.email}` : undefined,
      description: "Perfect for special requests and private dining inquiries"
    },
    {
      icon: <MapPin className="w-8 h-8" />,
      title: "Visit Us",
      subtitle: "Find our location",
      content: website.businessInfo.address || "Coming Soon",
      action: website.businessInfo.address ? 
        `https://maps.google.com/?q=${encodeURIComponent(website.businessInfo.address)}` : undefined,
      description: "Located in the heart of the dining district"
    }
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
            We'd Love to Welcome You
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto font-serif italic">
            "Whether it's a special celebration, intimate dinner, or casual meal with friends, 
            we're here to make your experience memorable."
          </p>
          <div className="flex justify-center items-center gap-4 text-accent mt-8">
            <div className="w-16 h-0.5 bg-accent"></div>
            <Star className="w-6 h-6" />
            <div className="w-16 h-0.5 bg-accent"></div>
          </div>
        </div>
      </Section>

      {/* Contact Methods */}
      <Section variant="content" className="bg-background">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-primary mb-4 font-serif">
            How to Reach Us
          </h2>
          <p className="text-lg text-muted-foreground font-serif italic">
            Choose the method that works best for you
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16">
          {contactMethods.map((method, index) => (
            <Card key={index} className="text-center border-2 border-accent/20 hover:border-accent transition-colors">
              <CardHeader className="pb-4">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-primary/10 rounded-full mx-auto mb-4">
                  <div className="text-primary">
                    {method.icon}
                  </div>
                </div>
                <CardTitle className="text-xl font-bold text-primary font-serif">{method.title}</CardTitle>
                <p className="text-sm text-muted-foreground font-serif italic">{method.subtitle}</p>
              </CardHeader>
              <CardContent>
                {method.action ? (
                  <a 
                    href={method.action}
                    className="text-lg font-semibold text-accent hover:text-primary transition-colors font-serif block mb-3"
                    target={method.title === "Visit Us" ? "_blank" : undefined}
                    rel={method.title === "Visit Us" ? "noopener noreferrer" : undefined}
                  >
                    {method.content}
                  </a>
                ) : (
                  <p className="text-lg font-semibold text-muted-foreground font-serif mb-3">{method.content}</p>
                )}
                <p className="text-sm text-muted-foreground font-serif leading-relaxed">
                  {method.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </Section>

      {/* Main Content Grid */}
      <Section variant="content" className="bg-accent/5">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Reservation Form */}
          <Card className="border-2 border-accent/20">
            <CardHeader className="bg-primary text-white">
              <CardTitle className="text-2xl font-bold font-serif flex items-center gap-3">
                <Send className="w-6 h-6" />
                Make a Reservation
              </CardTitle>
              <p className="opacity-90 font-serif">Tell us about your visit</p>
            </CardHeader>
            <CardContent className="p-8">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="name" className="block text-sm font-bold mb-2 text-primary font-serif">
                      Your Name *
                    </label>
                    <Input
                      id="name"
                      name="name"
                      type="text"
                      required
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="Full name"
                      className="border-2 border-accent/20 focus:border-accent font-serif"
                    />
                  </div>
                  <div>
                    <label htmlFor="phone" className="block text-sm font-bold mb-2 text-primary font-serif">
                      Phone Number
                    </label>
                    <Input
                      id="phone"
                      name="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={handleInputChange}
                      placeholder="(555) 123-4567"
                      className="border-2 border-accent/20 focus:border-accent font-serif"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-bold mb-2 text-primary font-serif">
                    Email Address *
                  </label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="your@email.com"
                    className="border-2 border-accent/20 focus:border-accent font-serif"
                  />
                </div>

                <div>
                  <label htmlFor="subject" className="block text-sm font-bold mb-2 text-primary font-serif">
                    Type of Reservation
                  </label>
                  <select
                    id="subject"
                    name="subject"
                    value={formData.subject}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border-2 border-accent/20 rounded-md bg-background text-foreground focus:outline-none focus:border-accent font-serif"
                  >
                    <option value="Dinner Reservation">Dinner Reservation</option>
                    <option value="Lunch Reservation">Lunch Reservation</option>
                    <option value="Special Occasion">Special Occasion</option>
                    <option value="Private Dining">Private Dining</option>
                    <option value="Large Party">Large Party (6+)</option>
                    <option value="General Inquiry">General Inquiry</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="message" className="block text-sm font-bold mb-2 text-primary font-serif">
                    Special Requests or Comments *
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    required
                    rows={5}
                    value={formData.message}
                    onChange={handleInputChange}
                    placeholder="Please include your preferred date, time, and party size. Let us know about any dietary restrictions or special occasions..."
                    className="w-full px-3 py-2 border-2 border-accent/20 rounded-md bg-background text-foreground focus:outline-none focus:border-accent resize-vertical font-serif"
                  />
                </div>

                <Button 
                  type="submit" 
                  className="w-full bg-primary hover:bg-primary/90 font-serif text-lg py-3" 
                  size="lg"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>Sending Request...</>
                  ) : (
                    <>
                      Send Reservation Request
                      <Send className="ml-2 w-4 h-4" />
                    </>
                  )}
                </Button>

                <p className="text-xs text-muted-foreground text-center font-serif italic">
                  We'll confirm your reservation within 24 hours
                </p>
              </form>
            </CardContent>
          </Card>

          {/* Restaurant Information */}
          <div className="space-y-8">
            {/* Hours */}
            {website.businessInfo.hours && (
              <Card className="border-2 border-accent/20">
                <CardHeader className="bg-accent/10">
                  <CardTitle className="text-xl font-bold text-primary flex items-center gap-3 font-serif">
                    <Clock className="w-6 h-6 text-accent" />
                    Dining Hours
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    {Object.entries(website.businessInfo.hours).map(([day, hours]) => (
                      hours && (
                        <div key={day} className="flex justify-between items-center py-2 border-b border-accent/20 last:border-b-0">
                          <span className="font-bold capitalize text-primary font-serif">{day}</span>
                          <span className="text-muted-foreground font-serif">
                            {hours.open} - {hours.close}
                          </span>
                        </div>
                      )
                    ))}
                  </div>
                  <div className="mt-6 p-4 bg-primary/5 rounded-lg">
                    <p className="text-sm text-primary font-serif italic text-center">
                      "Kitchen closes 30 minutes before closing time"
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Location Map */}
            {website.businessInfo.address && (
              <Card className="border-2 border-accent/20">
                <CardHeader className="bg-accent/10">
                  <CardTitle className="text-xl font-bold text-primary flex items-center gap-3 font-serif">
                    <MapPin className="w-6 h-6 text-accent" />
                    Find Our Location
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="aspect-video bg-accent/10 rounded-lg flex items-center justify-center mb-6">
                    <div className="text-center">
                      <MapPin className="w-16 h-16 text-primary mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground font-serif">Interactive Map</p>
                    </div>
                  </div>
                  <div className="text-center space-y-4">
                    <p className="text-muted-foreground font-serif">{website.businessInfo.address}</p>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <Button variant="outline" size="sm" className="border-accent text-accent hover:bg-accent hover:text-white font-serif" asChild>
                        <a 
                          href={`https://maps.google.com/?q=${encodeURIComponent(website.businessInfo.address)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Get Directions
                        </a>
                      </Button>
                      <Button variant="outline" size="sm" className="border-primary text-primary hover:bg-primary hover:text-white font-serif" asChild>
                        <a 
                          href={`https://maps.google.com/search/parking+near+${encodeURIComponent(website.businessInfo.address)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Find Parking
                        </a>
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Special Notes */}
            <Card className="border-2 border-accent/20">
              <CardHeader className="bg-primary text-white">
                <CardTitle className="font-serif">Good to Know</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-4 text-sm font-serif">
                  <div>
                    <h4 className="font-bold text-primary mb-1">Dress Code</h4>
                    <p className="text-muted-foreground">Smart casual recommended</p>
                  </div>
                  <div>
                    <h4 className="font-bold text-primary mb-1">Reservations</h4>
                    <p className="text-muted-foreground">Highly recommended, especially weekends</p>
                  </div>
                  <div>
                    <h4 className="font-bold text-primary mb-1">Private Dining</h4>
                    <p className="text-muted-foreground">Available for special occasions and groups</p>
                  </div>
                  <div>
                    <h4 className="font-bold text-primary mb-1">Dietary Accommodations</h4>
                    <p className="text-muted-foreground">Please inform us of any allergies or restrictions</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </Section>
    </ClassicLayout>
  );
}