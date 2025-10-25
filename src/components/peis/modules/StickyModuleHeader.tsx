import React from 'react';
import { FileText, Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface StickyModuleHeaderProps {
  moduleNumber: number;
  moduleTitle: string;
  saving?: boolean;
  type: 'PEI' | 'PAEE' | 'PEA' | 'RAI';
}

export const StickyModuleHeader: React.FC<StickyModuleHeaderProps> = ({
  moduleNumber,
  moduleTitle,
  saving = false,
  type
}) => {
  return (
    <div className="sticky top-16 z-40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
      <div className="container py-3 flex items-center gap-3">
        <FileText className="h-5 w-5 text-primary" />
        <span className="font-semibold">
          Módulo {moduleNumber}: {moduleTitle}
        </span>
        <Badge variant="outline" className="ml-2">
          {type}
        </Badge>
        {saving && (
          <Badge variant="secondary" className="ml-auto">
            <Loader2 className="h-3 w-3 animate-spin mr-1" />
            Salvando...
          </Badge>
        )}
      </div>
    </div>
  );
};
