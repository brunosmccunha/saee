import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LucideIcon } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';

interface ConsolidatedSectionProps {
  id?: string;
  title: string;
  icon?: LucideIcon;
  children: React.ReactNode;
  hideIfEmpty?: boolean;
}

export const ConsolidatedSection: React.FC<ConsolidatedSectionProps> = ({
  id,
  title,
  icon: Icon,
  children,
  hideIfEmpty = true
}) => {
  const isMobile = useIsMobile();

  // Check if children is empty
  const hasContent = React.Children.toArray(children).some(child => {
    if (typeof child === 'string') return child.trim().length > 0;
    return child !== null && child !== undefined;
  });

  if (hideIfEmpty && !hasContent) return null;

  return (
    <Card id={id} className="scroll-mt-4">
      <CardHeader className={isMobile ? "pb-3" : ""}>
        <CardTitle className={`flex items-center gap-2 ${isMobile ? "text-base" : "text-lg"}`}>
          {Icon && <Icon className={isMobile ? "h-4 w-4" : "h-5 w-5"} />}
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className={`space-y-4 ${isMobile ? "text-sm" : ""}`}>
        {children}
      </CardContent>
    </Card>
  );
};
