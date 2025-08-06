import { Doc } from "../convex/_generated/dataModel";

export interface TemplateData {
  website: Doc<"websites">;
  menu: Doc<"menus">;
  categories: Doc<"menuCategories">[];
  items: Doc<"menuItems">[];
}

export interface TemplateProps {
  data: TemplateData;
  currentPage: 'home' | 'menu' | 'about' | 'contact';
}

export interface SEOProps {
  title: string;
  description: string;
  keywords: string[];
  ogImage?: string;
  canonical?: string;
}

export interface BusinessHours {
  [key: string]: { open: string; close: string } | undefined;
}

export interface SocialLinks {
  facebook?: string;
  instagram?: string;
  twitter?: string;
  tiktok?: string;
  website?: string;
}

export interface CustomizationOptions {
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    text: string;
  };
  fonts: {
    heading: string;
    body: string;
  };
  layout: {
    headerStyle: 'minimal' | 'centered' | 'split';
    menuLayout: 'grid' | 'list' | 'cards';
    showSearch: boolean;
    showFilters: boolean;
    showCart: boolean;
  };
}

export interface TemplateConfig {
  name: string;
  displayName: string;
  description: string;
  category: string;
  previewImage: string;
  features: string[];
  defaultColors: CustomizationOptions['colors'];
  defaultFonts: CustomizationOptions['fonts'];
  layoutOptions: {
    supportedHeaderStyles: string[];
    supportedMenuLayouts: string[];
    hasSearch: boolean;
    hasFilters: boolean;
    hasCart: boolean;
    isResponsive: boolean;
  };
}

export interface MenuItemWithCategory extends Doc<"menuItems"> {
  category?: Doc<"menuCategories">;
}