import React from 'react';
import { cn } from "../../lib/utils";

interface NavigationProps {
  items: { name: string; href: string; current?: boolean }[];
  className?: string;
  variant?: 'horizontal' | 'vertical';
}

export function Navigation({ items, className, variant = 'horizontal' }: NavigationProps) {
  return (
    <nav className={cn(
      "flex",
      variant === 'horizontal' ? "space-x-8" : "flex-col space-y-1",
      className
    )}>
      {items.map((item) => (
        <a
          key={item.name}
          href={item.href}
          className={cn(
            "text-sm font-medium transition-colors hover:text-primary",
            item.current
              ? "text-primary"
              : "text-muted-foreground hover:text-primary"
          )}
        >
          {item.name}
        </a>
      ))}
    </nav>
  );
}