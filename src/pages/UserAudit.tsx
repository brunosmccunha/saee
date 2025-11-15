import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, AlertTriangle, CheckCircle, Users, RefreshCw } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import MainLayout from '@/components/layout/MainLayout';
import { LoadingWithProgress } from '@/components/ui/loading-with-progress';

interface SyncResult {
  total_users: number;
  users_in_auth: number;
  orphan_users: number;
  synced_users: Array<{ email: string; name: string; temp_password: string }>;
  failed_users: Array<{ email: string; name: string; error: string }>;
  execution_time: string;
}

export default function UserAudit() {
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<SyncResult | null>(null);
  const [stats, setStats] = useState({
    totalUsers: 0,
    usersInAuth: 0,
    orphanUsers: 0
  });
  const { toast } = useToast();

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    setLoading(true);
    try {
      // Contar total de usuários na tabela users
      const { count: totalUsers, error: countError } = await supabase
        .from('users')
        .select('*', { count: 'exact', head: true });

      if (countError) throw countError;

      setStats({
        totalUsers: totalUsers || 0,
        usersInAuth: 0, // Será atualizado após sincronização
        orphanUsers: 0
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Erro ao carregar estatísticas',
        description: error.message
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSync = async () => {
    setSyncing(true);
    try {
      const { data, error } = await supabase.functions.invoke('sync-users-auth', {
        body: {}
      });

      if (error) throw error;

      setSyncResult(data);
      setStats({
        totalUsers: data.total_users,
        usersInAuth: data.users_in_auth,
        orphanUsers: data.orphan_users
      });

      if (data.synced_users.length > 0) {
        toast({
          title: 'Sincronização concluída com sucesso',
          description: `${data.synced_users.length} usuário(s) sincronizado(s) em ${data.execution_time}`
        });
      } else if (data.orphan_users === 0) {
        toast({
          title: 'Nenhum usuário órfão encontrado',
          description: 'Todos os usuários estão sincronizados!'
        });
      }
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

  const copyPasswordsToClipboard = () => {
    if (!syncResult?.synced_users.length) return;

    const text = syncResult.synced_users
      .map(u => `${u.name} (${u.email}): ${u.temp_password}`)
      .join('\n');

    navigator.clipboard.writeText(text);
    toast({
      title: 'Senhas copiadas',
      description: 'As senhas temporárias foram copiadas para a área de transferência'
    });
  };

  if (loading) {
    return <LoadingWithProgress message="Carregando dados de auditoria" />;
  }

  return (
    <MainLayout>
      <div className="container mx-auto py-8 space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Auditoria de Autenticação de Usuários</h1>
          <p className="text-muted-foreground mt-2">
            Monitore e sincronize usuários entre a tabela de usuários e o sistema de autenticação
          </p>
        </div>

        {/* Estatísticas */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total de Usuários</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalUsers}</div>
              <p className="text-xs text-muted-foreground">Cadastrados no sistema</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Usuários com Auth OK</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.usersInAuth}</div>
              <p className="text-xs text-muted-foreground">Sincronizados com autenticação</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Usuários Órfãos</CardTitle>
              <AlertTriangle className="h-4 w-4 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.orphanUsers}</div>
              <p className="text-xs text-muted-foreground">Sem autenticação configurada</p>
            </CardContent>
          </Card>
        </div>

        {/* Ação de Sincronização */}
        <Card>
          <CardHeader>
            <CardTitle>Sincronizar Usuários</CardTitle>
            <CardDescription>
              Execute a sincronização para criar autenticação para usuários que existem na tabela mas não no sistema de auth.
              Esta operação irá gerar senhas temporárias automaticamente.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              onClick={handleSync} 
              disabled={syncing || loading}
              size="lg"
              className="w-full sm:w-auto"
            >
              {syncing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Sincronizando...
                </>
              ) : (
                <>
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Executar Sincronização
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Resultado da Sincronização */}
        {syncResult && (
          <Card>
            <CardHeader>
              <CardTitle>Resultado da Última Sincronização</CardTitle>
              <CardDescription>
                Executada em {syncResult.execution_time}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {syncResult.synced_users.length > 0 && (
                <Alert>
                  <CheckCircle className="h-4 w-4" />
                  <AlertTitle>Usuários Sincronizados com Sucesso</AlertTitle>
                  <AlertDescription>
                    <div className="mt-4 space-y-2">
                      {syncResult.synced_users.map((user, idx) => (
                        <div key={idx} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                          <div>
                            <p className="font-medium">{user.name}</p>
                            <p className="text-sm text-muted-foreground">{user.email}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-muted-foreground mb-1">Senha temporária:</p>
                            <code className="bg-background px-2 py-1 rounded text-sm font-mono">
                              {user.temp_password}
                            </code>
                          </div>
                        </div>
                      ))}
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={copyPasswordsToClipboard}
                        className="mt-2"
                      >
                        Copiar Todas as Senhas
                      </Button>
                    </div>
                  </AlertDescription>
                </Alert>
              )}

              {syncResult.failed_users.length > 0 && (
                <Alert variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertTitle>Falhas na Sincronização</AlertTitle>
                  <AlertDescription>
                    <div className="mt-4 space-y-2">
                      {syncResult.failed_users.map((user, idx) => (
                        <div key={idx} className="p-3 bg-destructive/10 rounded-lg">
                          <p className="font-medium">{user.name}</p>
                          <p className="text-sm text-muted-foreground">{user.email}</p>
                          <p className="text-xs text-destructive mt-1">{user.error}</p>
                        </div>
                      ))}
                    </div>
                  </AlertDescription>
                </Alert>
              )}

              {syncResult.orphan_users === 0 && syncResult.synced_users.length === 0 && (
                <Alert>
                  <CheckCircle className="h-4 w-4" />
                  <AlertTitle>Sistema em Conformidade</AlertTitle>
                  <AlertDescription>
                    Todos os usuários estão devidamente sincronizados com o sistema de autenticação.
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </MainLayout>
  );
}
