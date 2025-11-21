import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { TableCell, TableRow } from '@/components/ui/table';
import { UserPermissionAudit } from '@/hooks/usePermissionsAuditReport';
import { AlertTriangle, CheckCircle2, Eye, RefreshCw } from 'lucide-react';

interface PermissionAuditRowProps {
  user: UserPermissionAudit;
  onViewDetails: (user: UserPermissionAudit) => void;
  onSync: (userId: string) => void;
  syncing: boolean;
}

export const PermissionAuditRow = ({
  user,
  onViewDetails,
  onSync,
  syncing
}: PermissionAuditRowProps) => {
  const getStatusBadge = () => {
    if (user.has_cache_inconsistency) {
      return (
        <Badge variant="destructive" className="gap-1">
          <AlertTriangle className="h-3 w-3" />
          Inconsistente
        </Badge>
      );
    }
    return (
      <Badge variant="outline" className="gap-1 border-green-500 text-green-500">
        <CheckCircle2 className="h-3 w-3" />
        OK
      </Badge>
    );
  };

  const getAdminBadge = (isAdmin: boolean) => {
    return isAdmin ? (
      <CheckCircle2 className="h-4 w-4 text-green-500" />
    ) : (
      <span className="text-muted-foreground">—</span>
    );
  };

  return (
    <TableRow className={user.has_cache_inconsistency ? 'bg-destructive/5' : ''}>
      <TableCell>
        <div>
          <div className="font-medium">{user.user_name}</div>
          <div className="text-sm text-muted-foreground">{user.user_email}</div>
        </div>
      </TableCell>
      
      <TableCell>
        <span className="text-sm">{user.user_type}</span>
      </TableCell>
      
      <TableCell>
        <div className="flex flex-wrap gap-1">
          {user.groups?.slice(0, 1).map((group) => (
            <Badge key={group.id} variant="secondary" className="text-xs">
              {group.name}
            </Badge>
          ))}
          {user.group_count > 1 && (
            <Badge variant="outline" className="text-xs">
              +{user.group_count - 1}
            </Badge>
          )}
        </div>
      </TableCell>
      
      <TableCell>
        <div className="flex flex-wrap gap-1">
          {user.profiles?.slice(0, 1).map((profile) => (
            <Badge key={profile.id} variant="outline" className="text-xs">
              {profile.name}
            </Badge>
          ))}
          {user.profile_count > 1 && (
            <Badge variant="outline" className="text-xs">
              +{user.profile_count - 1}
            </Badge>
          )}
        </div>
      </TableCell>
      
      <TableCell>
        <div className="flex flex-wrap gap-1">
          {user.actual_roles?.map((role) => (
            <Badge key={role} variant="secondary" className="text-xs">
              {role}
            </Badge>
          ))}
          {(!user.actual_roles || user.actual_roles.length === 0) && (
            <span className="text-sm text-muted-foreground">—</span>
          )}
        </div>
      </TableCell>
      
      <TableCell>
        <div className="flex items-center gap-2">
          {getAdminBadge(user.actual_is_system_admin)}
          {getAdminBadge(user.actual_is_clai_admin)}
          {getAdminBadge(user.actual_is_group_admin)}
        </div>
      </TableCell>
      
      <TableCell>{getStatusBadge()}</TableCell>
      
      <TableCell>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onViewDetails(user)}
          >
            <Eye className="h-4 w-4" />
          </Button>
          {user.has_cache_inconsistency && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onSync(user.user_id)}
              disabled={syncing}
            >
              <RefreshCw className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`} />
            </Button>
          )}
        </div>
      </TableCell>
    </TableRow>
  );
};
