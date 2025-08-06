import React from 'react';
import { getTemplate } from '../../templates';
import { TemplateData, CustomizationOptions } from '../../lib/template-types';
import { AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '../ui/alert';
import { Skeleton } from '../ui/skeleton';

interface WebsiteRendererProps {
  templateName: string;
  currentPage: 'home' | 'menu' | 'about' | 'contact';
  data: TemplateData;
  customization?: CustomizationOptions;
  isLoading?: boolean;
  error?: string | null;
}

export function WebsiteRenderer({ 
  templateName, 
  currentPage, 
  data, 
  customization,
  isLoading = false,
  error = null
}: WebsiteRendererProps) {
  // Show loading state
  if (isLoading) {
    return (
      <div className="w-full">
        <div className="space-y-4">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-64 w-full" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
          </div>
          <Skeleton className="h-48 w-full" />
        </div>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <Alert variant="destructive" className="max-w-2xl mx-auto">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Failed to render website: {error}
        </AlertDescription>
      </Alert>
    );
  }

  // Get the template
  const template = getTemplate(templateName);
  
  if (!template) {
    return (
      <Alert variant="destructive" className="max-w-2xl mx-auto">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Template "{templateName}" not found. Available templates: modern, classic, elegant.
        </AlertDescription>
      </Alert>
    );
  }

  // Validate data
  if (!data || !data.website || !data.menu) {
    return (
      <Alert variant="destructive" className="max-w-2xl mx-auto">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Invalid website data provided. Please ensure website and menu data are available.
        </AlertDescription>
      </Alert>
    );
  }

  // Get the appropriate page component
  let PageComponent;
  switch (currentPage) {
    case 'home':
      PageComponent = template.HomePage;
      break;
    case 'menu':
      PageComponent = template.MenuPage;
      break;
    case 'about':
      PageComponent = template.AboutPage;
      break;
    case 'contact':
      PageComponent = template.ContactPage;
      break;
    default:
      PageComponent = template.HomePage;
  }

  if (!PageComponent) {
    return (
      <Alert variant="destructive" className="max-w-2xl mx-auto">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Page component for "{currentPage}" not found in template "{templateName}".
        </AlertDescription>
      </Alert>
    );
  }

  // Render the page with error boundary
  try {
    return (
      <div className="w-full min-h-screen">
        <PageComponent 
          data={data} 
          currentPage={currentPage}
          customization={customization}
        />
      </div>
    );
  } catch (renderError) {
    console.error('Website render error:', renderError);
    return (
      <Alert variant="destructive" className="max-w-2xl mx-auto">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Failed to render website page. Please check the console for details.
        </AlertDescription>
      </Alert>
    );
  }
}

// Loading component for initial load
export function WebsiteRendererSkeleton() {
  return (
    <div className="w-full min-h-screen bg-background">
      {/* Header skeleton */}
      <div className="border-b bg-background">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <Skeleton className="h-8 w-48" />
            <div className="hidden md:flex space-x-6">
              <Skeleton className="h-6 w-16" />
              <Skeleton className="h-6 w-16" />
              <Skeleton className="h-6 w-16" />
              <Skeleton className="h-6 w-16" />
            </div>
            <Skeleton className="h-8 w-24" />
          </div>
        </div>
      </div>

      {/* Main content skeleton */}
      <div className="container mx-auto px-4 py-12 space-y-12">
        {/* Hero section */}
        <div className="text-center space-y-6">
          <Skeleton className="h-12 w-96 mx-auto" />
          <Skeleton className="h-6 w-64 mx-auto" />
          <div className="flex justify-center space-x-4">
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-10 w-32" />
          </div>
        </div>

        {/* Content sections */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[1, 2, 3].map((i) => (
            <div key={i} className="space-y-4">
              <Skeleton className="h-48 w-full" />
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          ))}
        </div>
      </div>

      {/* Footer skeleton */}
      <div className="bg-muted mt-16">
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="space-y-4">
                <Skeleton className="h-6 w-24" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}