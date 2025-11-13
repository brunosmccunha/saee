import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, AlertTriangle, CheckCircle, Users, RefreshCw, Search, UserX, Database } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import MainLayout from '@/components/layout/MainLayout';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ConfirmActionDialog } from '@/components/ui/confirm-action-dialog';

interface InconsistentUser {
  email: string;
  users_table_id: string;
  auth_users_id: string | null;
  has_auth_record: boolean;
  user_profiles_count: number;
  user_bonds_count: number;
  paees_count: number;
  severity: 'HIGH' | 'MEDIUM' | 'CRITICAL';
  recommendation: string;
}

interface MissingInAuthUser {
  email: string;
  severity: 'CRITICAL';
  recommendation: string;
}

interface DiagnosticReport {
  summary: {
    total_users: number;
    total_auth_users: number;
    inconsistent_users: number;
    missing_in_auth: number;
    healthy_users: number;
  };
  inconsistent_users: InconsistentUser[];
  missing_in_auth_users: MissingInAuthUser[];
  next_steps: string[];
}

interface SyncResult {
  email: string;
  users_table_id: string;
  old_auth_id: string | null;
  action: string;
  reason?: string;
}

export default function UserIDSync() {
  const [diagnosing, setDiagnosing] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [report, setReport] = useState<DiagnosticReport | null>(null);
  const [syncResults, setSyncResults] = useState<{
    summary: any;
    results: SyncResult[];
  } | null>(null);
  const [selectedEmail, setSelectedEmail] = useState<string | null>(null);
  const [showConfirmSync, setShowConfirmSync] = useState(false);
  const [syncMode, setSyncMode] = useState<'single' | 'all'>('all');
  const { toast } = useToast();

  const runDiagnostic = async () => {
    setDiagnosing(true);
    try {
      const { data, error } = await supabase.functions.invoke('diagnose-user-sync', {
        body: {}
      });

      if (error) throw error;

      setReport(data as DiagnosticReport);
      
      toast({
        title: 'Diagnóstico concluído',
        description: `Encontradas ${data.summary.inconsistent_users} inconsistências e ${data.summary.missing_in_auth} usuários sem Auth`
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Erro ao executar diagnóstico',
        description: error.message
      });
    } finally {
      setDiagnosing(false);
    }
  };

  const handleSyncUser = (email: string) => {
    setSelectedEmail(email);
    setSyncMode('single');
    setShowConfirmSync(true);
  };

  const handleSyncAll = () => {
    setSelectedEmail(null);
    setSyncMode('all');
    setShowConfirmSync(true);
  };

  const executeSync = async () => {
    setSyncing(true);
    setShowConfirmSync(false);
    
    try {
      const body = syncMode === 'single' && selectedEmail 
        ? { userEmail: selectedEmail, dryRun: false }
        : { dryRun: false };

      const { data, error } = await supabase.functions.invoke('sync-user-ids', {
        body
      });

      if (error) throw error;

      setSyncResults(data);
      
      // Recarregar diagnóstico após sincronização
      await runDiagnostic();

      const successCount = data.results.filter((r: SyncResult) => r.action === 'SYNCED').length;
      
      toast({
        title: 'Sincronização concluída',
        description: `${successCount} usuário(s) sincronizado(s) com sucesso`
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Erro na sincronização',
        description: error.message
      });
    } finally {
      setSyncing(false);
    }
  };

  return (
    <MainLayout>
      <div className="container mx-auto py-8 space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Diagnóstico e Sincronização de IDs</h1>
          <p className="text-muted-foreground mt-2">
            Identifique e corrija inconsistências entre IDs de usuários na tabela users e auth.users
          </p>
        </div>

        {/* Estatísticas do Diagnóstico */}
        {report && (
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{report.summary.total_users}</div>
                <p className="text-xs text-muted-foreground">Usuários cadastrados</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Saudáveis</CardTitle>
                <CheckCircle className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{report.summary.healthy_users}</div>
                <p className="text-xs text-muted-foreground">IDs sincronizados</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Inconsistentes</CardTitle>
                <AlertTriangle className="h-4 w-4 text-yellow-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-600">{report.summary.inconsistent_users}</div>
                <p className="text-xs text-muted-foreground">IDs diferentes</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Sem Auth</CardTitle>
                <UserX className="h-4 w-4 text-red-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">{report.summary.missing_in_auth}</div>
                <p className="text-xs text-muted-foreground">Sem registro Auth</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Auth Total</CardTitle>
                <Database className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{report.summary.total_auth_users}</div>
                <p className="text-xs text-muted-foreground">Registros em Auth</p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Ações */}
        <Card>
          <CardHeader>
            <CardTitle>Ações de Diagnóstico e Sincronização</CardTitle>
            <CardDescription>
              Execute o diagnóstico para identificar problemas e depois sincronize os IDs conforme necessário
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-4">
            <Button 
              onClick={runDiagnostic} 
              disabled={diagnosing}
              size="lg"
            >
              {diagnosing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Diagnosticando...
                </>
              ) : (
                <>
                  <Search className="mr-2 h-4 w-4" />
                  Executar Diagnóstico
                </>
              )}
            </Button>

            {report && (report.summary.inconsistent_users > 0 || report.summary.missing_in_auth > 0) && (
              <Button 
                onClick={handleSyncAll}
                disabled={syncing}
                variant="destructive"
                size="lg"
              >
                {syncing ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Sincronizando...
                  </>
                ) : (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Sincronizar Todos ({report.summary.inconsistent_users})
                  </>
                )}
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Próximos Passos */}
        {report && report.next_steps.length > 0 && (
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Próximos Passos Recomendados</AlertTitle>
            <AlertDescription>
              <ul className="list-disc list-inside space-y-1 mt-2">
                {report.next_steps.map((step, idx) => (
                  <li key={idx} className="text-sm">{step}</li>
                ))}
              </ul>
            </AlertDescription>
          </Alert>
        )}

        {/* Usuários com IDs Inconsistentes */}
        {report && report.inconsistent_users.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Usuários com IDs Inconsistentes</CardTitle>
              <CardDescription>
                Usuários onde o ID na tabela users não corresponde ao ID em auth.users
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Email</TableHead>
                    <TableHead>ID Tabela Users</TableHead>
                    <TableHead>ID Auth.Users</TableHead>
                    <TableHead>Severidade</TableHead>
                    <TableHead>Registros Afetados</TableHead>
                    <TableHead>Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {report.inconsistent_users.map((user, idx) => (
                    <TableRow key={idx}>
                      <TableCell className="font-medium">{user.email}</TableCell>
                      <TableCell>
                        <code className="text-xs bg-muted px-1 py-0.5 rounded">
                          {user.users_table_id.substring(0, 8)}...
                        </code>
                      </TableCell>
                      <TableCell>
                        <code className="text-xs bg-muted px-1 py-0.5 rounded">
                          {user.auth_users_id?.substring(0, 8)}...
                        </code>
                      </TableCell>
                      <TableCell>
                        <Badge variant={user.severity === 'HIGH' ? 'destructive' : 'default'}>
                          {user.severity}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="text-xs space-y-1">
                          <div>Perfis: {user.user_profiles_count}</div>
                          <div>Vínculos: {user.user_bonds_count}</div>
                          <div>PAEEs: {user.paees_count}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleSyncUser(user.email)}
                          disabled={syncing}
                        >
                          <RefreshCw className="mr-1 h-3 w-3" />
                          Sincronizar
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}

        {/* Usuários Sem Registro no Auth */}
        {report && report.missing_in_auth_users.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Usuários Sem Registro no Auth</CardTitle>
              <CardDescription>
                Usuários que existem na tabela users mas não têm registro em auth.users
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Alert variant="destructive" className="mb-4">
                <UserX className="h-4 w-4" />
                <AlertTitle>Atenção!</AlertTitle>
                <AlertDescription>
                  Estes usuários precisam ser criados usando sync-users-auth, não sync-user-ids
                </AlertDescription>
              </Alert>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Email</TableHead>
                    <TableHead>Severidade</TableHead>
                    <TableHead>Recomendação</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {report.missing_in_auth_users.map((user, idx) => (
                    <TableRow key={idx}>
                      <TableCell className="font-medium">{user.email}</TableCell>
                      <TableCell>
                        <Badge variant="destructive">{user.severity}</Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {user.recommendation}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}

        {/* Resultados da Última Sincronização */}
        {syncResults && (
          <Card>
            <CardHeader>
              <CardTitle>Resultado da Última Sincronização</CardTitle>
              <CardDescription>
                {syncResults.summary.synced_users} sincronizado(s), {syncResults.summary.skipped_users} pulado(s), {syncResults.summary.failed_users} falha(s)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Email</TableHead>
                    <TableHead>ID Tabela Users</TableHead>
                    <TableHead>ID Auth Antigo</TableHead>
                    <TableHead>Ação</TableHead>
                    <TableHead>Observações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {syncResults.results.map((result, idx) => (
                    <TableRow key={idx}>
                      <TableCell className="font-medium">{result.email}</TableCell>
                      <TableCell>
                        <code className="text-xs bg-muted px-1 py-0.5 rounded">
                          {result.users_table_id.substring(0, 8)}...
                        </code>
                      </TableCell>
                      <TableCell>
                        {result.old_auth_id ? (
                          <code className="text-xs bg-muted px-1 py-0.5 rounded">
                            {result.old_auth_id.substring(0, 8)}...
                          </code>
                        ) : '-'}
                      </TableCell>
                      <TableCell>
                        <Badge variant={
                          result.action === 'SYNCED' ? 'default' :
                          result.action === 'SKIPPED' ? 'secondary' : 'destructive'
                        }>
                          {result.action}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {result.reason || '-'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}

        {/* Sistema Saudável */}
        {report && report.summary.inconsistent_users === 0 && report.summary.missing_in_auth === 0 && (
          <Alert>
            <CheckCircle className="h-4 w-4" />
            <AlertTitle>Sistema em Conformidade</AlertTitle>
            <AlertDescription>
              Todos os IDs de usuários estão devidamente sincronizados entre a tabela users e auth.users.
            </AlertDescription>
          </Alert>
        )}

        {/* Diálogo de Confirmação */}
        <ConfirmActionDialog
          open={showConfirmSync}
          onOpenChange={setShowConfirmSync}
          onConfirm={executeSync}
          title={syncMode === 'single' ? 'Confirmar Sincronização Individual' : 'Confirmar Sincronização em Massa'}
          description={
            syncMode === 'single' 
              ? `Deseja sincronizar o ID do usuário ${selectedEmail}? O registro antigo em auth.users será deletado e recriado com o ID correto. O usuário precisará redefinir a senha.`
              : `Deseja sincronizar TODOS os ${report?.summary.inconsistent_users} usuários com IDs inconsistentes? Esta operação deletará e recriará registros em auth.users. Todos os usuários afetados precisarão redefinir suas senhas.`
          }
          actionLabel="Sincronizar"
          cancelLabel="Cancelar"
          variant="destructive"
          loading={syncing}
        />
      </div>
    </MainLayout>
  );
}
