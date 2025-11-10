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

  if (hideIfEmpty && !hasContent) {
    return (
      <Card className="border-dashed border-muted-foreground/30">
        <CardContent className="p-6 text-center">
          <p className="text-sm text-muted-foreground">Esta seção ainda não foi preenchida</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card 
      id={id} 
      className="scroll-mt-4 border-l-4 border-l-primary/30 shadow-sm hover:shadow-md transition-all duration-200"
    >
      <CardHeader className={`bg-gradient-to-r from-primary/5 to-transparent ${isMobile ? "pb-3" : "pb-4"}`}>
        <CardTitle className={`flex items-center gap-3 ${isMobile ? "text-base" : "text-xl"} font-semibold text-primary`}>
          {Icon && (
            <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <Icon className={isMobile ? "h-4 w-4" : "h-5 w-5"} />
            </div>
          )}
          <span className="flex-1">{title}</span>
        </CardTitle>
      </CardHeader>
      <CardContent className={`space-y-4 ${isMobile ? "text-sm" : ""}`}>
        {children}
      </CardContent>
    </Card>
  );
};
