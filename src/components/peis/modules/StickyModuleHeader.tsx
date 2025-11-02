import React from 'react';
import { FileText, Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useIsMobile } from '@/hooks/use-mobile';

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
  const isMobile = useIsMobile();

  return (
    <div className={`${isMobile ? 'relative' : 'sticky top-0'} z-30 mt-16 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b`}>
      <div className="container py-2 sm:py-3 px-3 sm:px-4 flex items-center gap-2 sm:gap-3">
        <FileText className={isMobile ? "h-4 w-4 text-primary" : "h-5 w-5 text-primary"} />
        <span className={`font-semibold ${isMobile ? 'text-sm' : 'text-base'} line-clamp-1`}>
          Módulo {moduleNumber}: {moduleTitle}
        </span>
        <Badge variant="outline" className={`ml-2 ${isMobile ? 'text-xs px-1.5 py-0' : ''}`}>
          {type}
        </Badge>
        {saving && (
          <Badge variant="secondary" className={`ml-auto ${isMobile ? 'text-xs px-1.5 py-0' : ''}`}>
            <Loader2 className={`${isMobile ? 'h-2.5 w-2.5' : 'h-3 w-3'} animate-spin mr-1`} />
            {!isMobile && 'Salvando...'}
          </Badge>
        )}
      </div>
    </div>
  );
};
