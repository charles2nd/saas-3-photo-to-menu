import { ElegantHomePage } from './home';
import { TemplateConfig } from '../../lib/template-types';

// For now, just export the home page until we complete the full template
export const ElegantTemplate = {
  HomePage: ElegantHomePage,
  MenuPage: ElegantHomePage, // Placeholder
  AboutPage: ElegantHomePage, // Placeholder  
  ContactPage: ElegantHomePage // Placeholder
};

export const elegantTemplateConfig: TemplateConfig = {
  name: 'elegant',
  displayName: 'Elegant Luxury',
  description: 'A sophisticated design with luxurious aesthetics and refined typography. Perfect for fine dining establishments and upscale venues.',
  category: 'elegant',
  previewImage: '/templates/elegant/preview.jpg',
  features: [
    'Luxury Design',
    'Premium Typography',
    'Sophisticated Layout',
    'Elegant Animations',
    'Full-Screen Hero',
    'Social Integration',
    'SEO Optimized',
    'Mobile Responsive'
  ],
  defaultColors: {
    primary: '#1a1a1a',
    secondary: '#f8f8f8',
    accent: '#c9a96e',
    background: '#ffffff',
    text: '#2c2c2c'
  },
  defaultFonts: {
    heading: 'Playfair Display, serif',
    body: 'Source Sans Pro, sans-serif'
  },
  layoutOptions: {
    supportedHeaderStyles: ['minimal', 'centered'],
    supportedMenuLayouts: ['grid', 'cards'],
    hasSearch: true,
    hasFilters: true,
    hasCart: true,
    isResponsive: true
  }
};

export default ElegantTemplate;