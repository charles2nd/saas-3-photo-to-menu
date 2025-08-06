import React, { useState } from 'react';
import { Menu, X, Phone, Mail, MapPin } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Navigation } from '../../components/ui/navigation';
import { SEOHead } from '../../components/ui/seo-head';
import { TemplateData, CustomizationOptions } from '../../lib/template-types';
import { cn } from '../../lib/utils';

interface ModernLayoutProps {
  children: React.ReactNode;
  data: TemplateData;
  currentPage: 'home' | 'menu' | 'about' | 'contact';
  customization?: CustomizationOptions;
}

export function ModernLayout({ children, data, currentPage, customization }: ModernLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  const { website } = data;
  const colors = customization?.colors || {
    primary: '#2563eb',
    secondary: '#64748b',
    accent: '#f59e0b',
    background: '#ffffff',
    text: '#1f2937'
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
          '--foreground': colors.text
        } as React.CSSProperties}
      >
        {/* Header */}
        <header className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-4">
              {/* Logo */}
              <div className="flex items-center space-x-2">
                {website.customization.logo ? (
                  <img 
                    src={website.customization.logo} 
                    alt={website.businessInfo.name}
                    className="h-8 w-auto"
                  />
                ) : (
                  <div className="h-8 w-8 bg-primary rounded-lg flex items-center justify-center">
                    <span className="text-white font-bold text-sm">
                      {website.businessInfo.name.charAt(0)}
                    </span>
                  </div>
                )}
                <span className="text-xl font-bold text-foreground">
                  {website.businessInfo.name}
                </span>
              </div>

              {/* Desktop Navigation */}
              <div className="hidden md:block">
                <Navigation items={navigationItems} />
              </div>

              {/* Mobile menu button */}
              <div className="md:hidden">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                >
                  {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
                </Button>
              </div>
            </div>

            {/* Mobile Navigation */}
            {mobileMenuOpen && (
              <div className="md:hidden py-4 border-t">
                <Navigation items={navigationItems} variant="vertical" />
              </div>
            )}
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1">
          {children}
        </main>

        {/* Footer */}
        <footer className="bg-muted/30 border-t">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {/* Business Info */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">{website.businessInfo.name}</h3>
                {website.businessInfo.description && (
                  <p className="text-sm text-muted-foreground">
                    {website.businessInfo.description}
                  </p>
                )}
              </div>

              {/* Contact Info */}
              <div className="space-y-3">
                <h4 className="font-semibold">Contact</h4>
                {website.businessInfo.address && (
                  <div className="flex items-start space-x-2 text-sm">
                    <MapPin size={16} className="mt-0.5 flex-shrink-0" />
                    <span>{website.businessInfo.address}</span>
                  </div>
                )}
                {website.businessInfo.phone && (
                  <div className="flex items-center space-x-2 text-sm">
                    <Phone size={16} />
                    <span>{website.businessInfo.phone}</span>
                  </div>
                )}
                {website.businessInfo.email && (
                  <div className="flex items-center space-x-2 text-sm">
                    <Mail size={16} />
                    <span>{website.businessInfo.email}</span>
                  </div>
                )}
              </div>

              {/* Hours */}
              {website.businessInfo.hours && (
                <div className="space-y-3">
                  <h4 className="font-semibold">Hours</h4>
                  <div className="space-y-1 text-sm">
                    {Object.entries(website.businessInfo.hours).map(([day, hours]) => (
                      hours && (
                        <div key={day} className="flex justify-between">
                          <span className="capitalize">{day}:</span>
                          <span>{hours.open} - {hours.close}</span>
                        </div>
                      )
                    ))}
                  </div>
                </div>
              )}

              {/* Social Links */}
              {website.businessInfo.socialLinks && (
                <div className="space-y-3">
                  <h4 className="font-semibold">Follow Us</h4>
                  <div className="space-y-2">
                    {Object.entries(website.businessInfo.socialLinks).map(([platform, url]) => (
                      url && (
                        <a 
                          key={platform}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block text-sm text-muted-foreground hover:text-primary transition-colors capitalize"
                        >
                          {platform}
                        </a>
                      )
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-8 pt-8 border-t text-center text-sm text-muted-foreground">
              <p>&copy; 2024 {website.businessInfo.name}. All rights reserved.</p>
              <p className="mt-1">Powered by MenuSaaS</p>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}