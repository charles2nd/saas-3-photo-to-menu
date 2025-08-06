import React from 'react';
import { cn } from "../../lib/utils";

interface SectionProps extends React.HTMLAttributes<HTMLElement> {
  children: React.ReactNode;
  variant?: 'default' | 'hero' | 'feature' | 'content';
  container?: boolean;
}

export function Section({ 
  children, 
  className, 
  variant = 'default',
  container = true,
  ...props 
}: SectionProps) {
  const sectionClasses = cn(
    "w-full",
    {
      'py-12 md:py-16 lg:py-20': variant === 'default',
      'py-20 md:py-24 lg:py-32': variant === 'hero',
      'py-16 md:py-20 lg:py-24': variant === 'feature',
      'py-8 md:py-12 lg:py-16': variant === 'content',
    },
    className
  );

  return (
    <section className={sectionClasses} {...props}>
      {container ? (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          {children}
        </div>
      ) : (
        children
      )}
    </section>
  );
}