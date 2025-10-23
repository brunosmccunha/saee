import React from 'react';
import { Badge } from '@/components/ui/badge';
import { AlertCircle } from 'lucide-react';

interface NodeBadgesProps {
  active: boolean;
  count?: number;
  countLabel?: string;
  hasWarning?: boolean;
  warningLabel?: string;
}

export const NodeBadges: React.FC<NodeBadgesProps> = ({
  active,
  count,
  countLabel,
  hasWarning,
  warningLabel,
}) => {
  return (
    <div className="flex items-center gap-2">
      <Badge variant={active ? "default" : "destructive"} className="text-xs">
        {active ? "Ativo" : "Inativo"}
      </Badge>
      
      {count !== undefined && count > 0 && (
        <Badge variant="secondary" className="text-xs">
          {count} {count === 1 && countLabel?.endsWith('s') 
            ? countLabel.slice(0, -1)
            : countLabel}
        </Badge>
      )}
      
      {hasWarning && (
        <Badge variant="outline" className="text-xs text-yellow-600 border-yellow-600">
          <AlertCircle className="h-3 w-3 mr-1" />
          {warningLabel}
        </Badge>
      )}
    </div>
  );
};
