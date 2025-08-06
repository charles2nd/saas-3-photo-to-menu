import React, { useState } from 'react';
import { Phone, Mail, MapPin, Clock, Send } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { Section } from '../../components/ui/section';
import { TemplateProps } from '../../lib/template-types';
import { ModernLayout } from './layout';

export function ModernContactPage({ data, currentPage }: TemplateProps) {
  const { website } = data;
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
    subject: 'General Inquiry'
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
      alert('Thank you for your message! We\'ll get back to you soon.');
      setFormData({
        name: '',
        email: '',
        phone: '',
        message: '',
        subject: 'General Inquiry'
      });
    }, 1000);
  };

  const contactMethods = [
    {
      icon: <Phone className="w-6 h-6" />,
      title: "Phone",
      content: website.businessInfo.phone || "Not available",
      action: website.businessInfo.phone ? `tel:${website.businessInfo.phone}` : undefined
    },
    {
      icon: <Mail className="w-6 h-6" />,
      title: "Email",
      content: website.businessInfo.email || "Not available",
      action: website.businessInfo.email ? `mailto:${website.businessInfo.email}` : undefined
    },
    {
      icon: <MapPin className="w-6 h-6" />,
      title: "Address",
      content: website.businessInfo.address || "Not available",
      action: website.businessInfo.address ? 
        `https://maps.google.com/?q=${encodeURIComponent(website.businessInfo.address)}` : undefined
    }
  ];

  return (
    <ModernLayout data={data} currentPage={currentPage}>
      {/* Hero Section */}
      <Section variant="hero" className="bg-gradient-to-br from-primary/10 via-background to-accent/5">
        <div className="text-center max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
            Get in Touch
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto">
            We'd love to hear from you. Send us a message and we'll respond as soon as possible.
          </p>
        </div>
      </Section>

      {/* Contact Methods */}
      <Section variant="content">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          {contactMethods.map((method, index) => (
            <Card key={index} className="text-center hover:shadow-lg transition-shadow">
              <CardContent className="pt-8 pb-6">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full mb-4">
                  <div className="text-primary">
                    {method.icon}
                  </div>
                </div>
                <h3 className="text-lg font-semibold mb-2">{method.title}</h3>
                {method.action ? (
                  <a 
                    href={method.action}
                    className="text-muted-foreground hover:text-primary transition-colors"
                    target={method.title === "Address" ? "_blank" : undefined}
                    rel={method.title === "Address" ? "noopener noreferrer" : undefined}
                  >
                    {method.content}
                  </a>
                ) : (
                  <p className="text-muted-foreground">{method.content}</p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Contact Form */}
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Send us a Message</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium mb-2">
                      Name *
                    </label>
                    <Input
                      id="name"
                      name="name"
                      type="text"
                      required
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="Your name"
                    />
                  </div>
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium mb-2">
                      Email *
                    </label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      required
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="your@email.com"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="phone" className="block text-sm font-medium mb-2">
                      Phone
                    </label>
                    <Input
                      id="phone"
                      name="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={handleInputChange}
                      placeholder="(555) 123-4567"
                    />
                  </div>
                  <div>
                    <label htmlFor="subject" className="block text-sm font-medium mb-2">
                      Subject
                    </label>
                    <select
                      id="subject"
                      name="subject"
                      value={formData.subject}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                      <option value="General Inquiry">General Inquiry</option>
                      <option value="Reservation">Reservation</option>
                      <option value="Catering">Catering</option>
                      <option value="Feedback">Feedback</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="message" className="block text-sm font-medium mb-2">
                    Message *
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    required
                    rows={5}
                    value={formData.message}
                    onChange={handleInputChange}
                    placeholder="Tell us how we can help you..."
                    className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-vertical"
                  />
                </div>

                <Button 
                  type="submit" 
                  className="w-full" 
                  size="lg"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>Sending...</>
                  ) : (
                    <>
                      Send Message
                      <Send className="ml-2 w-4 h-4" />
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Hours and Location */}
          <div className="space-y-6">
            {/* Hours */}
            {website.businessInfo.hours && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <Clock className="w-5 h-5 text-primary" />
                    Hours of Operation
                  </CardTitle>
                </CardHeader>
                <CardContent>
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

            {/* Map Placeholder */}
            {website.businessInfo.address && (
              <Card>
                <CardHeader>
                  <CardTitle>Location</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="aspect-video bg-muted rounded-lg flex items-center justify-center mb-4">
                    <div className="text-center">
                      <MapPin className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">Interactive Map</p>
                    </div>
                  </div>
                  <div className="text-center">
                    <p className="text-muted-foreground mb-2">{website.businessInfo.address}</p>
                    <Button variant="outline" size="sm" asChild>
                      <a 
                        href={`https://maps.google.com/?q=${encodeURIComponent(website.businessInfo.address)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        View on Google Maps
                      </a>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Social Links */}
            {website.businessInfo.socialLinks && (
              <Card>
                <CardHeader>
                  <CardTitle>Follow Us</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(website.businessInfo.socialLinks).map(([platform, url]) => (
                      url && (
                        <Button key={platform} variant="outline" size="sm" asChild>
                          <a 
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="capitalize"
                          >
                            {platform}
                          </a>
                        </Button>
                      )
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </Section>
    </ModernLayout>
  );
}