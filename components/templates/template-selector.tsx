import React, { useState } from 'react';
import { Check, Eye, Star, Sparkles, Award } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { availableTemplates, TemplateConfig } from '../../lib/template-types';
import { cn } from '../../lib/utils';

interface TemplateSelectorProps {
  selectedTemplate?: string;
  onTemplateSelect: (templateName: string) => void;
  onPreview?: (templateName: string) => void;
  className?: string;
}

const templateIcons = {
  modern: <Sparkles className="w-6 h-6" />,
  classic: <Award className="w-6 h-6" />,
  elegant: <Star className="w-6 h-6" />
};

export function TemplateSelector({ 
  selectedTemplate, 
  onTemplateSelect, 
  onPreview,
  className 
}: TemplateSelectorProps) {
  const [hoveredTemplate, setHoveredTemplate] = useState<string | null>(null);

  return (
    <div className={cn("w-full", className)}>
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-foreground mb-4">
          Choose Your Template
        </h2>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
          Select a design that perfectly represents your restaurant's style and atmosphere. 
          Each template is fully customizable and mobile-responsive.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {availableTemplates.map((template) => {
          const isSelected = selectedTemplate === template.name;
          const isHovered = hoveredTemplate === template.name;
          
          return (
            <Card 
              key={template.name}
              className={cn(
                "relative overflow-hidden transition-all duration-300 cursor-pointer border-2",
                isSelected 
                  ? "border-primary shadow-lg ring-2 ring-primary/20" 
                  : "border-border hover:border-primary/50 hover:shadow-md",
                isHovered && "transform scale-[1.02]"
              )}
              onMouseEnter={() => setHoveredTemplate(template.name)}
              onMouseLeave={() => setHoveredTemplate(null)}
              onClick={() => onTemplateSelect(template.name)}
            >
              {/* Selection indicator */}
              {isSelected && (
                <div className="absolute top-4 right-4 z-10">
                  <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                    <Check className="w-5 h-5 text-white" />
                  </div>
                </div>
              )}

              {/* Premium badge */}
              {template.category === 'elegant' && (
                <div className="absolute top-4 left-4 z-10">
                  <Badge variant="secondary" className="bg-accent text-white">
                    Premium
                  </Badge>
                </div>
              )}

              {/* Template preview image placeholder */}
              <div className="aspect-video bg-gradient-to-br from-muted to-muted/50 flex items-center justify-center border-b">
                <div className="text-center">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-2">
                    <div className="text-primary">
                      {templateIcons[template.name as keyof typeof templateIcons] || <Star className="w-6 h-6" />}
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">Template Preview</p>
                </div>
              </div>

              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xl font-semibold flex items-center gap-2">
                    {templateIcons[template.name as keyof typeof templateIcons]}
                    {template.displayName}
                  </CardTitle>
                  <Badge 
                    variant="outline" 
                    className={cn(
                      "capitalize",
                      template.category === 'modern' && "border-blue-200 text-blue-700",
                      template.category === 'classic' && "border-amber-200 text-amber-700", 
                      template.category === 'elegant' && "border-purple-200 text-purple-700"
                    )}
                  >
                    {template.category}
                  </Badge>
                </div>
                <CardDescription className="leading-relaxed">
                  {template.description}
                </CardDescription>
              </CardHeader>

              <CardContent className="pb-4">
                {/* Features */}
                <div className="mb-4">
                  <h4 className="text-sm font-medium mb-2">Features:</h4>
                  <div className="flex flex-wrap gap-1">
                    {template.features.slice(0, 6).map((feature) => (
                      <Badge key={feature} variant="secondary" className="text-xs">
                        {feature}
                      </Badge>
                    ))}
                    {template.features.length > 6 && (
                      <Badge variant="secondary" className="text-xs">
                        +{template.features.length - 6} more
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Layout Options */}
                <div className="text-xs text-muted-foreground">
                  <div className="grid grid-cols-2 gap-2">
                    <div>✓ {template.layoutOptions.supportedMenuLayouts.length} menu layouts</div>
                    <div>✓ {template.layoutOptions.supportedHeaderStyles.length} header styles</div>
                    <div>✓ {template.layoutOptions.hasSearch ? 'Search' : 'No search'}</div>
                    <div>✓ {template.layoutOptions.hasFilters ? 'Filters' : 'No filters'}</div>
                  </div>
                </div>
              </CardContent>

              <CardFooter className="pt-0 space-x-2">
                <Button 
                  variant={isSelected ? "default" : "outline"}
                  className="flex-1"
                  onClick={(e) => {
                    e.stopPropagation();
                    onTemplateSelect(template.name);
                  }}
                >
                  {isSelected ? 'Selected' : 'Select'}
                </Button>
                
                {onPreview && (
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      onPreview(template.name);
                    }}
                  >
                    <Eye className="w-4 h-4 mr-1" />
                    Preview
                  </Button>
                )}
              </CardFooter>
            </Card>
          );
        })}
      </div>

      {/* Selection summary */}
      {selectedTemplate && (
        <div className="mt-8 p-6 bg-muted/50 rounded-lg border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
              <Check className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-semibold">
                {availableTemplates.find(t => t.name === selectedTemplate)?.displayName} Template Selected
              </h3>
              <p className="text-sm text-muted-foreground">
                You can customize colors, fonts, and layout options in the next step.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}