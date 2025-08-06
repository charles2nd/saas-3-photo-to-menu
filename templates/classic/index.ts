import { ClassicHomePage } from './home';
import { ClassicMenuPage } from './menu';
import { ClassicAboutPage } from './about';
import { ClassicContactPage } from './contact';
import { TemplateConfig } from '../../lib/template-types';

export const ClassicTemplate = {
  HomePage: ClassicHomePage,
  MenuPage: ClassicMenuPage,
  AboutPage: ClassicAboutPage,
  ContactPage: ClassicContactPage
};

export const classicTemplateConfig: TemplateConfig = {
  name: 'classic',
  displayName: 'Classic Heritage',
  description: 'A timeless design with traditional typography and warm colors. Perfect for established restaurants with a rich history and classic cuisine.',
  category: 'classic',
  previewImage: '/templates/classic/preview.jpg',
  features: [
    'Traditional Design',
    'Serif Typography',
    'Warm Color Palette',
    'Heritage Styling',
    'Contact Forms',
    'Hours Display',
    'Social Integration',
    'Mobile Responsive'
  ],
  defaultColors: {
    primary: '#8b5a3c',
    secondary: '#f4f1eb',
    accent: '#d4a574',
    background: '#fefdfb',
    text: '#2d1810'
  },
  defaultFonts: {
    heading: 'Georgia, serif',
    body: 'Georgia, serif'
  },
  layoutOptions: {
    supportedHeaderStyles: ['centered', 'split'],
    supportedMenuLayouts: ['list', 'cards'],
    hasSearch: true,
    hasFilters: true,
    hasCart: false,
    isResponsive: true
  }
};

export default ClassicTemplate;