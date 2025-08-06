import React, { useState } from 'react';
import { X, Monitor, Tablet, Smartphone, Eye, ExternalLink } from 'lucide-react';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { WebsiteRenderer } from '../website-generator/website-renderer';
import { TemplateData } from '../../lib/template-types';
import { cn } from '../../lib/utils';

interface TemplatePreviewProps {
  templateName: string;
  data: TemplateData;
  onClose: () => void;
  className?: string;
}

type ViewportSize = 'desktop' | 'tablet' | 'mobile';
type PreviewPage = 'home' | 'menu' | 'about' | 'contact';

const viewportSizes = {
  desktop: { width: '100%', height: '100%', icon: Monitor },
  tablet: { width: '768px', height: '1024px', icon: Tablet },
  mobile: { width: '375px', height: '667px', icon: Smartphone }
};

const previewPages = [
  { id: 'home' as const, label: 'Home' },
  { id: 'menu' as const, label: 'Menu' },
  { id: 'about' as const, label: 'About' },
  { id: 'contact' as const, label: 'Contact' }
];

export function TemplatePreview({ 
  templateName, 
  data, 
  onClose, 
  className 
}: TemplatePreviewProps) {
  const [currentPage, setCurrentPage] = useState<PreviewPage>('home');
  const [viewportSize, setViewportSize] = useState<ViewportSize>('desktop');
  const [isLoading, setIsLoading] = useState(false);

  const handlePageChange = (page: PreviewPage) => {
    setIsLoading(true);
    setCurrentPage(page);
    // Simulate loading delay for page transitions
    setTimeout(() => setIsLoading(false), 500);
  };

  const ViewportIcon = viewportSizes[viewportSize].icon;

  return (
    <div className={cn("fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4", className)}>
      <Card className="w-full h-full max-w-7xl max-h-[95vh] flex flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b bg-muted/30">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Eye className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold capitalize">
                {templateName} Template Preview
              </h2>
            </div>
            
            {/* Page Navigation */}
            <div className="flex space-x-1 bg-background rounded-lg p-1">
              {previewPages.map((page) => (
                <button
                  key={page.id}
                  onClick={() => handlePageChange(page.id)}
                  className={cn(
                    "px-3 py-1 text-sm rounded-md transition-colors",
                    currentPage === page.id
                      ? "bg-primary text-white"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  )}
                >
                  {page.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {/* Viewport Size Controls */}
            <div className="flex space-x-1 bg-background rounded-lg p-1">
              {Object.entries(viewportSizes).map(([size, config]) => {
                const Icon = config.icon;
                return (
                  <button
                    key={size}
                    onClick={() => setViewportSize(size as ViewportSize)}
                    className={cn(
                      "p-2 rounded-md transition-colors",
                      viewportSize === size
                        ? "bg-primary text-white"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted"
                    )}
                    title={`${size} view`}
                  >
                    <Icon className="w-4 h-4" />
                  </button>
                );
              })}
            </div>

            {/* External Link */}
            <Button variant="outline" size="sm">
              <ExternalLink className="w-4 h-4 mr-2" />
              Open in New Tab
            </Button>

            {/* Close Button */}
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Preview Content */}
        <div className="flex-1 overflow-hidden bg-muted/20 p-4">
          <div className="h-full flex items-center justify-center">
            <div 
              className={cn(
                "bg-white shadow-lg transition-all duration-300",
                viewportSize === 'desktop' && "w-full h-full rounded-lg",
                viewportSize === 'tablet' && "rounded-xl",
                viewportSize === 'mobile' && "rounded-2xl"
              )}
              style={{
                width: viewportSizes[viewportSize].width,
                height: viewportSize === 'desktop' ? '100%' : viewportSizes[viewportSize].height,
                maxWidth: '100%',
                maxHeight: '100%'
              }}
            >
              <div className="h-full overflow-auto">
                {/* Loading overlay */}
                {isLoading && (
                  <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-10">
                    <div className="flex items-center space-x-2 text-muted-foreground">
                      <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                      <span>Loading {previewPages.find(p => p.id === currentPage)?.label}...</span>
                    </div>
                  </div>
                )}

                {/* Website Preview */}
                <div className="w-full h-full">
                  <WebsiteRenderer
                    templateName={templateName}
                    currentPage={currentPage}
                    data={data}
                    isLoading={isLoading}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t bg-muted/30 text-center">
          <div className="flex items-center justify-center space-x-4 text-sm text-muted-foreground">
            <div className="flex items-center space-x-1">
              <ViewportIcon className="w-4 h-4" />
              <span>
                {viewportSize === 'desktop' ? 'Responsive' : 
                 `${viewportSizes[viewportSize].width} × ${viewportSizes[viewportSize].height}`}
              </span>
            </div>
            <div className="w-1 h-1 bg-muted-foreground rounded-full"></div>
            <span>Viewing: {previewPages.find(p => p.id === currentPage)?.label}</span>
            <div className="w-1 h-1 bg-muted-foreground rounded-full"></div>
            <span className="capitalize">{templateName} Template</span>
          </div>
        </div>
      </Card>
    </div>
  );
}

// Hook for keyboard shortcuts
export function usePreviewKeyboard(onClose: () => void, onPageChange: (page: PreviewPage) => void) {
  React.useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key >= '1' && e.key <= '4') {
        const pageIndex = parseInt(e.key) - 1;
        const page = previewPages[pageIndex]?.id;
        if (page) {
          onPageChange(page);
        }
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [onClose, onPageChange]);
}