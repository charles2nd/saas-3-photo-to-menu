import { createHash } from 'crypto'
import type { Doc } from '../convex/_generated/dataModel'

export interface SiteGenerationOptions {
  website: Doc<"websites"> & { menu: any; theme: any }
  baseUrl: string
  assetUrl?: string
  enableAnalytics?: boolean
  minify?: boolean
  generateSitemap?: boolean
}

export interface GeneratedSite {
  files: {
    [path: string]: {
      content: string
      size: number
      hash: string
      mimeType: string
    }
  }
  metadata: {
    totalSize: number
    fileCount: number
    buildTime: number
    version: string
    siteMap?: string[]
  }
}

export class StaticSiteGenerator {
  private options: SiteGenerationOptions

  constructor(options: SiteGenerationOptions) {
    this.options = options
  }

  async generateSite(): Promise<GeneratedSite> {
    const startTime = Date.now()
    const { website, theme, menu } = this.options

    try {
      // Generate all site files
      const files: GeneratedSite['files'] = {}

      // Generate HTML pages
      files['index.html'] = this.generateFile(
        await this.generateHomePage(),
        'text/html'
      )

      files['menu.html'] = this.generateFile(
        await this.generateMenuPage(),
        'text/html'
      )

      if (website.businessInfo.address || website.businessInfo.phone) {
        files['contact.html'] = this.generateFile(
          await this.generateContactPage(),
          'text/html'
        )
      }

      files['about.html'] = this.generateFile(
        await this.generateAboutPage(),
        'text/html'
      )

      // Generate CSS
      files['styles/main.css'] = this.generateFile(
        await this.generateMainCSS(),
        'text/css'
      )

      files['styles/responsive.css'] = this.generateFile(
        await this.generateResponsiveCSS(),
        'text/css'
      )

      // Generate JavaScript
      files['scripts/main.js'] = this.generateFile(
        await this.generateMainJS(),
        'application/javascript'
      )

      if (website.customization.layout.showSearch) {
        files['scripts/search.js'] = this.generateFile(
          await this.generateSearchJS(),
          'application/javascript'
        )
      }

      // Generate manifest and meta files
      files['manifest.json'] = this.generateFile(
        JSON.stringify(await this.generateManifest(), null, 2),
        'application/json'
      )

      files['robots.txt'] = this.generateFile(
        this.generateRobotsTxt(),
        'text/plain'
      )

      if (this.options.generateSitemap) {
        files['sitemap.xml'] = this.generateFile(
          await this.generateSitemap(),
          'application/xml'
        )
      }

      // Generate service worker for offline functionality
      files['sw.js'] = this.generateFile(
        await this.generateServiceWorker(),
        'application/javascript'
      )

      // Calculate metadata
      const totalSize = Object.values(files).reduce((sum, file) => sum + file.size, 0)
      const buildTime = Date.now() - startTime

      const siteMap = Object.keys(files)
        .filter(path => path.endsWith('.html'))
        .map(path => path === 'index.html' ? '/' : `/${path.replace('.html', '')}`)

      return {
        files,
        metadata: {
          totalSize,
          fileCount: Object.keys(files).length,
          buildTime,
          version: '1.0.0',
          siteMap: this.options.generateSitemap ? siteMap : undefined,
        }
      }

    } catch (error) {
      throw new Error(`Site generation failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  private generateFile(content: string, mimeType: string) {
    const finalContent = this.options.minify && (mimeType.includes('html') || mimeType.includes('css') || mimeType.includes('javascript'))
      ? this.minifyContent(content, mimeType)
      : content

    return {
      content: finalContent,
      size: Buffer.byteLength(finalContent, 'utf8'),
      hash: createHash('sha256').update(finalContent).digest('hex').substring(0, 16),
      mimeType,
    }
  }

  private async generateHomePage(): Promise<string> {
    const { website, menu } = this.options

    // Get featured items
    const featuredItems = menu.categories
      ?.flatMap((cat: any) => cat.items || [])
      ?.filter((item: any) => item.isSpecial)
      ?.slice(0, 6) || []

    return `<!DOCTYPE html>
<html lang="en">
<head>
  ${await this.generateHTMLHead()}
</head>
<body>
  ${this.generateHeader()}
  
  <main>
    <!-- Hero Section -->
    <section class="hero">
      <div class="hero-content">
        <h1>${website.businessInfo.name}</h1>
        <p class="hero-description">${website.businessInfo.description || 'Delicious food awaits you'}</p>
        <div class="hero-actions">
          <a href="menu.html" class="btn btn-primary">View Menu</a>
          ${website.businessInfo.phone ? `<a href="tel:${website.businessInfo.phone}" class="btn btn-secondary">Order Now</a>` : ''}
        </div>
      </div>
    </section>

    <!-- Featured Items -->
    ${featuredItems.length > 0 ? `
    <section class="featured-items">
      <div class="container">
        <h2>Featured Items</h2>
        <div class="items-grid">
          ${featuredItems.map((item: any) => `
            <div class="item-card featured">
              ${item.imageUrl ? `<img src="${item.imageUrl}" alt="${item.name}" loading="lazy">` : ''}
              <div class="item-content">
                <h3>${item.name}</h3>
                <p class="item-description">${item.description || ''}</p>
                <div class="item-footer">
                  ${item.price ? `<span class="price">$${item.price.toFixed(2)}</span>` : ''}
                  ${this.generateDietaryBadges(item.dietaryInfo)}
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </section>
    ` : ''}

    <!-- Business Info -->
    <section class="business-info">
      <div class="container">
        <div class="info-grid">
          ${website.businessInfo.address ? `
          <div class="info-card">
            <h3>Location</h3>
            <address>${website.businessInfo.address}</address>
          </div>
          ` : ''}
          
          ${website.businessInfo.hours ? `
          <div class="info-card">
            <h3>Hours</h3>
            <div class="hours">
              ${this.generateHoursHTML(website.businessInfo.hours)}
            </div>
          </div>
          ` : ''}
          
          ${website.businessInfo.phone || website.businessInfo.email ? `
          <div class="info-card">
            <h3>Contact</h3>
            ${website.businessInfo.phone ? `<p><a href="tel:${website.businessInfo.phone}">${website.businessInfo.phone}</a></p>` : ''}
            ${website.businessInfo.email ? `<p><a href="mailto:${website.businessInfo.email}">${website.businessInfo.email}</a></p>` : ''}
          </div>
          ` : ''}
        </div>
      </div>
    </section>
  </main>

  ${this.generateFooter()}
  ${await this.generateScripts()}
  ${this.options.enableAnalytics ? this.generateAnalytics() : ''}
</body>
</html>`
  }

  private async generateMenuPage(): Promise<string> {
    const { website, menu } = this.options

    return `<!DOCTYPE html>
<html lang="en">
<head>
  ${await this.generateHTMLHead('Menu')}
</head>
<body>
  ${this.generateHeader()}
  
  <main class="menu-page">
    <div class="container">
      <header class="page-header">
        <h1>Our Menu</h1>
        ${menu.description ? `<p class="page-description">${menu.description}</p>` : ''}
      </header>

      ${website.customization.layout.showSearch ? `
      <div class="menu-controls">
        <div class="search-box">
          <input type="text" id="menu-search" placeholder="Search menu items...">
          <button type="button" id="search-clear">×</button>
        </div>
        ${website.customization.layout.showFilters ? `
        <div class="menu-filters">
          <button class="filter-btn active" data-filter="all">All</button>
          ${this.generateDietaryFilters()}
        </div>
        ` : ''}
      </div>
      ` : ''}

      <div class="menu-content">
        ${menu.categories?.map((category: any) => `
          <section class="menu-category" data-category="${category.name.toLowerCase()}">
            <h2 class="category-title">${category.name}</h2>
            ${category.description ? `<p class="category-description">${category.description}</p>` : ''}
            
            <div class="items-${website.customization.layout.menuLayout}">
              ${category.items?.map((item: any) => `
                <div class="menu-item" data-item-id="${item._id}" ${this.generateItemDataAttributes(item)}>
                  ${item.imageUrl ? `
                  <div class="item-image">
                    <img src="${item.imageUrl}" alt="${item.name}" loading="lazy">
                  </div>
                  ` : ''}
                  
                  <div class="item-details">
                    <div class="item-header">
                      <h3 class="item-name">${item.name}</h3>
                      ${item.price ? `<span class="item-price">$${item.price.toFixed(2)}</span>` : ''}
                    </div>
                    
                    ${item.description ? `<p class="item-description">${item.description}</p>` : ''}
                    
                    <div class="item-meta">
                      ${this.generateDietaryBadges(item.dietaryInfo)}
                      ${item.allergens?.length > 0 ? `
                      <div class="allergens">
                        <small>Contains: ${item.allergens.join(', ')}</small>
                      </div>
                      ` : ''}
                    </div>

                    ${item.variations?.length > 0 ? `
                    <div class="item-variations">
                      <h4>Variations:</h4>
                      ${item.variations.map((variation: any) => `
                        <div class="variation">
                          <span>${variation.name}</span>
                          <span class="variation-price">
                            ${variation.priceModifier >= 0 ? '+' : ''}$${variation.priceModifier.toFixed(2)}
                          </span>
                        </div>
                      `).join('')}
                    </div>
                    ` : ''}
                  </div>
                </div>
              `).join('') || ''}
            </div>
          </section>
        `).join('') || '<p>Menu items will appear here when available.</p>'}
      </div>
    </div>
  </main>

  ${this.generateFooter()}
  ${await this.generateScripts()}
  ${this.options.enableAnalytics ? this.generateAnalytics() : ''}
</body>
</html>`
  }

  private async generateContactPage(): Promise<string> {
    const { website } = this.options

    return `<!DOCTYPE html>
<html lang="en">
<head>
  ${await this.generateHTMLHead('Contact')}
</head>
<body>
  ${this.generateHeader()}
  
  <main class="contact-page">
    <div class="container">
      <header class="page-header">
        <h1>Contact Us</h1>
        <p>We'd love to hear from you</p>
      </header>

      <div class="contact-grid">
        <div class="contact-info">
          ${website.businessInfo.address ? `
          <div class="contact-item">
            <h3>Address</h3>
            <address>${website.businessInfo.address}</address>
          </div>
          ` : ''}

          ${website.businessInfo.phone ? `
          <div class="contact-item">
            <h3>Phone</h3>
            <a href="tel:${website.businessInfo.phone}">${website.businessInfo.phone}</a>
          </div>
          ` : ''}

          ${website.businessInfo.email ? `
          <div class="contact-item">
            <h3>Email</h3>
            <a href="mailto:${website.businessInfo.email}">${website.businessInfo.email}</a>
          </div>
          ` : ''}

          ${website.businessInfo.hours ? `
          <div class="contact-item">
            <h3>Hours</h3>
            <div class="hours">
              ${this.generateHoursHTML(website.businessInfo.hours)}
            </div>
          </div>
          ` : ''}

          ${website.businessInfo.socialLinks ? this.generateSocialLinks(website.businessInfo.socialLinks) : ''}
        </div>

        ${website.businessInfo.address ? `
        <div class="contact-map">
          <!-- Map integration would go here -->
          <div class="map-placeholder">
            <p>Map integration available with premium plans</p>
          </div>
        </div>
        ` : ''}
      </div>
    </div>
  </main>

  ${this.generateFooter()}
  ${await this.generateScripts()}
  ${this.options.enableAnalytics ? this.generateAnalytics() : ''}
</body>
</html>`
  }

  private async generateAboutPage(): Promise<string> {
    const { website } = this.options

    return `<!DOCTYPE html>
<html lang="en">
<head>
  ${await this.generateHTMLHead('About')}
</head>
<body>
  ${this.generateHeader()}
  
  <main class="about-page">
    <div class="container">
      <header class="page-header">
        <h1>About ${website.businessInfo.name}</h1>
      </header>

      <div class="about-content">
        ${website.businessInfo.description ? `
        <section class="about-description">
          <p>${website.businessInfo.description}</p>
        </section>
        ` : ''}

        <section class="about-details">
          <div class="detail-grid">
            ${website.menu?.cuisine ? `
            <div class="detail-item">
              <h3>Cuisine</h3>
              <p>${website.menu.cuisine}</p>
            </div>
            ` : ''}

            ${website.menu?.priceRange ? `
            <div class="detail-item">
              <h3>Price Range</h3>
              <p>${website.menu.priceRange}</p>
            </div>
            ` : ''}

            ${website.businessInfo.hours ? `
            <div class="detail-item">
              <h3>Operating Hours</h3>
              <div class="hours">
                ${this.generateHoursHTML(website.businessInfo.hours)}
              </div>
            </div>
            ` : ''}
          </div>
        </section>
      </div>
    </div>
  </main>

  ${this.generateFooter()}
  ${await this.generateScripts()}
  ${this.options.enableAnalytics ? this.generateAnalytics() : ''}
</body>
</html>`
  }

  private async generateHTMLHead(pageTitle?: string): Promise<string> {
    const { website } = this.options
    const title = pageTitle ? `${pageTitle} - ${website.seo.title}` : website.seo.title

    return `<meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <meta name="description" content="${website.seo.description}">
  <meta name="keywords" content="${website.seo.keywords.join(', ')}">
  
  <!-- Open Graph / Facebook -->
  <meta property="og:type" content="website">
  <meta property="og:url" content="${this.options.baseUrl}">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${website.seo.description}">
  ${website.seo.ogImage ? `<meta property="og:image" content="${website.seo.ogImage}">` : ''}

  <!-- Twitter -->
  <meta property="twitter:card" content="summary_large_image">
  <meta property="twitter:url" content="${this.options.baseUrl}">
  <meta property="twitter:title" content="${title}">
  <meta property="twitter:description" content="${website.seo.description}">
  ${website.seo.ogImage ? `<meta property="twitter:image" content="${website.seo.ogImage}">` : ''}

  <!-- Favicon -->
  ${website.customization.favicon ? `<link rel="icon" type="image/x-icon" href="${website.customization.favicon}">` : ''}
  
  <!-- Stylesheets -->
  <link rel="stylesheet" href="styles/main.css">
  <link rel="stylesheet" href="styles/responsive.css">
  
  <!-- Manifest -->
  <link rel="manifest" href="manifest.json">
  
  <!-- Theme Color -->
  <meta name="theme-color" content="${website.customization.colors.primary}">
  
  <!-- Fonts -->
  ${this.generateFontLinks()}
  
  <!-- Preload critical resources -->
  <link rel="preload" href="styles/main.css" as="style">
  <link rel="preload" href="scripts/main.js" as="script">`
  }

  private generateHeader(): string {
    const { website } = this.options

    return `<header class="main-header header-${website.customization.layout.headerStyle}">
    <div class="container">
      <div class="header-content">
        ${website.customization.logo ? `
        <div class="logo">
          <img src="${website.customization.logo}" alt="${website.businessInfo.name}" height="40">
        </div>
        ` : `
        <div class="logo">
          <h1>${website.businessInfo.name}</h1>
        </div>
        `}

        <nav class="main-nav">
          <ul>
            <li><a href="index.html" class="nav-link">Home</a></li>
            <li><a href="menu.html" class="nav-link">Menu</a></li>
            <li><a href="about.html" class="nav-link">About</a></li>
            ${website.businessInfo.address || website.businessInfo.phone ? `<li><a href="contact.html" class="nav-link">Contact</a></li>` : ''}
          </ul>
        </nav>

        <button class="mobile-menu-toggle" aria-label="Toggle mobile menu">
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>
    </div>
  </header>`
  }

  private generateFooter(): string {
    const { website } = this.options

    return `<footer class="main-footer">
    <div class="container">
      <div class="footer-content">
        <div class="footer-info">
          <h3>${website.businessInfo.name}</h3>
          ${website.businessInfo.description ? `<p>${website.businessInfo.description}</p>` : ''}
        </div>
        
        ${website.businessInfo.address || website.businessInfo.phone || website.businessInfo.email ? `
        <div class="footer-contact">
          <h4>Contact</h4>
          ${website.businessInfo.address ? `<p>${website.businessInfo.address}</p>` : ''}
          ${website.businessInfo.phone ? `<p><a href="tel:${website.businessInfo.phone}">${website.businessInfo.phone}</a></p>` : ''}
          ${website.businessInfo.email ? `<p><a href="mailto:${website.businessInfo.email}">${website.businessInfo.email}</a></p>` : ''}
        </div>
        ` : ''}

        ${website.businessInfo.socialLinks ? this.generateSocialLinks(website.businessInfo.socialLinks) : ''}
      </div>
      
      <div class="footer-bottom">
        <p>&copy; ${new Date().getFullYear()} ${website.businessInfo.name}. All rights reserved.</p>
        <p class="powered-by">Powered by YourSaaS</p>
      </div>
    </div>
  </footer>`
  }

  // Additional helper methods would continue here...
  // Due to space constraints, I'll include key methods

  private async generateMainCSS(): Promise<string> {
    const { website } = this.options
    const colors = website.customization.colors
    const fonts = website.customization.fonts

    return `/* CSS Custom Properties */
:root {
  --color-primary: ${colors.primary};
  --color-secondary: ${colors.secondary};
  --color-accent: ${colors.accent};
  --color-background: ${colors.background};
  --color-text: ${colors.text};
  --font-heading: ${fonts.heading}, sans-serif;
  --font-body: ${fonts.body}, sans-serif;
  --container-max-width: 1200px;
  --border-radius: 8px;
  --shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  --transition: all 0.3s ease;
}

/* Base Styles */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: var(--font-body);
  line-height: 1.6;
  color: var(--color-text);
  background-color: var(--color-background);
}

.container {
  max-width: var(--container-max-width);
  margin: 0 auto;
  padding: 0 1rem;
}

/* Typography */
h1, h2, h3, h4, h5, h6 {
  font-family: var(--font-heading);
  line-height: 1.2;
  margin-bottom: 1rem;
}

h1 { font-size: 2.5rem; }
h2 { font-size: 2rem; }
h3 { font-size: 1.5rem; }

/* Buttons */
.btn {
  display: inline-block;
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: var(--border-radius);
  text-decoration: none;
  font-weight: 600;
  transition: var(--transition);
  cursor: pointer;
}

.btn-primary {
  background-color: var(--color-primary);
  color: white;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow);
}

/* Header */
.main-header {
  background: white;
  box-shadow: var(--shadow);
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 0;
}

.main-nav ul {
  display: flex;
  list-style: none;
  gap: 2rem;
}

.nav-link {
  text-decoration: none;
  color: var(--color-text);
  font-weight: 500;
  transition: var(--transition);
}

.nav-link:hover {
  color: var(--color-primary);
}

/* Hero Section */
.hero {
  background: linear-gradient(135deg, var(--color-primary), var(--color-secondary));
  color: white;
  text-align: center;
  padding: 4rem 0;
}

.hero-content h1 {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.hero-actions {
  margin-top: 2rem;
  display: flex;
  gap: 1rem;
  justify-content: center;
  flex-wrap: wrap;
}

/* Menu Items */
.menu-category {
  margin-bottom: 3rem;
}

.category-title {
  border-bottom: 2px solid var(--color-primary);
  padding-bottom: 0.5rem;
  margin-bottom: 1.5rem;
}

.items-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
}

.items-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.menu-item {
  background: white;
  border-radius: var(--border-radius);
  box-shadow: var(--shadow);
  padding: 1.5rem;
  transition: var(--transition);
}

.menu-item:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 25px rgba(0, 0, 0, 0.15);
}

.item-header {
  display: flex;
  justify-content: space-between;
  align-items: start;
  margin-bottom: 0.5rem;
}

.item-price {
  font-weight: bold;
  color: var(--color-primary);
  font-size: 1.25rem;
}

.dietary-badges {
  display: flex;
  gap: 0.25rem;
  margin-top: 0.5rem;
}

.dietary-badge {
  background: var(--color-accent);
  color: white;
  padding: 0.25rem 0.5rem;
  border-radius: 12px;
  font-size: 0.75rem;
  text-transform: uppercase;
}

/* Footer */
.main-footer {
  background: var(--color-text);
  color: white;
  padding: 2rem 0 1rem;
  margin-top: 3rem;
}

.footer-content {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 2rem;
  margin-bottom: 2rem;
}

.footer-bottom {
  border-top: 1px solid rgba(255, 255, 255, 0.2);
  padding-top: 1rem;
  text-align: center;
}

/* Responsive Design */
@media (max-width: 768px) {
  .hero-content h1 {
    font-size: 2rem;
  }
  
  .items-grid {
    grid-template-columns: 1fr;
  }
  
  .header-content {
    flex-direction: column;
    gap: 1rem;
  }
  
  .main-nav ul {
    flex-direction: column;
    text-align: center;
  }
}`
  }

  private async generateResponsiveCSS(): Promise<string> {
    return `/* Mobile-first responsive styles */
@media (max-width: 480px) {
  .container {
    padding: 0 0.5rem;
  }
  
  .hero {
    padding: 2rem 0;
  }
  
  .hero-actions {
    flex-direction: column;
    align-items: center;
  }
  
  .btn {
    width: 100%;
    max-width: 250px;
  }
}

@media (min-width: 768px) {
  .main-nav {
    display: block !important;
  }
  
  .mobile-menu-toggle {
    display: none;
  }
}

@media (max-width: 767px) {
  .mobile-menu-toggle {
    display: flex;
    flex-direction: column;
    background: none;
    border: none;
    cursor: pointer;
    padding: 0.5rem;
  }
  
  .mobile-menu-toggle span {
    width: 25px;
    height: 3px;
    background: var(--color-text);
    margin: 2px 0;
    transition: var(--transition);
  }
  
  .main-nav {
    display: none;
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    background: white;
    box-shadow: var(--shadow);
  }
  
  .main-nav.open {
    display: block;
  }
}`
  }

  private async generateMainJS(): Promise<string> {
    return `// Main JavaScript functionality
document.addEventListener('DOMContentLoaded', function() {
  // Mobile menu toggle
  const mobileToggle = document.querySelector('.mobile-menu-toggle');
  const mainNav = document.querySelector('.main-nav');
  
  if (mobileToggle && mainNav) {
    mobileToggle.addEventListener('click', function() {
      mainNav.classList.toggle('open');
    });
  }

  // Smooth scrolling for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  // Lazy loading for images
  if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          img.src = img.dataset.src || img.src;
          img.classList.remove('lazy');
          observer.unobserve(img);
        }
      });
    });

    document.querySelectorAll('img[loading="lazy"]').forEach(img => {
      imageObserver.observe(img);
    });
  }

  // Service worker registration
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(console.error);
  }
});`
  }

  private async generateSearchJS(): Promise<string> {
    return `// Menu search functionality
document.addEventListener('DOMContentLoaded', function() {
  const searchInput = document.getElementById('menu-search');
  const clearButton = document.getElementById('search-clear');
  const menuItems = document.querySelectorAll('.menu-item');
  
  if (searchInput) {
    searchInput.addEventListener('input', function() {
      const query = this.value.toLowerCase().trim();
      
      menuItems.forEach(item => {
        const itemName = item.querySelector('.item-name')?.textContent.toLowerCase() || '';
        const itemDescription = item.querySelector('.item-description')?.textContent.toLowerCase() || '';
        
        if (itemName.includes(query) || itemDescription.includes(query)) {
          item.style.display = '';
        } else {
          item.style.display = 'none';
        }
      });
      
      clearButton.style.display = query ? 'block' : 'none';
    });
  }
  
  if (clearButton) {
    clearButton.addEventListener('click', function() {
      searchInput.value = '';
      searchInput.dispatchEvent(new Event('input'));
    });
  }
});`
  }

  private async generateServiceWorker(): Promise<string> {
    return `// Service Worker for offline functionality
const CACHE_NAME = 'restaurant-menu-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/menu.html',
  '/about.html',
  '/contact.html',
  '/styles/main.css',
  '/styles/responsive.css',
  '/scripts/main.js',
  '/manifest.json'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(urlsToCache))
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        if (response) {
          return response;
        }
        return fetch(event.request);
      })
  );
});`
  }

  // Helper methods
  private generateDietaryBadges(dietaryInfo: string[] = []): string {
    if (!dietaryInfo.length) return ''
    
    return `<div class="dietary-badges">
      ${dietaryInfo.map(diet => 
        `<span class="dietary-badge dietary-${diet}">${diet}</span>`
      ).join('')}
    </div>`
  }

  private generateHoursHTML(hours: any): string {
    const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
    const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    
    return days.map((day, index) => {
      const dayHours = hours[day]
      return `<div class="hours-day">
        <span class="day">${dayNames[index]}</span>
        <span class="time">${dayHours ? `${dayHours.open} - ${dayHours.close}` : 'Closed'}</span>
      </div>`
    }).join('')
  }

  private generateSocialLinks(socialLinks: any): string {
    const links = []
    if (socialLinks.facebook) links.push(`<a href="${socialLinks.facebook}" target="_blank">Facebook</a>`)
    if (socialLinks.instagram) links.push(`<a href="${socialLinks.instagram}" target="_blank">Instagram</a>`)
    if (socialLinks.twitter) links.push(`<a href="${socialLinks.twitter}" target="_blank">Twitter</a>`)
    if (socialLinks.tiktok) links.push(`<a href="${socialLinks.tiktok}" target="_blank">TikTok</a>`)
    
    return links.length ? `<div class="social-links">${links.join(' ')}</div>` : ''
  }

  private generateItemDataAttributes(item: any): string {
    const attrs = []
    if (item.dietaryInfo?.length) {
      attrs.push(`data-dietary="${item.dietaryInfo.join(',')}"`)
    }
    if (item.allergens?.length) {
      attrs.push(`data-allergens="${item.allergens.join(',')}"`)
    }
    return attrs.join(' ')
  }

  private generateDietaryFilters(): string {
    return `
      <button class="filter-btn" data-filter="vegetarian">Vegetarian</button>
      <button class="filter-btn" data-filter="vegan">Vegan</button>
      <button class="filter-btn" data-filter="gluten-free">Gluten-Free</button>
    `
  }

  private generateFontLinks(): string {
    const { fonts } = this.options.website.customization
    const googleFonts = []
    
    if (fonts.heading.includes('Google:')) {
      googleFonts.push(fonts.heading.replace('Google:', ''))
    }
    if (fonts.body.includes('Google:')) {
      googleFonts.push(fonts.body.replace('Google:', ''))
    }
    
    return googleFonts.length 
      ? `<link href="https://fonts.googleapis.com/css2?${googleFonts.map(font => `family=${font.replace(' ', '+')}`).join('&')}&display=swap" rel="stylesheet">`
      : ''
  }

  private async generateManifest(): Promise<any> {
    const { website } = this.options
    
    return {
      name: website.businessInfo.name,
      short_name: website.businessInfo.name,
      description: website.businessInfo.description || website.seo.description,
      start_url: '/',
      display: 'standalone',
      background_color: website.customization.colors.background,
      theme_color: website.customization.colors.primary,
      icons: website.customization.favicon ? [{
        src: website.customization.favicon,
        sizes: '192x192',
        type: 'image/png'
      }] : []
    }
  }

  private generateRobotsTxt(): string {
    return `User-agent: *
Allow: /

Sitemap: ${this.options.baseUrl}/sitemap.xml`
  }

  private async generateSitemap(): Promise<string> {
    const { baseUrl } = this.options
    const now = new Date().toISOString()
    
    return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${baseUrl}/</loc>
    <lastmod>${now}</lastmod>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${baseUrl}/menu</loc>
    <lastmod>${now}</lastmod>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>${baseUrl}/about</loc>
    <lastmod>${now}</lastmod>
    <priority>0.7</priority>
  </url>
  <url>
    <loc>${baseUrl}/contact</loc>
    <lastmod>${now}</lastmod>
    <priority>0.6</priority>
  </url>
</urlset>`
  }

  private generateAnalytics(): string {
    const { website } = this.options
    let analyticsCode = ''
    
    if (website.analytics.googleAnalyticsId) {
      analyticsCode += `
      <!-- Google Analytics -->
      <script async src="https://www.googletagmanager.com/gtag/js?id=${website.analytics.googleAnalyticsId}"></script>
      <script>
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('js', new Date());
        gtag('config', '${website.analytics.googleAnalyticsId}');
      </script>`
    }
    
    if (website.analytics.facebookPixelId) {
      analyticsCode += `
      <!-- Facebook Pixel -->
      <script>
        !function(f,b,e,v,n,t,s)
        {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
        n.callMethod.apply(n,arguments):n.queue.push(arguments)};
        if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
        n.queue=[];t=b.createElement(e);t.async=!0;
        t.src=v;s=b.getElementsByTagName(e)[0];
        s.parentNode.insertBefore(t,s)}(window, document,'script',
        'https://connect.facebook.net/en_US/fbevents.js');
        fbq('init', '${website.analytics.facebookPixelId}');
        fbq('track', 'PageView');
      </script>`
    }
    
    return analyticsCode
  }

  private async generateScripts(): Promise<string> {
    return `<script src="scripts/main.js"></script>
    ${this.options.website.customization.layout.showSearch ? '<script src="scripts/search.js"></script>' : ''}`
  }

  private minifyContent(content: string, mimeType: string): string {
    // Basic minification - in production, use proper minifiers
    if (mimeType.includes('html')) {
      return content
        .replace(/\s+/g, ' ')
        .replace(/>\s+</g, '><')
        .trim()
    }
    
    if (mimeType.includes('css')) {
      return content
        .replace(/\s+/g, ' ')
        .replace(/;\s*}/g, '}')
        .replace(/\s*{\s*/g, '{')
        .replace(/;\s*/g, ';')
        .trim()
    }
    
    if (mimeType.includes('javascript')) {
      return content
        .replace(/\s+/g, ' ')
        .replace(/;\s*}/g, ';}')
        .trim()
    }
    
    return content
  }
}

// Export utility functions
export async function generateStaticSite(options: SiteGenerationOptions): Promise<GeneratedSite> {
  const generator = new StaticSiteGenerator(options)
  return await generator.generateSite()
}

export function calculateSiteMetrics(site: GeneratedSite) {
  const totalSize = site.metadata.totalSize
  const sizeBreakdown = {
    html: 0,
    css: 0,
    js: 0,
    other: 0
  }

  Object.entries(site.files).forEach(([path, file]) => {
    if (path.endsWith('.html')) sizeBreakdown.html += file.size
    else if (path.endsWith('.css')) sizeBreakdown.css += file.size
    else if (path.endsWith('.js')) sizeBreakdown.js += file.size
    else sizeBreakdown.other += file.size
  })

  return {
    totalSizeKB: Math.round(totalSize / 1024),
    htmlSizeKB: Math.round(sizeBreakdown.html / 1024),
    cssSizeKB: Math.round(sizeBreakdown.css / 1024),
    jsSizeKB: Math.round(sizeBreakdown.js / 1024),
    imagesSizeKB: Math.round(sizeBreakdown.other / 1024),
    fileCount: site.metadata.fileCount,
    buildTime: site.metadata.buildTime,
  }
}