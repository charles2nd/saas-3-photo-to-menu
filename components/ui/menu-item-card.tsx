import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './card';
import { Badge } from './badge';
import { cn } from "../../lib/utils";
import { MenuItemWithCategory } from '../../lib/template-types';

interface MenuItemCardProps {
  item: MenuItemWithCategory;
  layout?: 'card' | 'list' | 'grid';
  showImage?: boolean;
  showDescription?: boolean;
  showPrice?: boolean;
  showDietaryInfo?: boolean;
  className?: string;
}

export function MenuItemCard({ 
  item, 
  layout = 'card',
  showImage = true,
  showDescription = true,
  showPrice = true,
  showDietaryInfo = true,
  className 
}: MenuItemCardProps) {
  const formatPrice = (price: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'USD',
    }).format(price);
  };

  if (layout === 'list') {
    return (
      <div className={cn(
        "flex items-center justify-between py-4 border-b last:border-b-0",
        className
      )}>
        <div className="flex-1">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-semibold text-lg">{item.name}</h3>
              {showDescription && item.description && (
                <p className="text-sm text-muted-foreground mt-1">{item.description}</p>
              )}
              {showDietaryInfo && item.dietaryInfo.length > 0 && (
                <div className="flex gap-1 mt-2">
                  {item.dietaryInfo.map((diet) => (
                    <Badge key={diet} variant="outline" className="text-xs">
                      {diet}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
            {showPrice && item.price && (
              <span className="font-semibold text-lg">
                {formatPrice(item.price, item.currency)}
              </span>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <Card className={cn("h-full", className)}>
      {showImage && item.imageUrl && (
        <div className="aspect-video w-full overflow-hidden rounded-t-lg">
          <img 
            src={item.imageUrl} 
            alt={item.name}
            className="w-full h-full object-cover"
          />
        </div>
      )}
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <CardTitle className="text-lg">{item.name}</CardTitle>
          {showPrice && item.price && (
            <span className="font-semibold text-lg">
              {formatPrice(item.price, item.currency)}
            </span>
          )}
        </div>
        {item.isSpecial && (
          <Badge variant="default" className="w-fit">
            Special
          </Badge>
        )}
      </CardHeader>
      <CardContent>
        {showDescription && item.description && (
          <CardDescription className="text-sm mb-3">
            {item.description}
          </CardDescription>
        )}
        
        {showDietaryInfo && item.dietaryInfo.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2">
            {item.dietaryInfo.map((diet) => (
              <Badge key={diet} variant="outline" className="text-xs">
                {diet}
              </Badge>
            ))}
          </div>
        )}

        {item.allergens.length > 0 && (
          <p className="text-xs text-muted-foreground">
            Contains: {item.allergens.join(', ')}
          </p>
        )}
      </CardContent>
    </Card>
  );
}