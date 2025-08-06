import React, { useState, useMemo } from 'react';
import { Search, Filter, Grid, List } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { Section } from '../../components/ui/section';
import { MenuItemCard } from '../../components/ui/menu-item-card';
import { TemplateProps } from '../../lib/template-types';
import { ModernLayout } from './layout';
import { cn } from '../../lib/utils';

export function ModernMenuPage({ data, currentPage }: TemplateProps) {
  const { website, menu, categories, items } = data;
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);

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
              name: 'Other Items',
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

  return (
    <ModernLayout data={data} currentPage={currentPage}>
      {/* Header */}
      <Section variant="content" className="border-b">
        <div className="text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Our Menu</h1>
          {menu.description && (
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              {menu.description}
            </p>
          )}
        </div>
      </Section>

      {/* Search and Filters */}
      {(website.customization.layout.showSearch || website.customization.layout.showFilters) && (
        <Section variant="content" className="border-b bg-muted/20">
          <div className="max-w-4xl mx-auto">
            <div className="flex flex-col lg:flex-row gap-4 items-center">
              {/* Search */}
              {website.customization.layout.showSearch && (
                <div className="relative flex-1 w-full lg:max-w-sm">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <Input
                    placeholder="Search menu items..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              )}

              <div className="flex items-center gap-4">
                {/* Category Filter */}
                {website.customization.layout.showFilters && allCategories.length > 1 && (
                  <>
                    <Button
                      variant="outline"
                      onClick={() => setShowFilters(!showFilters)}
                      className="lg:hidden"
                    >
                      <Filter className="w-4 h-4 mr-2" />
                      Filters
                    </Button>

                    <div className="hidden lg:flex items-center gap-2">
                      <Button
                        variant={selectedCategory === null ? "default" : "outline"}
                        onClick={() => setSelectedCategory(null)}
                        size="sm"
                      >
                        All
                      </Button>
                      {allCategories.map((category) => (
                        <Button
                          key={category._id}
                          variant={selectedCategory === category._id ? "default" : "outline"}
                          onClick={() => setSelectedCategory(category._id)}
                          size="sm"
                        >
                          {category.name}
                        </Button>
                      ))}
                    </div>
                  </>
                )}

                {/* View Mode Toggle */}
                <div className="flex items-center border rounded-lg p-1">
                  <Button
                    variant={viewMode === 'grid' ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setViewMode('grid')}
                    className="w-8 h-8 p-0"
                  >
                    <Grid className="w-4 h-4" />
                  </Button>
                  <Button
                    variant={viewMode === 'list' ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setViewMode('list')}
                    className="w-8 h-8 p-0"
                  >
                    <List className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Mobile Filters */}
            {showFilters && (
              <div className="lg:hidden mt-4 p-4 bg-background rounded-lg border">
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant={selectedCategory === null ? "default" : "outline"}
                    onClick={() => setSelectedCategory(null)}
                    size="sm"
                  >
                    All
                  </Button>
                  {allCategories.map((category) => (
                    <Button
                      key={category._id}
                      variant={selectedCategory === category._id ? "default" : "outline"}
                      onClick={() => setSelectedCategory(category._id)}
                      size="sm"
                    >
                      {category.name}
                    </Button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Section>
      )}

      {/* Menu Content */}
      <Section variant="content">
        {filteredData.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-xl text-muted-foreground">
              {searchTerm || selectedCategory 
                ? "No items found matching your criteria." 
                : "No menu items available."}
            </p>
            {(searchTerm || selectedCategory) && (
              <Button 
                variant="outline" 
                onClick={() => {
                  setSearchTerm('');
                  setSelectedCategory(null);
                }}
                className="mt-4"
              >
                Clear Filters
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-16">
            {filteredData.map(({ category, items }) => (
              <div key={category._id}>
                {/* Category Header */}
                <div className="mb-8">
                  <h2 className="text-3xl font-bold mb-2">{category.name}</h2>
                  {category.description && (
                    <p className="text-muted-foreground text-lg">{category.description}</p>
                  )}
                </div>

                {/* Items Grid/List */}
                <div className={cn(
                  viewMode === 'grid' 
                    ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                    : "space-y-6"
                )}>
                  {viewMode === 'list' ? (
                    <Card>
                      <CardContent className="p-6">
                        {items.map((item) => (
                          <MenuItemCard
                            key={item._id}
                            item={item}
                            layout="list"
                            showImage={false}
                            showDescription={menu.settings.showDescriptions}
                            showPrice={menu.settings.showPrices}
                            showDietaryInfo={true}
                          />
                        ))}
                      </CardContent>
                    </Card>
                  ) : (
                    items.map((item) => (
                      <MenuItemCard
                        key={item._id}
                        item={item}
                        layout="card"
                        showImage={menu.settings.showImages}
                        showDescription={menu.settings.showDescriptions}
                        showPrice={menu.settings.showPrices}
                        showDietaryInfo={true}
                      />
                    ))
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Section>
    </ModernLayout>
  );
}