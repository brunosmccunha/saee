import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronDown, ChevronUp, List, Check } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';

interface TOCSection {
  id: string;
  title: string;
  hasContent?: boolean;
}

interface TableOfContentsProps {
  sections: TOCSection[];
}

export const TableOfContents: React.FC<TableOfContentsProps> = ({ sections }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');
  const isMobile = useIsMobile();

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-100px 0px -80% 0px' }
    );

    sections.forEach((section) => {
      const element = document.getElementById(section.id);
      if (element) {
        observer.observe(element);
      }
    });

    return () => observer.disconnect();
  }, [sections]);

  const handleClick = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      const offset = 80;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - offset;
      
      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
      
      setActiveSection(id);
      if (isMobile) setIsOpen(false);
    }
  };

  const visibleSections = sections.filter(s => s.hasContent !== false);

  if (visibleSections.length === 0) return null;

  if (isMobile) {
    return (
      <Card className="print:hidden border-primary/20 shadow-md">
        <CardHeader className="pb-3 bg-gradient-to-r from-primary/5 to-transparent">
          <Button
            variant="ghost"
            className="w-full justify-between p-0 h-auto hover:bg-transparent"
            onClick={() => setIsOpen(!isOpen)}
          >
            <CardTitle className="text-base flex items-center gap-2 text-primary">
              <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <List className="h-4 w-4" />
              </div>
              Índice
            </CardTitle>
            {isOpen ? (
              <ChevronUp className="h-4 w-4 text-primary" />
            ) : (
              <ChevronDown className="h-4 w-4 text-primary" />
            )}
          </Button>
        </CardHeader>
        {isOpen && (
          <CardContent className="space-y-1 pt-3">
            {visibleSections.map((section, index) => {
              const isActive = activeSection === section.id;
              return (
              <Button
                key={section.id}
                variant="ghost"
                className={cn(
                  "w-full justify-start text-sm transition-all duration-200 min-h-[3rem] py-3 px-4 h-auto overflow-hidden",
                  isActive
                    ? "bg-primary/10 text-primary font-semibold border-l-4 border-primary"
                    : "hover:bg-muted/50 border-l-4 border-transparent"
                )}
                onClick={() => handleClick(section.id)}
              >
                <span className={cn(
                  "mr-2 min-w-[1.5rem] flex-shrink-0",
                  isActive ? "text-primary font-bold" : "text-muted-foreground"
                )}>
                  {index + 1}.
                </span>
                <span className="flex-1 text-left break-words hyphens-auto leading-snug overflow-hidden">{section.title}</span>
                {isActive && <Check className="h-3 w-3 ml-2 flex-shrink-0 text-primary" />}
              </Button>
              );
            })}
          </CardContent>
        )}
      </Card>
    );
  }

  return (
    <Card className="sticky top-6 print:hidden border-primary/20 shadow-lg overflow-hidden">
      <CardHeader className="bg-gradient-to-r from-primary/5 via-primary/10 to-primary/5 border-b border-primary/10">
        <CardTitle className="flex items-center gap-3 text-lg text-primary">
          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <List className="h-5 w-5" />
          </div>
          <span>Índice</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-1 py-4 max-h-[calc(100vh-12rem)] overflow-y-auto overflow-x-hidden">
        {visibleSections.map((section, index) => {
          const isActive = activeSection === section.id;
          return (
            <Button
              key={section.id}
              variant="ghost"
              className={cn(
                "w-full justify-start text-sm transition-all duration-200 group relative min-h-[3rem] py-3 px-4 h-auto items-start overflow-hidden",
                isActive
                  ? "bg-primary/10 text-primary font-semibold"
                  : "hover:bg-muted/50 hover:text-foreground"
              )}
              onClick={() => handleClick(section.id)}
            >
              <div className={cn(
                "absolute left-0 top-0 bottom-0 w-1 transition-all duration-200",
                isActive ? "bg-primary" : "bg-transparent group-hover:bg-primary/30"
              )} />
              <span className={cn(
                "mr-2 min-w-[1.5rem] flex-shrink-0 mt-0.5",
                isActive ? "text-primary font-bold" : "text-muted-foreground"
              )}>
                {index + 1}.
              </span>
              <span className="flex-1 text-left break-words hyphens-auto leading-snug overflow-hidden">{section.title}</span>
              {isActive && (
                <Check className="h-3 w-3 ml-2 mt-0.5 flex-shrink-0 text-primary animate-in fade-in duration-200" />
              )}
            </Button>
          );
        })}
      </CardContent>
    </Card>
  );
};
