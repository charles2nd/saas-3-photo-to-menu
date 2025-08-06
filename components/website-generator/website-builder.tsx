import React, { useState, useEffect } from 'react';
import { ArrowLeft, ArrowRight, Globe, Save, Eye } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Progress } from '../ui/progress';
import { TemplateSelector } from '../templates/template-selector';
import { ThemeCustomizer } from '../templates/theme-customizer';
import { TemplatePreview } from '../templates/template-preview';
import { WebsiteRenderer } from './website-renderer';
import { 
  TemplateData, 
  CustomizationOptions, 
  availableTemplates,
  getTemplateConfig 
} from '../../lib/template-types';
import { cn } from '../../lib/utils';

interface WebsiteBuilderProps {
  menuData: TemplateData;
  onSave?: (config: { templateName: string; customization: CustomizationOptions; websiteData: any }) => Promise<void>;
  onPublish?: (websiteId: string) => Promise<void>;
  className?: string;
}

type BuilderStep = 'template' | 'customize' | 'preview' | 'publish';

const steps = [
  { id: 'template', label: 'Choose Template', description: 'Select your design' },
  { id: 'customize', label: 'Customize', description: 'Personalize your theme' },
  { id: 'preview', label: 'Preview', description: 'Review your website' },
  { id: 'publish', label: 'Publish', description: 'Make it live' }
];

export function WebsiteBuilder({ 
  menuData, 
  onSave, 
  onPublish,
  className 
}: WebsiteBuilderProps) {
  const [currentStep, setCurrentStep] = useState<BuilderStep>('template');
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  const [customization, setCustomization] = useState<CustomizationOptions | null>(null);
  const [showTemplatePreview, setShowTemplatePreview] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);

  // Initialize customization when template is selected
  useEffect(() => {
    if (selectedTemplate && !customization) {
      const templateConfig = getTemplateConfig(selectedTemplate);
      if (templateConfig) {
        setCustomization({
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
      }
    }
  }, [selectedTemplate, customization]);

  const currentStepIndex = steps.findIndex(step => step.id === currentStep);
  const progress = ((currentStepIndex + 1) / steps.length) * 100;

  const canProceed = () => {
    switch (currentStep) {
      case 'template':
        return selectedTemplate !== '';
      case 'customize':
        return customization !== null;
      case 'preview':
        return true;
      case 'publish':
        return true;
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (!canProceed()) return;

    const currentIndex = steps.findIndex(step => step.id === currentStep);
    if (currentIndex < steps.length - 1) {
      setCurrentStep(steps[currentIndex + 1].id as BuilderStep);
    }
  };

  const handlePrevious = () => {
    const currentIndex = steps.findIndex(step => step.id === currentStep);
    if (currentIndex > 0) {
      setCurrentStep(steps[currentIndex - 1].id as BuilderStep);
    }
  };

  const handleTemplateSelect = (templateName: string) => {
    setSelectedTemplate(templateName);
    setCustomization(null); // Reset customization when template changes
  };

  const handleSave = async () => {
    if (!selectedTemplate || !customization || !onSave) return;

    setIsSaving(true);
    try {
      await onSave({
        templateName: selectedTemplate,
        customization,
        websiteData: menuData
      });
    } catch (error) {
      console.error('Failed to save website:', error);
      // Handle error (show toast, etc.)
    } finally {
      setIsSaving(false);
    }
  };

  const handlePublish = async (websiteId: string) => {
    if (!onPublish) return;

    setIsPublishing(true);
    try {
      await onPublish(websiteId);
    } catch (error) {
      console.error('Failed to publish website:', error);
      // Handle error
    } finally {
      setIsPublishing(false);
    }
  };

  const selectedTemplateConfig = selectedTemplate ? getTemplateConfig(selectedTemplate) : null;

  return (
    <div className={cn("max-w-7xl mx-auto", className)}>
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              Build Your Website
            </h1>
            <p className="text-muted-foreground">
              Create a beautiful website for your restaurant in minutes
            </p>
          </div>
          
          <div className="flex items-center space-x-2">
            {currentStep !== 'template' && (
              <Button variant="outline" onClick={() => setCurrentStep('preview')}>
                <Eye className="w-4 h-4 mr-2" />
                Quick Preview
              </Button>
            )}
            {selectedTemplate && customization && (
              <Button onClick={handleSave} disabled={isSaving}>
                <Save className="w-4 h-4 mr-2" />
                {isSaving ? 'Saving...' : 'Save Draft'}
              </Button>
            )}
          </div>
        </div>

        {/* Progress */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            {steps.map((step, index) => (
              <div 
                key={step.id}
                className={cn(
                  "flex flex-col items-center text-center",
                  index <= currentStepIndex ? "text-primary" : "text-muted-foreground"
                )}
              >
                <div className={cn(
                  "w-8 h-8 rounded-full border-2 flex items-center justify-center mb-1 text-xs font-semibold",
                  index <= currentStepIndex 
                    ? "border-primary bg-primary text-white" 
                    : "border-muted-foreground"
                )}>
                  {index + 1}
                </div>
                <div className="font-medium">{step.label}</div>
                <div className="text-xs text-muted-foreground">{step.description}</div>
              </div>
            ))}
          </div>
          <Progress value={progress} className="h-2" />
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Panel */}
        <div className="lg:col-span-2">
          {currentStep === 'template' && (
            <div>
              <TemplateSelector
                selectedTemplate={selectedTemplate}
                onTemplateSelect={handleTemplateSelect}
                onPreview={(templateName) => setShowTemplatePreview(templateName)}
              />
            </div>
          )}

          {currentStep === 'customize' && selectedTemplateConfig && customization && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Customize Your Theme</CardTitle>
                  <CardDescription>
                    Personalize the {selectedTemplateConfig.displayName} template to match your brand
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ThemeCustomizer
                    templateConfig={selectedTemplateConfig}
                    currentCustomization={customization}
                    onCustomizationChange={setCustomization}
                    onPreview={() => setCurrentStep('preview')}
                  />
                </CardContent>
              </Card>
            </div>
          )}

          {currentStep === 'preview' && selectedTemplate && customization && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Globe className="w-5 h-5" />
                    Website Preview
                  </CardTitle>
                  <CardDescription>
                    Review your website before publishing
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="aspect-video bg-muted rounded-lg overflow-hidden">
                    <WebsiteRenderer
                      templateName={selectedTemplate}
                      currentPage="home"
                      data={menuData}
                      customization={customization}
                    />
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {currentStep === 'publish' && (
            <Card>
              <CardHeader>
                <CardTitle>Publish Your Website</CardTitle>
                <CardDescription>
                  Your website is ready to go live!
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                    <h3 className="font-semibold text-green-800">🎉 Congratulations!</h3>
                    <p className="text-green-700">
                      Your website is ready to be published. Once live, your customers can view 
                      your menu and contact information online.
                    </p>
                  </div>
                  
                  <div className="space-y-2">
                    <h4 className="font-medium">What happens next:</h4>
                    <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                      <li>• Your website will be deployed to our servers</li>
                      <li>• You'll receive a unique URL for your restaurant</li>
                      <li>• You can share this link with customers</li>
                      <li>• Make updates anytime from your dashboard</li>
                    </ul>
                  </div>

                  <Button 
                    size="lg" 
                    className="w-full" 
                    onClick={() => handlePublish('demo-website-id')}
                    disabled={isPublishing}
                  >
                    <Globe className="w-4 h-4 mr-2" />
                    {isPublishing ? 'Publishing...' : 'Publish Website'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Current Selection */}
          {selectedTemplate && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Current Selection</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <div className="text-sm text-muted-foreground">Template</div>
                  <div className="font-medium capitalize">
                    {selectedTemplateConfig?.displayName}
                  </div>
                </div>
                {customization && (
                  <div>
                    <div className="text-sm text-muted-foreground">Primary Color</div>
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-4 h-4 rounded border"
                        style={{ backgroundColor: customization.colors.primary }}
                      />
                      <span className="text-sm font-mono">{customization.colors.primary}</span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Navigation */}
          <Card>
            <CardContent className="p-4">
              <div className="flex justify-between">
                <Button
                  variant="outline"
                  onClick={handlePrevious}
                  disabled={currentStepIndex === 0}
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Previous
                </Button>
                
                <Button
                  onClick={handleNext}
                  disabled={!canProceed() || currentStepIndex === steps.length - 1}
                >
                  Next
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Template Preview Modal */}
      {showTemplatePreview && (
        <TemplatePreview
          templateName={showTemplatePreview}
          data={menuData}
          onClose={() => setShowTemplatePreview(null)}
        />
      )}
    </div>
  );
}

// Hook for managing website builder state
export function useWebsiteBuilder(initialData: TemplateData) {
  const [builderState, setBuilderState] = useState({
    selectedTemplate: '',
    customization: null as CustomizationOptions | null,
    currentStep: 'template' as BuilderStep
  });

  const updateBuilder = (updates: Partial<typeof builderState>) => {
    setBuilderState(prev => ({ ...prev, ...updates }));
  };

  return {
    builderState,
    updateBuilder,
    reset: () => setBuilderState({
      selectedTemplate: '',
      customization: null,
      currentStep: 'template'
    })
  };
}