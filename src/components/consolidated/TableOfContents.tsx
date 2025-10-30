import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronDown, ChevronUp, List } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';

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
  const isMobile = useIsMobile();

  const handleClick = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (isMobile) setIsOpen(false);
    }
  };

  const visibleSections = sections.filter(s => s.hasContent !== false);

  if (visibleSections.length === 0) return null;

  if (isMobile) {
    return (
      <Card className="print:hidden">
        <CardHeader className="pb-3">
          <Button
            variant="ghost"
            className="w-full justify-between p-0 h-auto"
            onClick={() => setIsOpen(!isOpen)}
          >
            <CardTitle className="text-base flex items-center gap-2">
              <List className="h-4 w-4" />
              Índice
            </CardTitle>
            {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </Button>
        </CardHeader>
        {isOpen && (
          <CardContent className="space-y-2">
            {visibleSections.map((section, index) => (
              <Button
                key={section.id}
                variant="ghost"
                className="w-full justify-start text-sm"
                onClick={() => handleClick(section.id)}
              >
                <span className="mr-2 text-muted-foreground">{index + 1}.</span>
                {section.title}
              </Button>
            ))}
          </CardContent>
        )}
      </Card>
    );
  }

  return (
    <Card className="sticky top-4 print:hidden">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <List className="h-5 w-5" />
          Índice
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {visibleSections.map((section, index) => (
          <Button
            key={section.id}
            variant="ghost"
            className="w-full justify-start text-sm"
            onClick={() => handleClick(section.id)}
          >
            <span className="mr-2 text-muted-foreground">{index + 1}.</span>
            {section.title}
          </Button>
        ))}
      </CardContent>
    </Card>
  );
};
