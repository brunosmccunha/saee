import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { CheckCircle2, XCircle } from 'lucide-react';

interface AdminFlagBadgeProps {
  label: string;
  value: boolean;
  description: string;
}

export const AdminFlagBadge = ({ label, value, description }: AdminFlagBadgeProps) => {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="flex items-center gap-2 p-4 rounded-lg border bg-card">
            {value ? (
              <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
            ) : (
              <XCircle className="h-5 w-5 text-muted-foreground" />
            )}
            <div className="flex-1">
              <div className="font-medium text-sm">{label}</div>
              <Badge variant={value ? 'default' : 'outline'} className="mt-1">
                {value ? 'Ativo' : 'Inativo'}
              </Badge>
            </div>
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <p className="max-w-xs">{description}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};
