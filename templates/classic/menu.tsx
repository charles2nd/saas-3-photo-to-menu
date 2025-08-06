import React, { useState, useMemo } from 'react';
import { Search, Star } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { Section } from '../../components/ui/section';
import { TemplateProps } from '../../lib/template-types';
import { ClassicLayout } from './layout';
import { cn } from '../../lib/utils';

export function ClassicMenuPage({ data, currentPage }: TemplateProps) {
  const { website, menu, categories, items } = data;
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // Group items by category
  const itemsByCategory = useMemo(() => {
    const grouped = new Map();
    
    // Initialize with categories
    categories.forEach(category => {
      grouped.set(category._id, {
        category,
        items: []
      });
    });

    // Add items to their categories
    items.forEach(item => {
      if (item.categoryId) {
        const categoryData = grouped.get(item.categoryId);
        if (categoryData) {
          categoryData.items.push(item);
        }
      } else {
        // Handle items without category
        if (!grouped.has('uncategorized')) {
          grouped.set('uncategorized', {
            category: { 
              _id: 'uncategorized', 
              name: 'Specialties',
              displayOrder: 999
            },
            items: []
          });
        }
        grouped.get('uncategorized').items.push(item);
      }
    });

    // Sort categories by display order
    return Array.from(grouped.values()).sort((a, b) => 
      (a.category.displayOrder || 0) - (b.category.displayOrder || 0)
    );
  }, [categories, items]);

  // Filter items based on search and category
  const filteredData = useMemo(() => {
    return itemsByCategory.map(({ category, items }) => ({
      category,
      items: items.filter(item => {
        const matchesSearch = !searchTerm || 
          item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (item.description && item.description.toLowerCase().includes(searchTerm.toLowerCase()));
        
        const matchesCategory = !selectedCategory || category._id === selectedCategory;
        
        return matchesSearch && matchesCategory && item.isActive;
      })
    })).filter(({ items }) => items.length > 0);
  }, [itemsByCategory, searchTerm, selectedCategory]);

  const allCategories = categories.filter(cat => 
    items.some(item => item.categoryId === cat._id && item.isActive)
  );

  const formatPrice = (price: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'USD',
    }).format(price);
  };

  return (
    <ClassicLayout data={data} currentPage={currentPage}>
      {/* Header */}
      <Section variant="hero" className="bg-secondary">
        <div className="text-center">
          <div className="mb-6">
            <div className="inline-block p-4 bg-white rounded-full shadow-lg mb-4">
              <Star className="w-12 h-12 text-primary" />
            </div>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-primary mb-4 font-serif">Our Menu</h1>
          {menu.description && (
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto font-serif italic">
              {menu.description}
            </p>
          )}
          <div className="flex justify-center items-center gap-4 text-accent mt-6">
            <div className="w-16 h-0.5 bg-accent"></div>
            <Star className="w-6 h-6" />
            <div className="w-16 h-0.5 bg-accent"></div>
          </div>
        </div>
      </Section>

      {/* Search and Categories */}
      {(website.customization.layout.showSearch || allCategories.length > 1) && (
        <Section variant="content" className="bg-accent/5 border-y-2 border-accent">
          <div className="max-w-4xl mx-auto">
            <div className="flex flex-col lg:flex-row gap-6 items-center">
              {/* Search */}
              {website.customization.layout.showSearch && (
                <div className="relative flex-1 w-full lg:max-w-md">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <Input
                    placeholder="Search our menu..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 border-2 border-accent/20 focus:border-accent"
                  />
                </div>
              )}

              {/* Category Filter */}
              {allCategories.length > 1 && (
                <div className="flex flex-wrap justify-center gap-3">
                  <Button
                    variant={selectedCategory === null ? "default" : "outline"}
                    onClick={() => setSelectedCategory(null)}
                    className={cn(
                      "font-serif",
                      selectedCategory === null 
                        ? "bg-primary hover:bg-primary/90" 
                        : "border-primary text-primary hover:bg-primary hover:text-white"
                    )}
                  >
                    All Dishes
                  </Button>
                  {allCategories.map((category) => (
                    <Button
                      key={category._id}
                      variant={selectedCategory === category._id ? "default" : "outline"}
                      onClick={() => setSelectedCategory(category._id)}
                      className={cn(
                        "font-serif",
                        selectedCategory === category._id 
                          ? "bg-primary hover:bg-primary/90" 
                          : "border-primary text-primary hover:bg-primary hover:text-white"
                      )}
                    >
                      {category.name}
                    </Button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </Section>
      )}

      {/* Menu Content */}
      <Section variant="content" className="bg-background">
        {filteredData.length === 0 ? (
          <div className="text-center py-12">
            <div className="mb-4">
              <Star className="w-16 h-16 text-muted-foreground mx-auto" />
            </div>
            <p className="text-xl text-muted-foreground font-serif">
              {searchTerm || selectedCategory 
                ? "No dishes found matching your selection." 
                : "Our menu is being prepared."}
            </p>
            {(searchTerm || selectedCategory) && (
              <Button 
                variant="outline" 
                onClick={() => {
                  setSearchTerm('');
                  setSelectedCategory(null);
                }}
                className="mt-4 border-primary text-primary hover:bg-primary hover:text-white font-serif"
              >
                View All Dishes
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-16">
            {filteredData.map(({ category, items }) => (
              <div key={category._id}>
                {/* Category Header */}
                <div className="text-center mb-12">
                  <h2 className="text-3xl md:text-4xl font-bold text-primary mb-4 font-serif">
                    {category.name}
                  </h2>
                  {category.description && (
                    <p className="text-muted-foreground text-lg font-serif italic max-w-2xl mx-auto">
                      {category.description}
                    </p>
                  )}
                  <div className="flex justify-center items-center gap-4 text-accent mt-4">
                    <div className="w-12 h-0.5 bg-accent"></div>
                    <Star className="w-5 h-5" />
                    <div className="w-12 h-0.5 bg-accent"></div>
                  </div>
                </div>

                {/* Items */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {items.map((item) => (
                    <Card key={item._id} className="border-2 border-accent/20 hover:border-accent transition-colors">
                      <CardContent className="p-6">
                        <div className="flex justify-between items-start mb-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="text-xl font-bold text-primary font-serif">{item.name}</h3>
                              {item.isSpecial && (
                                <Star className="w-5 h-5 text-accent fill-current" />
                              )}
                            </div>
                            {menu.settings.showDescriptions && item.description && (
                              <p className="text-muted-foreground leading-relaxed font-serif text-sm mb-3">
                                {item.description}
                              </p>
                            )}
                            {item.dietaryInfo.length > 0 && (
                              <div className="flex flex-wrap gap-1 mb-3">
                                {item.dietaryInfo.map((diet) => (
                                  <span 
                                    key={diet} 
                                    className="px-2 py-1 bg-accent/10 text-accent text-xs rounded-full font-medium font-serif"
                                  >
                                    {diet}
                                  </span>
                                ))}
                              </div>
                            )}
                            {item.allergens.length > 0 && (
                              <p className="text-xs text-muted-foreground font-serif">
                                Contains: {item.allergens.join(', ')}
                              </p>
                            )}
                          </div>
                          {menu.settings.showPrices && item.price && (
                            <div className="ml-4 text-right">
                              <span className="text-xl font-bold text-accent font-serif">
                                {formatPrice(item.price, item.currency)}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Decorative Border */}
                        <div className="border-b border-accent/20 mb-3"></div>
                        
                        {item.variations.length > 0 && (
                          <div className="mt-4">
                            <h4 className="font-semibold text-sm text-primary mb-2 font-serif">Variations:</h4>
                            <div className="space-y-1">
                              {item.variations.map((variation, index) => (
                                <div key={index} className="flex justify-between text-sm">
                                  <span className="text-muted-foreground font-serif">{variation.name}</span>
                                  <span className="text-accent font-serif">
                                    {variation.priceModifier > 0 ? '+' : ''}{formatPrice(variation.priceModifier, item.currency)}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </Section>
    </ClassicLayout>
  );
}