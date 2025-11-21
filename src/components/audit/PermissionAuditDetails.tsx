import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { UserPermissionAudit } from '@/hooks/usePermissionsAuditReport';
import { RefreshCw, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';

interface PermissionAuditDetailsProps {
  user: UserPermissionAudit | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSync: (userId: string) => void;
  syncing: boolean;
}

export const PermissionAuditDetails = ({
  user,
  open,
  onOpenChange,
  onSync,
  syncing
}: PermissionAuditDetailsProps) => {
  if (!user) return null;

  const getStatusIcon = (hasIssue: boolean) => {
    if (hasIssue) return <XCircle className="h-4 w-4 text-destructive" />;
    return <CheckCircle2 className="h-4 w-4 text-green-500" />;
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'error': return 'destructive';
      case 'warning': return 'secondary';
      default: return 'outline';
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-2xl overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Detalhes de Auditoria</SheetTitle>
          <SheetDescription>
            {user.user_name} ({user.user_email})
          </SheetDescription>
        </SheetHeader>

        <div className="mt-6 space-y-4">
          {/* Status Geral */}
          <div className="rounded-lg border p-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold">Status Geral</h3>
              {user.has_cache_inconsistency ? (
                <Badge variant="destructive">Inconsistente</Badge>
              ) : (
                <Badge variant="outline" className="border-green-500 text-green-500">
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                  OK
                </Badge>
              )}
            </div>
            <div className="space-y-1 text-sm">
              <div className="flex items-center gap-2">
                {getStatusIcon(user.missing_cache_entry)}
                <span>Cache: {user.missing_cache_entry ? 'Ausente' : 'Presente'}</span>
              </div>
              <div className="flex items-center gap-2">
                {getStatusIcon(user.cache_role_mismatch)}
                <span>Roles: {user.cache_role_mismatch ? 'Desincronizadas' : 'Sincronizadas'}</span>
              </div>
              <div className="flex items-center gap-2">
                {getStatusIcon(user.cache_admin_mismatch)}
                <span>Flags Admin: {user.cache_admin_mismatch ? 'Desincronizadas' : 'Sincronizadas'}</span>
              </div>
              <div className="flex items-center gap-2">
                {getStatusIcon(user.orphan_profiles)}
                <span>Perfis: {user.orphan_profiles ? 'Órfãos detectados' : 'OK'}</span>
              </div>
            </div>

            {user.has_cache_inconsistency && (
              <Button
                onClick={() => onSync(user.user_id)}
                disabled={syncing}
                className="w-full mt-4"
                variant="outline"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${syncing ? 'animate-spin' : ''}`} />
                Sincronizar Cache
              </Button>
            )}
          </div>

          {/* Accordion de Detalhes */}
          <Accordion type="multiple" className="w-full">
            {/* Comparação Cache vs Calculado */}
            <AccordionItem value="comparison">
              <AccordionTrigger>
                <div className="flex items-center gap-2">
                  {user.has_cache_inconsistency && <AlertTriangle className="h-4 w-4 text-amber-500" />}
                  Cache vs Calculado
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="grid grid-cols-2 gap-4">
                  {/* Coluna Cache */}
                  <div className="space-y-3">
                    <h4 className="font-semibold text-sm">Em Cache</h4>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Roles</p>
                      <div className="flex flex-wrap gap-1">
                        {user.cached_roles?.map(role => (
                          <Badge key={role} variant="secondary" className="text-xs">
                            {role}
                          </Badge>
                        ))}
                        {(!user.cached_roles || user.cached_roles.length === 0) && (
                          <span className="text-xs text-muted-foreground">Nenhuma</span>
                        )}
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Flags</p>
                      <div className="space-y-1 text-xs">
                        <div className="flex items-center gap-2">
                          {user.cached_is_system_admin ? <CheckCircle2 className="h-3 w-3 text-green-500" /> : <XCircle className="h-3 w-3 text-muted-foreground" />}
                          Admin Sistema
                        </div>
                        <div className="flex items-center gap-2">
                          {user.cached_is_clai_admin ? <CheckCircle2 className="h-3 w-3 text-green-500" /> : <XCircle className="h-3 w-3 text-muted-foreground" />}
                          CLAI Admin
                        </div>
                        <div className="flex items-center gap-2">
                          {user.cached_is_group_admin ? <CheckCircle2 className="h-3 w-3 text-green-500" /> : <XCircle className="h-3 w-3 text-muted-foreground" />}
                          Admin Grupo
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Coluna Calculado */}
                  <div className="space-y-3">
                    <h4 className="font-semibold text-sm">Calculado (Real)</h4>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Roles</p>
                      <div className="flex flex-wrap gap-1">
                        {user.actual_roles?.map(role => (
                          <Badge key={role} variant="outline" className="text-xs">
                            {role}
                          </Badge>
                        ))}
                        {(!user.actual_roles || user.actual_roles.length === 0) && (
                          <span className="text-xs text-muted-foreground">Nenhuma</span>
                        )}
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Flags</p>
                      <div className="space-y-1 text-xs">
                        <div className="flex items-center gap-2">
                          {user.actual_is_system_admin ? <CheckCircle2 className="h-3 w-3 text-green-500" /> : <XCircle className="h-3 w-3 text-muted-foreground" />}
                          Admin Sistema
                        </div>
                        <div className="flex items-center gap-2">
                          {user.actual_is_clai_admin ? <CheckCircle2 className="h-3 w-3 text-green-500" /> : <XCircle className="h-3 w-3 text-muted-foreground" />}
                          CLAI Admin
                        </div>
                        <div className="flex items-center gap-2">
                          {user.actual_is_group_admin ? <CheckCircle2 className="h-3 w-3 text-green-500" /> : <XCircle className="h-3 w-3 text-muted-foreground" />}
                          Admin Grupo
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Perfis e Permissões */}
            <AccordionItem value="profiles">
              <AccordionTrigger>
                Perfis e Permissões ({user.profile_count})
              </AccordionTrigger>
              <AccordionContent>
                {user.profiles && user.profiles.length > 0 ? (
                  <div className="space-y-3">
                    {user.profiles.map((profile) => (
                      <div key={profile.id} className="border rounded-lg p-3">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h4 className="font-semibold text-sm">{profile.name}</h4>
                            <p className="text-xs text-muted-foreground">{profile.group_name}</p>
                          </div>
                          {profile.is_system_profile && (
                            <Badge variant="secondary" className="text-xs">Sistema</Badge>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {profile.permissions?.map(perm => (
                            <Badge key={perm} variant="outline" className="text-xs">
                              {perm}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">Nenhum perfil atribuído</p>
                )}
              </AccordionContent>
            </AccordionItem>

            {/* Grupos */}
            <AccordionItem value="groups">
              <AccordionTrigger>
                Grupos ({user.group_count})
              </AccordionTrigger>
              <AccordionContent>
                {user.groups && user.groups.length > 0 ? (
                  <div className="space-y-2">
                    {user.groups.map((group) => (
                      <div key={group.id} className="flex items-center justify-between border rounded-lg p-2">
                        <span className="text-sm">{group.name}</span>
                        {group.is_protected && (
                          <Badge variant="secondary" className="text-xs">Protegido</Badge>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">Nenhum grupo</p>
                )}
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </SheetContent>
    </Sheet>
  );
};
