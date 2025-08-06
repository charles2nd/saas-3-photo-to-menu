import { ModernHomePage } from './home';
import { ModernMenuPage } from './menu';
import { ModernAboutPage } from './about';
import { ModernContactPage } from './contact';
import { TemplateConfig } from '../../lib/template-types';

export const ModernTemplate = {
  HomePage: ModernHomePage,
  MenuPage: ModernMenuPage,
  AboutPage: ModernAboutPage,
  ContactPage: ModernContactPage
};

export const modernTemplateConfig: TemplateConfig = {
  name: 'modern',
  displayName: 'Modern',
  description: 'A clean, contemporary design with bold typography and modern aesthetics. Perfect for upscale restaurants and trendy eateries.',
  category: 'modern',
  previewImage: '/templates/modern/preview.jpg',
  features: [
    'Responsive Design',
    'Hero Section',
    'Featured Items',
    'Search & Filters',
    'Contact Forms',
    'Social Integration',
    'SEO Optimized',
    'Mobile-First'
  ],
  defaultColors: {
    primary: '#2563eb',
    secondary: '#64748b', 
    accent: '#f59e0b',
    background: '#ffffff',
    text: '#1f2937'
  },
  defaultFonts: {
    heading: 'Inter',
    body: 'Inter'
  },
  layoutOptions: {
    supportedHeaderStyles: ['minimal', 'centered', 'split'],
    supportedMenuLayouts: ['grid', 'list', 'cards'],
    hasSearch: true,
    hasFilters: true,
    hasCart: false,
    isResponsive: true
  }
};

export default ModernTemplate;