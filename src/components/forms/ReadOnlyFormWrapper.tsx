import React from 'react';
import { Badge } from '@/components/ui/badge';

interface ReadOnlyFormWrapperProps {
  children: React.ReactNode;
  isReadOnly: boolean;
}

export const ReadOnlyFormWrapper: React.FC<ReadOnlyFormWrapperProps> = ({ 
  children, 
  isReadOnly 
}) => {
  if (!isReadOnly) {
    return <>{children}</>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 p-4 bg-muted/50 rounded-lg border border-dashed">
        <Badge variant="secondary" className="text-xs">
          Modo de Visualização
        </Badge>
        <span className="text-sm text-muted-foreground">
          Este documento está sendo exibido em modo somente leitura
        </span>
      </div>
      <div className="pointer-events-none opacity-75">
        {children}
      </div>
    </div>
  );
};
