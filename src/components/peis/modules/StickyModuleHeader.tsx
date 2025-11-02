import React, { useState, useEffect } from 'react';
import { FileText, Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useIsMobile } from '@/hooks/use-mobile';

interface StickyModuleHeaderProps {
  moduleNumber: number;
  moduleTitle: string;
  saving?: boolean;
  type: 'PEI' | 'PAEE' | 'PEA' | 'RAI';
  targetRef?: React.RefObject<HTMLDivElement>;
}

export const StickyModuleHeader: React.FC<StickyModuleHeaderProps> = ({
  moduleNumber,
  moduleTitle,
  saving = false,
  type,
  targetRef
}) => {
  const isMobile = useIsMobile();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (!targetRef?.current || isMobile) return;
    
    const observer = new IntersectionObserver(
      ([entry]) => {
        // Mostra sticky quando o header original sai da tela
        setIsVisible(!entry.isIntersecting);
      },
      { 
        threshold: 0, 
        rootMargin: '-80px 0px 0px 0px' // Considera header principal
      }
    );
    
    observer.observe(targetRef.current);
    return () => observer.disconnect();
  }, [targetRef, isMobile]);

  return (
    <div className={`${isMobile ? 'relative' : 'sticky top-16'} z-40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b transition-opacity duration-200 ${!isVisible && !isMobile ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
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
