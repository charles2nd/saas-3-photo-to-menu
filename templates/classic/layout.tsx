import React, { useState } from 'react';
import { Menu, X, Phone, Mail, MapPin, Clock } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Navigation } from '../../components/ui/navigation';
import { SEOHead } from '../../components/ui/seo-head';
import { TemplateData, CustomizationOptions } from '../../lib/template-types';
import { cn } from '../../lib/utils';

interface ClassicLayoutProps {
  children: React.ReactNode;
  data: TemplateData;
  currentPage: 'home' | 'menu' | 'about' | 'contact';
  customization?: CustomizationOptions;
}

export function ClassicLayout({ children, data, currentPage, customization }: ClassicLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  const { website } = data;
  const colors = customization?.colors || {
    primary: '#8b5a3c',
    secondary: '#f4f1eb',
    accent: '#d4a574',
    background: '#fefdfb',
    text: '#2d1810'
  };
  
  const navigationItems = [
    { name: 'Home', href: '/', current: currentPage === 'home' },
    { name: 'Menu', href: '/menu', current: currentPage === 'menu' },
    { name: 'About', href: '/about', current: currentPage === 'about' },
    { name: 'Contact', href: '/contact', current: currentPage === 'contact' }
  ];

  const seoProps = {
    title: website.seo.title,
    description: website.seo.description,
    keywords: website.seo.keywords,
    ogImage: website.seo.ogImage,
    businessName: website.businessInfo.name,
    favicon: website.customization.favicon
  };

  return (
    <>
      <SEOHead {...seoProps} />
      
      <div 
        className="min-h-screen bg-background text-foreground"
        style={{
          '--primary': colors.primary,
          '--secondary': colors.secondary,
          '--accent': colors.accent,
          '--background': colors.background,
          '--foreground': colors.text,
          fontFamily: 'Georgia, serif'
        } as React.CSSProperties}
      >
        {/* Top Contact Bar */}
        <div className="bg-primary text-white py-2 text-sm">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap justify-center md:justify-between items-center gap-4">
              <div className="flex flex-wrap items-center gap-4 text-xs md:text-sm">
                {website.businessInfo.phone && (
                  <div className="flex items-center gap-1">
                    <Phone size={14} />
                    <span>{website.businessInfo.phone}</span>
                  </div>
                )}
                {website.businessInfo.email && (
                  <div className="flex items-center gap-1">
                    <Mail size={14} />
                    <span>{website.businessInfo.email}</span>
                  </div>
                )}
              </div>
              
              {website.businessInfo.hours && (
                <div className="flex items-center gap-1 text-xs">
                  <Clock size={14} />
                  <span>
                    Open Today: {
                      website.businessInfo.hours.monday 
                        ? `${website.businessInfo.hours.monday.open} - ${website.businessInfo.hours.monday.close}`
                        : 'Closed'
                    }
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Header */}
        <header className="bg-secondary border-b-4 border-accent">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-6">
              {/* Logo */}
              <div className="text-center md:text-left">
                {website.customization.logo ? (
                  <img 
                    src={website.customization.logo} 
                    alt={website.businessInfo.name}
                    className="h-12 w-auto mx-auto md:mx-0 mb-2"
                  />
                ) : (
                  <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto md:mx-0 mb-2">
                    <span className="text-white font-bold text-xl">
                      {website.businessInfo.name.charAt(0)}
                    </span>
                  </div>
                )}
                <h1 className="text-2xl md:text-3xl font-bold text-primary">
                  {website.businessInfo.name}
                </h1>
                {website.businessInfo.description && (
                  <p className="text-sm text-muted-foreground italic mt-1">
                    {website.businessInfo.description.split(' ').slice(0, 6).join(' ')}...
                  </p>
                )}
              </div>

              {/* Desktop Navigation */}
              <div className="hidden md:block">
                <Navigation 
                  items={navigationItems} 
                  className="text-lg"
                />
              </div>

              {/* Mobile menu button */}
              <div className="md:hidden">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="text-primary"
                >
                  {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                </Button>
              </div>
            </div>

            {/* Mobile Navigation */}
            {mobileMenuOpen && (
              <div className="md:hidden py-4 border-t border-accent">
                <Navigation items={navigationItems} variant="vertical" className="text-lg" />
              </div>
            )}
          </div>
        </header>

        {/* Decorative Border */}
        <div className="h-2 bg-gradient-to-r from-accent via-primary to-accent"></div>

        {/* Main Content */}
        <main className="flex-1">
          {children}
        </main>

        {/* Footer */}
        <footer className="bg-primary text-white">
          {/* Decorative Border */}
          <div className="h-1 bg-accent"></div>
          
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Business Info */}
              <div className="text-center md:text-left">
                <h3 className="text-2xl font-bold mb-4 text-accent">
                  {website.businessInfo.name}
                </h3>
                {website.businessInfo.description && (
                  <p className="text-sm opacity-90 leading-relaxed">
                    {website.businessInfo.description}
                  </p>
                )}
                
                {/* Social Links */}
                {website.businessInfo.socialLinks && (
                  <div className="mt-6 flex justify-center md:justify-start gap-4">
                    {Object.entries(website.businessInfo.socialLinks).map(([platform, url]) => (
                      url && (
                        <a 
                          key={platform}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-accent hover:text-white transition-colors text-sm font-medium capitalize"
                        >
                          {platform}
                        </a>
                      )
                    ))}
                  </div>
                )}
              </div>

              {/* Contact Info */}
              <div className="text-center md:text-left">
                <h4 className="text-lg font-bold mb-4 text-accent">Visit Us</h4>
                <div className="space-y-3 text-sm">
                  {website.businessInfo.address && (
                    <div className="flex items-start justify-center md:justify-start gap-2">
                      <MapPin size={16} className="mt-1 flex-shrink-0 text-accent" />
                      <span className="opacity-90">{website.businessInfo.address}</span>
                    </div>
                  )}
                  {website.businessInfo.phone && (
                    <div className="flex items-center justify-center md:justify-start gap-2">
                      <Phone size={16} className="text-accent" />
                      <span className="opacity-90">{website.businessInfo.phone}</span>
                    </div>
                  )}
                  {website.businessInfo.email && (
                    <div className="flex items-center justify-center md:justify-start gap-2">
                      <Mail size={16} className="text-accent" />
                      <span className="opacity-90">{website.businessInfo.email}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Hours */}
              {website.businessInfo.hours && (
                <div className="text-center md:text-left">
                  <h4 className="text-lg font-bold mb-4 text-accent">Hours</h4>
                  <div className="space-y-2 text-sm">
                    {Object.entries(website.businessInfo.hours).map(([day, hours]) => (
                      hours && (
                        <div key={day} className="flex justify-between items-center">
                          <span className="capitalize font-medium">{day}:</span>
                          <span className="opacity-90">{hours.open} - {hours.close}</span>
                        </div>
                      )
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-8 pt-8 border-t border-accent/30 text-center text-sm opacity-75">
              <p>&copy; 2024 {website.businessInfo.name}. All rights reserved.</p>
              <p className="mt-1">Powered by MenuSaaS</p>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}