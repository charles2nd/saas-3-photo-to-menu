# Restaurant Website Template System

A comprehensive website template system for generating restaurant websites from menu data, built with React, Next.js, and Tailwind CSS.

## 🚀 Features

- **3 Beautiful Templates**: Modern, Classic, and Elegant designs
- **Fully Responsive**: Mobile-first approach with perfect mobile/tablet/desktop views
- **Template Customization**: Colors, fonts, layouts, and features
- **Live Preview System**: Real-time preview with device simulation
- **SEO Optimized**: Meta tags, structured data, and social sharing
- **Dynamic Content**: Automatically populated from Convex menu data
- **Loading States**: Smooth loading animations and error handling
- **Static Export Ready**: Can generate static websites for deployment

## 📁 Directory Structure

```
templates/
├── modern/          # Modern template with clean design
├── classic/         # Traditional template with heritage styling
├── elegant/         # Luxury template for fine dining
└── index.ts         # Template registry

components/
├── templates/
│   ├── template-selector.tsx    # Template selection UI
│   ├── template-preview.tsx     # Full-screen preview modal
│   └── theme-customizer.tsx     # Theme customization panel
├── website-generator/
│   ├── website-builder.tsx      # Main builder workflow
│   └── website-renderer.tsx     # Template rendering engine
└── ui/
    ├── menu-item-card.tsx       # Reusable menu item component
    ├── navigation.tsx           # Navigation component
    ├── section.tsx             # Layout section wrapper
    └── seo-head.tsx            # SEO meta tags component

lib/
└── template-types.ts           # TypeScript interfaces
```

## 🎨 Available Templates

### 1. Modern Template
- **Style**: Clean, contemporary design with bold typography
- **Best for**: Upscale restaurants, trendy eateries
- **Features**: Hero sections, grid layouts, search & filters
- **Colors**: Blue primary (#2563eb), modern grays
- **Typography**: Inter font family

### 2. Classic Template  
- **Style**: Traditional design with warm, heritage styling
- **Best for**: Established restaurants, family dining
- **Features**: Decorative elements, serif fonts, contact bar
- **Colors**: Warm browns (#8b5a3c), cream backgrounds
- **Typography**: Georgia serif font

### 3. Elegant Template
- **Style**: Sophisticated luxury design with refined aesthetics
- **Best for**: Fine dining, upscale venues
- **Features**: Gradient backgrounds, premium styling, social integration
- **Colors**: Dark primaries (#1a1a1a), gold accents (#c9a96e)
- **Typography**: Playfair Display serif

## 🔧 Key Components

### TemplateSelector
Interactive template selection with:
- Template previews and descriptions
- Feature comparison
- Category filtering
- Live preview options

### ThemeCustomizer
Comprehensive customization panel:
- Color picker with presets
- Font selection from curated list
- Layout options (header styles, menu layouts)
- Feature toggles (search, filters, cart)

### WebsiteRenderer
Template rendering engine with:
- Dynamic template loading
- Error boundary protection
- Loading state management
- Responsive preview modes

### TemplatePreview
Full-screen preview system:
- Device size simulation (desktop/tablet/mobile)
- Page navigation (home/menu/about/contact)
- Keyboard shortcuts
- External link options

## 📄 Template Pages

Each template includes 4 essential pages:

### Home Page
- Hero section with restaurant branding
- Featured menu items
- Business information and hours
- Call-to-action buttons
- Contact details

### Menu Page
- Categorized menu display
- Search and filter functionality
- Item details with dietary info
- Pricing display (if enabled)
- Responsive grid/list layouts

### About Page  
- Restaurant story and heritage
- Values and philosophy
- Team information
- Timeline/milestones
- Photo galleries

### Contact Page
- Contact form with validation
- Business hours display
- Location map integration
- Social media links
- Special dining notes

## 🎯 Usage Example

```tsx
import { WebsiteBuilder } from '@/components/website-generator/website-builder';
import { TemplateData } from '@/lib/template-types';

function RestaurantWebsiteBuilder({ menuData }: { menuData: TemplateData }) {
  const handleSave = async (config) => {
    // Save to Convex database
    const websiteId = await api.websites.create(config);
    return websiteId;
  };

  const handlePublish = async (websiteId: string) => {
    // Publish website
    await api.websites.publish({ websiteId });
  };

  return (
    <WebsiteBuilder 
      menuData={menuData}
      onSave={handleSave}
      onPublish={handlePublish}
    />
  );
}
```

## 🗄️ Data Structure

The system works with Convex data structures:

```typescript
interface TemplateData {
  website: Doc<"websites">;     // Website configuration
  menu: Doc<"menus">;          // Menu metadata
  categories: Doc<"menuCategories">[];  // Menu categories
  items: Doc<"menuItems">[];   // Menu items
}
```

## 🎨 Customization Options

```typescript
interface CustomizationOptions {
  colors: {
    primary: string;      // Main brand color
    secondary: string;    // Background accents
    accent: string;       // Highlight color
    background: string;   // Page background
    text: string;         // Text color
  };
  fonts: {
    heading: string;      // Headers and titles
    body: string;         // Body text
  };
  layout: {
    headerStyle: 'minimal' | 'centered' | 'split';
    menuLayout: 'grid' | 'list' | 'cards';
    showSearch: boolean;
    showFilters: boolean;
    showCart: boolean;
  };
}
```

## 🔍 SEO Features

Each template includes comprehensive SEO optimization:

- **Meta Tags**: Title, description, keywords
- **Open Graph**: Social media sharing optimization
- **Structured Data**: Restaurant schema markup
- **Canonical URLs**: Prevent duplicate content
- **Mobile Optimization**: Responsive design principles

## 📱 Responsive Design

All templates follow mobile-first principles:

- **Mobile (375px+)**: Single column layouts, touch-friendly buttons
- **Tablet (768px+)**: Two-column layouts, expanded navigation
- **Desktop (1024px+)**: Full layouts, hover states, expanded content

## 🚀 Getting Started

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Import Template System**:
   ```tsx
   import { WebsiteBuilder } from '@/components/website-generator/website-builder';
   import { templateRegistry } from '@/templates';
   ```

3. **Prepare Menu Data**:
   Ensure you have menu data in the correct Convex format.

4. **Render Builder**:
   Use the WebsiteBuilder component in your app.

## 🔧 Customization

### Adding New Templates
1. Create new template folder in `/templates/`
2. Implement required page components
3. Add template configuration
4. Register in template registry

### Extending Customization Options
1. Update `CustomizationOptions` interface
2. Add controls to `ThemeCustomizer`
3. Implement styling in template components

### Adding New Page Types
1. Define new page type in template interfaces
2. Implement page components in each template
3. Update website renderer and preview system

## 🎯 Future Enhancements

- [ ] Animation and transition customization
- [ ] Advanced layout builder (drag & drop)
- [ ] Multi-language support
- [ ] A/B testing capabilities
- [ ] Advanced analytics integration
- [ ] Custom CSS injection
- [ ] White-label options

---

This template system provides a solid foundation for generating beautiful, responsive restaurant websites that can be easily customized and deployed. The modular architecture makes it easy to extend with new templates and features as needed.