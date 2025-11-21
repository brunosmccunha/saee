import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, XCircle, ShieldCheck } from 'lucide-react';
import { PermissionType } from '@/types/permissionGroups';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ChevronDown } from 'lucide-react';
import { useState } from 'react';

interface PermissionCategoryCardProps {
  title: string;
  icon: React.ReactNode;
  permissions: Array<{ value: PermissionType; label: string }>;
  hasPermission: (permission: PermissionType) => boolean;
  isAdminOverride: boolean;
}

export const PermissionCategoryCard = ({
  title,
  icon,
  permissions,
  hasPermission,
  isAdminOverride
}: PermissionCategoryCardProps) => {
  const [isOpen, setIsOpen] = useState(true);
  const activeCount = permissions.filter(p => hasPermission(p.value)).length;

  return (
    <Card>
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CardHeader className="pb-3">
          <CollapsibleTrigger className="flex items-center justify-between w-full hover:opacity-80 transition-opacity">
            <div className="flex items-center gap-2">
              {icon}
              <CardTitle className="text-lg">{title}</CardTitle>
              <Badge variant="secondary" className="ml-2">
                {activeCount}/{permissions.length}
              </Badge>
            </div>
            <ChevronDown className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
          </CollapsibleTrigger>
        </CardHeader>
        <CollapsibleContent>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {permissions.map(({ value, label }) => {
                const hasAccess = hasPermission(value);
                return (
                  <div
                    key={value}
                    className={`flex items-center gap-2 p-2 rounded-md border ${
                      hasAccess
                        ? 'bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-900'
                        : 'bg-muted/30 border-border'
                    }`}
                  >
                    {hasAccess ? (
                      <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400 flex-shrink-0" />
                    ) : (
                      <XCircle className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                    )}
                    <span className="text-sm flex-1">{label}</span>
                    {hasAccess && isAdminOverride && (
                      <Badge variant="outline" className="bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900 text-xs">
                        <ShieldCheck className="h-3 w-3 mr-1" />
                        Admin
                      </Badge>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
};
