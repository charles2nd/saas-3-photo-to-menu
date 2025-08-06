import React, { useState, useEffect } from 'react';
import { Palette, Type, Layout, Save, RotateCcw, Eye } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { CustomizationOptions, TemplateConfig } from '../../lib/template-types';
import { cn } from '../../lib/utils';

interface ThemeCustomizerProps {
  templateConfig: TemplateConfig;
  currentCustomization: CustomizationOptions;
  onCustomizationChange: (customization: CustomizationOptions) => void;
  onPreview?: () => void;
  onSave?: () => void;
  className?: string;
}

const fontOptions = [
  { name: 'Inter', value: 'Inter, sans-serif', category: 'sans-serif' },
  { name: 'Open Sans', value: 'Open Sans, sans-serif', category: 'sans-serif' },
  { name: 'Roboto', value: 'Roboto, sans-serif', category: 'sans-serif' },
  { name: 'Playfair Display', value: 'Playfair Display, serif', category: 'serif' },
  { name: 'Georgia', value: 'Georgia, serif', category: 'serif' },
  { name: 'Times New Roman', value: 'Times New Roman, serif', category: 'serif' },
  { name: 'Montserrat', value: 'Montserrat, sans-serif', category: 'sans-serif' },
  { name: 'Lora', value: 'Lora, serif', category: 'serif' }
];

const colorPresets = [
  {
    name: 'Modern Blue',
    colors: {
      primary: '#2563eb',
      secondary: '#64748b', 
      accent: '#f59e0b',
      background: '#ffffff',
      text: '#1f2937'
    }
  },
  {
    name: 'Classic Warm',
    colors: {
      primary: '#8b5a3c',
      secondary: '#f4f1eb',
      accent: '#d4a574',
      background: '#fefdfb',
      text: '#2d1810'
    }
  },
  {
    name: 'Elegant Dark',
    colors: {
      primary: '#1a1a1a',
      secondary: '#f8f8f8',
      accent: '#c9a96e',
      background: '#ffffff',
      text: '#2c2c2c'
    }
  },
  {
    name: 'Fresh Green',
    colors: {
      primary: '#059669',
      secondary: '#f0fdf4',
      accent: '#f59e0b',
      background: '#ffffff',
      text: '#1f2937'
    }
  },
  {
    name: 'Royal Purple',
    colors: {
      primary: '#7c3aed',
      secondary: '#f3f4f6',
      accent: '#f59e0b',
      background: '#ffffff',
      text: '#1f2937'
    }
  }
];

export function ThemeCustomizer({ 
  templateConfig, 
  currentCustomization, 
  onCustomizationChange,
  onPreview,
  onSave,
  className 
}: ThemeCustomizerProps) {
  const [activeTab, setActiveTab] = useState<'colors' | 'fonts' | 'layout'>('colors');
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    // Check if current customization differs from template defaults
    const isDefault = JSON.stringify(currentCustomization) === JSON.stringify({
      colors: templateConfig.defaultColors,
      fonts: templateConfig.defaultFonts,
      layout: {
        headerStyle: templateConfig.layoutOptions.supportedHeaderStyles[0] as any,
        menuLayout: templateConfig.layoutOptions.supportedMenuLayouts[0] as any,
        showSearch: templateConfig.layoutOptions.hasSearch,
        showFilters: templateConfig.layoutOptions.hasFilters,
        showCart: templateConfig.layoutOptions.hasCart
      }
    });
    setHasChanges(!isDefault);
  }, [currentCustomization, templateConfig]);

  const handleColorChange = (colorKey: keyof CustomizationOptions['colors'], value: string) => {
    onCustomizationChange({
      ...currentCustomization,
      colors: {
        ...currentCustomization.colors,
        [colorKey]: value
      }
    });
  };

  const handleFontChange = (fontKey: keyof CustomizationOptions['fonts'], value: string) => {
    onCustomizationChange({
      ...currentCustomization,
      fonts: {
        ...currentCustomization.fonts,
        [fontKey]: value
      }
    });
  };

  const handleLayoutChange = (layoutKey: keyof CustomizationOptions['layout'], value: any) => {
    onCustomizationChange({
      ...currentCustomization,
      layout: {
        ...currentCustomization.layout,
        [layoutKey]: value
      }
    });
  };

  const applyColorPreset = (preset: typeof colorPresets[0]) => {
    onCustomizationChange({
      ...currentCustomization,
      colors: preset.colors
    });
  };

  const resetToDefaults = () => {
    onCustomizationChange({
      colors: templateConfig.defaultColors,
      fonts: templateConfig.defaultFonts,
      layout: {
        headerStyle: templateConfig.layoutOptions.supportedHeaderStyles[0] as any,
        menuLayout: templateConfig.layoutOptions.supportedMenuLayouts[0] as any,
        showSearch: templateConfig.layoutOptions.hasSearch,
        showFilters: templateConfig.layoutOptions.hasFilters,
        showCart: templateConfig.layoutOptions.hasCart
      }
    });
  };

  const tabs = [
    { id: 'colors', label: 'Colors', icon: Palette },
    { id: 'fonts', label: 'Typography', icon: Type },
    { id: 'layout', label: 'Layout', icon: Layout }
  ];

  return (
    <Card className={cn("h-fit", className)}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Palette className="w-5 h-5" />
          Customize Theme
        </CardTitle>
        <CardDescription>
          Personalize the {templateConfig.displayName} template to match your brand
        </CardDescription>
      </CardHeader>

      <CardContent>
        {/* Tab Navigation */}
        <div className="flex space-x-1 bg-muted rounded-lg p-1 mb-6">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={cn(
                  "flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm rounded-md transition-colors",
                  activeTab === tab.id
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Colors Tab */}
        {activeTab === 'colors' && (
          <div className="space-y-6">
            {/* Color Presets */}
            <div>
              <h3 className="text-sm font-medium mb-3">Quick Presets</h3>
              <div className="grid grid-cols-1 gap-2">
                {colorPresets.map((preset) => (
                  <button
                    key={preset.name}
                    onClick={() => applyColorPreset(preset)}
                    className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors text-left"
                  >
                    <span className="font-medium text-sm">{preset.name}</span>
                    <div className="flex space-x-1">
                      {Object.values(preset.colors).slice(0, 4).map((color, index) => (
                        <div
                          key={index}
                          className="w-4 h-4 rounded-full border border-white shadow-sm"
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Colors */}
            <div>
              <h3 className="text-sm font-medium mb-3">Custom Colors</h3>
              <div className="space-y-4">
                {Object.entries(currentCustomization.colors).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between">
                    <label className="text-sm font-medium capitalize">
                      {key.replace(/([A-Z])/g, ' $1').trim()}
                    </label>
                    <div className="flex items-center space-x-2">
                      <div
                        className="w-8 h-8 rounded border border-gray-300 shadow-sm"
                        style={{ backgroundColor: value }}
                      />
                      <Input
                        type="color"
                        value={value}
                        onChange={(e) => handleColorChange(key as any, e.target.value)}
                        className="w-12 h-8 p-1 border-0"
                      />
                      <Input
                        type="text"
                        value={value}
                        onChange={(e) => handleColorChange(key as any, e.target.value)}
                        className="w-20 text-xs"
                        placeholder="#000000"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Fonts Tab */}
        {activeTab === 'fonts' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-medium mb-3">Typography</h3>
              <div className="space-y-4">
                {Object.entries(currentCustomization.fonts).map(([key, value]) => (
                  <div key={key} className="space-y-2">
                    <label className="text-sm font-medium capitalize">
                      {key} Font
                    </label>
                    <select
                      value={value}
                      onChange={(e) => handleFontChange(key as any, e.target.value)}
                      className="w-full px-3 py-2 border rounded-md bg-background text-foreground"
                      style={{ fontFamily: value }}
                    >
                      {fontOptions.map((font) => (
                        <option key={font.value} value={font.value} style={{ fontFamily: font.value }}>
                          {font.name} ({font.category})
                        </option>
                      ))}
                    </select>
                    <div className="p-3 border rounded-md bg-muted/30">
                      <p style={{ fontFamily: value }} className="text-sm">
                        {key === 'heading' ? 'The Quick Brown Fox Jumps Over' : 'The quick brown fox jumps over the lazy dog'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Layout Tab */}
        {activeTab === 'layout' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-medium mb-3">Layout Options</h3>
              <div className="space-y-4">
                {/* Header Style */}
                <div>
                  <label className="text-sm font-medium mb-2 block">Header Style</label>
                  <div className="grid grid-cols-1 gap-2">
                    {templateConfig.layoutOptions.supportedHeaderStyles.map((style) => (
                      <button
                        key={style}
                        onClick={() => handleLayoutChange('headerStyle', style)}
                        className={cn(
                          "p-3 border rounded-lg text-left transition-colors",
                          currentCustomization.layout.headerStyle === style
                            ? "border-primary bg-primary/5"
                            : "border-border hover:bg-muted/50"
                        )}
                      >
                        <span className="font-medium capitalize">{style}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Menu Layout */}
                <div>
                  <label className="text-sm font-medium mb-2 block">Menu Layout</label>
                  <div className="grid grid-cols-1 gap-2">
                    {templateConfig.layoutOptions.supportedMenuLayouts.map((layout) => (
                      <button
                        key={layout}
                        onClick={() => handleLayoutChange('menuLayout', layout)}
                        className={cn(
                          "p-3 border rounded-lg text-left transition-colors",
                          currentCustomization.layout.menuLayout === layout
                            ? "border-primary bg-primary/5"
                            : "border-border hover:bg-muted/50"
                        )}
                      >
                        <span className="font-medium capitalize">{layout}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Feature Toggles */}
                <div className="space-y-3">
                  <label className="text-sm font-medium">Features</label>
                  {templateConfig.layoutOptions.hasSearch && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Show Search</span>
                      <input
                        type="checkbox"
                        checked={currentCustomization.layout.showSearch}
                        onChange={(e) => handleLayoutChange('showSearch', e.target.checked)}
                        className="rounded border-gray-300"
                      />
                    </div>
                  )}
                  {templateConfig.layoutOptions.hasFilters && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Show Filters</span>
                      <input
                        type="checkbox"
                        checked={currentCustomization.layout.showFilters}
                        onChange={(e) => handleLayoutChange('showFilters', e.target.checked)}
                        className="rounded border-gray-300"
                      />
                    </div>
                  )}
                  {templateConfig.layoutOptions.hasCart && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Show Cart/Pricing</span>
                      <input
                        type="checkbox"
                        checked={currentCustomization.layout.showCart}
                        onChange={(e) => handleLayoutChange('showCart', e.target.checked)}
                        className="rounded border-gray-300"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center justify-between pt-6 border-t">
          <Button
            variant="outline"
            size="sm"
            onClick={resetToDefaults}
            disabled={!hasChanges}
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            Reset
          </Button>

          <div className="flex space-x-2">
            {onPreview && (
              <Button variant="outline" size="sm" onClick={onPreview}>
                <Eye className="w-4 h-4 mr-2" />
                Preview
              </Button>
            )}
            {onSave && (
              <Button size="sm" onClick={onSave} disabled={!hasChanges}>
                <Save className="w-4 h-4 mr-2" />
                Save Changes
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}