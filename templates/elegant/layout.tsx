import React, { useState } from 'react';
import { Menu, X, Phone, Mail, MapPin, Instagram, Facebook, Twitter } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Navigation } from '../../components/ui/navigation';
import { SEOHead } from '../../components/ui/seo-head';
import { TemplateData, CustomizationOptions } from '../../lib/template-types';
import { cn } from '../../lib/utils';

interface ElegantLayoutProps {
  children: React.ReactNode;
  data: TemplateData;
  currentPage: 'home' | 'menu' | 'about' | 'contact';
  customization?: CustomizationOptions;
}

export function ElegantLayout({ children, data, currentPage, customization }: ElegantLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  const { website } = data;
  const colors = customization?.colors || {
    primary: '#1a1a1a',
    secondary: '#f8f8f8',
    accent: '#c9a96e',
    background: '#ffffff',
    text: '#2c2c2c'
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

  const socialIcons = {
    facebook: <Facebook size={16} />,
    instagram: <Instagram size={16} />,
    twitter: <Twitter size={16} />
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
          fontFamily: 'Playfair Display, serif'
        } as React.CSSProperties}
      >
        {/* Header */}
        <header className="bg-background border-b border-secondary sticky top-0 z-50 backdrop-blur-md bg-background/95">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            {/* Top bar with contact info */}
            <div className="hidden md:block py-2 border-b border-secondary">
              <div className="flex justify-between items-center text-sm">
                <div className="flex items-center space-x-6">
                  {website.businessInfo.phone && (
                    <div className="flex items-center space-x-1">
                      <Phone size={14} />
                      <span>{website.businessInfo.phone}</span>
                    </div>
                  )}
                  {website.businessInfo.email && (
                    <div className="flex items-center space-x-1">
                      <Mail size={14} />
                      <span>{website.businessInfo.email}</span>
                    </div>
                  )}
                </div>
                
                {/* Social Links */}
                {website.businessInfo.socialLinks && (
                  <div className="flex items-center space-x-4">
                    {Object.entries(website.businessInfo.socialLinks).map(([platform, url]) => (
                      url && socialIcons[platform as keyof typeof socialIcons] && (
                        <a 
                          key={platform}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-muted-foreground hover:text-accent transition-colors"
                        >
                          {socialIcons[platform as keyof typeof socialIcons]}
                        </a>
                      )
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Main header */}
            <div className="py-6">
              <div className="flex justify-between items-center">
                {/* Logo */}
                <div className="flex items-center">
                  {website.customization.logo ? (
                    <img 
                      src={website.customization.logo} 
                      alt={website.businessInfo.name}
                      className="h-12 w-auto"
                    />
                  ) : (
                    <div className="text-center">
                      <h1 className="text-2xl md:text-3xl font-bold text-primary tracking-wide">
                        {website.businessInfo.name}
                      </h1>
                      {website.businessInfo.description && (
                        <p className="text-xs text-accent italic mt-1 tracking-widest uppercase">
                          {website.businessInfo.description.split(' ').slice(0, 3).join(' ')}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Desktop Navigation */}
                <div className="hidden md:block">
                  <Navigation 
                    items={navigationItems} 
                    className="text-sm tracking-wider uppercase font-medium"
                  />
                </div>

                {/* CTA Button */}
                <div className="hidden md:block">
                  <Button 
                    variant="outline" 
                    className="border-accent text-accent hover:bg-accent hover:text-white font-medium tracking-wide"
                  >
                    Reserve Table
                  </Button>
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
                <div className="md:hidden py-6 border-t border-secondary mt-6">
                  <div className="space-y-4">
                    <Navigation 
                      items={navigationItems} 
                      variant="vertical" 
                      className="text-base tracking-wider uppercase font-medium" 
                    />
                    <div className="pt-4 border-t border-secondary">
                      <Button 
                        variant="outline" 
                        className="w-full border-accent text-accent hover:bg-accent hover:text-white font-medium tracking-wide"
                      >
                        Reserve Table
                      </Button>
                    </div>
                    
                    {/* Mobile Social Links */}
                    {website.businessInfo.socialLinks && (
                      <div className="flex justify-center space-x-6 pt-4 border-t border-secondary">
                        {Object.entries(website.businessInfo.socialLinks).map(([platform, url]) => (
                          url && socialIcons[platform as keyof typeof socialIcons] && (
                            <a 
                              key={platform}
                              href={url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-muted-foreground hover:text-accent transition-colors"
                            >
                              {socialIcons[platform as keyof typeof socialIcons]}
                            </a>
                          )
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1">
          {children}
        </main>

        {/* Footer */}
        <footer className="bg-primary text-white">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
              {/* Brand */}
              <div className="md:col-span-2">
                <h3 className="text-3xl font-bold mb-4 tracking-wide">
                  {website.businessInfo.name}
                </h3>
                {website.businessInfo.description && (
                  <p className="text-white/80 leading-relaxed mb-6 font-light">
                    {website.businessInfo.description}
                  </p>
                )}
                
                {/* Social Links */}
                {website.businessInfo.socialLinks && (
                  <div className="flex space-x-4">
                    {Object.entries(website.businessInfo.socialLinks).map(([platform, url]) => (
                      url && socialIcons[platform as keyof typeof socialIcons] && (
                        <a 
                          key={platform}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-accent transition-colors"
                        >
                          {socialIcons[platform as keyof typeof socialIcons]}
                        </a>
                      )
                    ))}
                  </div>
                )}
              </div>

              {/* Contact */}
              <div>
                <h4 className="text-lg font-semibold mb-6 text-accent tracking-wide uppercase text-sm">
                  Contact
                </h4>
                <div className="space-y-4 text-sm text-white/80">
                  {website.businessInfo.address && (
                    <div className="flex items-start space-x-2">
                      <MapPin size={16} className="mt-1 flex-shrink-0 text-accent" />
                      <span>{website.businessInfo.address}</span>
                    </div>
                  )}
                  {website.businessInfo.phone && (
                    <div className="flex items-center space-x-2">
                      <Phone size={16} className="text-accent" />
                      <span>{website.businessInfo.phone}</span>
                    </div>
                  )}
                  {website.businessInfo.email && (
                    <div className="flex items-center space-x-2">
                      <Mail size={16} className="text-accent" />
                      <span>{website.businessInfo.email}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Hours */}
              {website.businessInfo.hours && (
                <div>
                  <h4 className="text-lg font-semibold mb-6 text-accent tracking-wide uppercase text-sm">
                    Hours
                  </h4>
                  <div className="space-y-2 text-sm text-white/80">
                    {Object.entries(website.businessInfo.hours).map(([day, hours]) => (
                      hours && (
                        <div key={day} className="flex justify-between">
                          <span className="capitalize font-medium">{day.slice(0, 3)}</span>
                          <span>{hours.open} - {hours.close}</span>
                        </div>
                      )
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Copyright */}
            <div className="mt-12 pt-8 border-t border-white/10 text-center">
              <p className="text-white/60 text-sm font-light tracking-wide">
                &copy; 2024 {website.businessInfo.name}. All rights reserved.
              </p>
              <div className="flex justify-center items-center mt-2 space-x-2">
                <div className="w-8 h-px bg-accent"></div>
                <p className="text-white/40 text-xs tracking-widest uppercase">Powered by MenuSaaS</p>
                <div className="w-8 h-px bg-accent"></div>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}