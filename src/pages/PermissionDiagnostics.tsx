import MainLayout from '@/components/layout/MainLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { useDiagnosticPermissions } from '@/hooks/useDiagnosticPermissions';
import { AdminFlagBadge } from '@/components/diagnostics/AdminFlagBadge';
import { PermissionCategoryCard } from '@/components/diagnostics/PermissionCategoryCard';
import { PermissionTestPanel } from '@/components/diagnostics/PermissionTestPanel';
import { LoadingWithProgress } from '@/components/ui/loading-with-progress';
import { AlertCircle, Copy, LayoutDashboard, Users, GraduationCap, BookOpen, Shield, FileText, ClipboardList, Settings, User, RefreshCw, ExternalLink } from 'lucide-react';
import { PermissionType } from '@/types/permissionGroups';
import { toast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Link } from 'react-router-dom';

export default function PermissionDiagnostics() {
  const queryClient = useQueryClient();
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  const {
    user,
    profileData,
    permissions,
    hasPermission,
    isSystemAdmin,
    isAdministracaoGeral,
    userProfiles,
    rawRpcData,
    loading
  } = useDiagnosticPermissions();

  const copyToClipboard = (data: any) => {
    navigator.clipboard.writeText(JSON.stringify(data, null, 2));
    toast({
      title: 'Copiado!',
      description: 'Dados copiados para a área de transferência'
    });
  };

  const forceRefreshPermissions = async () => {
    setIsRefreshing(true);
    try {
      console.log('🔄 [PermissionDiagnostics] Forçando atualização de permissões');
      
      // Invalidar todos os caches relacionados a permissões
      await queryClient.invalidateQueries({ queryKey: ['consolidated-permissions'] });
      await queryClient.invalidateQueries({ queryKey: ['user-diagnostic-profiles'] });
      await queryClient.invalidateQueries({ queryKey: ['diagnostic-rpc-data'] });
      
      // Forçar refetch imediato
      await queryClient.refetchQueries({ queryKey: ['consolidated-permissions'] });
      
      toast({
        title: 'Permissões Atualizadas',
        description: 'Cache de permissões foi limpo e recarregado com sucesso.'
      });
    } catch (error) {
      console.error('❌ [PermissionDiagnostics] Erro ao atualizar permissões:', error);
      toast({
        variant: 'destructive',
        title: 'Erro',
        description: 'Falha ao atualizar permissões. Tente novamente.'
      });
    } finally {
      setIsRefreshing(false);
    }
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-96">
          <LoadingWithProgress message="Carregando dados de diagnóstico..." />
        </div>
      </MainLayout>
    );
  }

  const permissionCategories = [
    {
      title: 'Dashboard',
      icon: <LayoutDashboard className="h-5 w-5" />,
      permissions: [
        { value: 'view_dashboard' as PermissionType, label: 'Visualizar Dashboard' },
        { value: 'menu_dashboard' as PermissionType, label: 'Menu Dashboard' }
      ]
    },
    {
      title: 'Usuários',
      icon: <Users className="h-5 w-5" />,
      permissions: [
        { value: 'add_user' as PermissionType, label: 'Adicionar Usuário' },
        { value: 'edit_user' as PermissionType, label: 'Editar Usuário' },
        { value: 'delete_user' as PermissionType, label: 'Excluir Usuário' },
        { value: 'view_user' as PermissionType, label: 'Visualizar Usuário' },
        { value: 'menu_users' as PermissionType, label: 'Menu Usuários' }
      ]
    },
    {
      title: 'PEI/PAEE/PEA/RAI',
      icon: <FileText className="h-5 w-5" />,
      permissions: [
        { value: 'add_pei' as PermissionType, label: 'Adicionar PEI' },
        { value: 'edit_pei' as PermissionType, label: 'Editar PEI' },
        { value: 'delete_pei' as PermissionType, label: 'Excluir PEI' },
        { value: 'view_pei' as PermissionType, label: 'Visualizar PEI' },
        { value: 'add_paee' as PermissionType, label: 'Adicionar PAEE' },
        { value: 'edit_paee' as PermissionType, label: 'Editar PAEE' },
        { value: 'delete_paee' as PermissionType, label: 'Excluir PAEE' },
        { value: 'view_paee' as PermissionType, label: 'Visualizar PAEE' },
        { value: 'add_pea' as PermissionType, label: 'Adicionar PEA' },
        { value: 'edit_pea' as PermissionType, label: 'Editar PEA' },
        { value: 'delete_pea' as PermissionType, label: 'Excluir PEA' },
        { value: 'view_pea' as PermissionType, label: 'Visualizar PEA' },
        { value: 'add_rai' as PermissionType, label: 'Adicionar RAI' },
        { value: 'edit_rai' as PermissionType, label: 'Editar RAI' },
        { value: 'delete_rai' as PermissionType, label: 'Excluir RAI' },
        { value: 'view_rai' as PermissionType, label: 'Visualizar RAI' },
        { value: 'view_pei_module' as PermissionType, label: 'Visualizar Módulos PEI' },
        { value: 'menu_pei' as PermissionType, label: 'Menu PEI' },
        { value: 'menu_pei_modules' as PermissionType, label: 'Menu Módulos PEI' }
      ]
    },
    {
      title: 'Cursos',
      icon: <GraduationCap className="h-5 w-5" />,
      permissions: [
        { value: 'add_course' as PermissionType, label: 'Adicionar Curso' },
        { value: 'edit_course' as PermissionType, label: 'Editar Curso' },
        { value: 'delete_course' as PermissionType, label: 'Excluir Curso' },
        { value: 'view_course' as PermissionType, label: 'Visualizar Curso' },
        { value: 'menu_courses' as PermissionType, label: 'Menu Cursos' }
      ]
    },
    {
      title: 'Disciplinas',
      icon: <BookOpen className="h-5 w-5" />,
      permissions: [
        { value: 'menu_disciplines' as PermissionType, label: 'Menu Disciplinas' }
      ]
    },
    {
      title: 'Grupos de Permissão',
      icon: <Shield className="h-5 w-5" />,
      permissions: [
        { value: 'add_group' as PermissionType, label: 'Adicionar Grupo' },
        { value: 'edit_group' as PermissionType, label: 'Editar Grupo' },
        { value: 'delete_group' as PermissionType, label: 'Excluir Grupo' },
        { value: 'view_group' as PermissionType, label: 'Visualizar Grupo' },
        { value: 'menu_groups' as PermissionType, label: 'Menu Grupos' }
      ]
    },
    {
      title: 'Relatórios',
      icon: <FileText className="h-5 w-5" />,
      permissions: [
        { value: 'generate_report' as PermissionType, label: 'Gerar Relatório' },
        { value: 'view_report' as PermissionType, label: 'Visualizar Relatório' },
        { value: 'menu_reports' as PermissionType, label: 'Menu Relatórios' }
      ]
    },
    {
      title: 'Demandas',
      icon: <ClipboardList className="h-5 w-5" />,
      permissions: [
        { value: 'add_demand' as PermissionType, label: 'Adicionar Demanda' },
        { value: 'edit_demand' as PermissionType, label: 'Editar Demanda' },
        { value: 'delete_demand' as PermissionType, label: 'Excluir Demanda' },
        { value: 'view_demand' as PermissionType, label: 'Visualizar Demanda' },
        { value: 'menu_demands' as PermissionType, label: 'Menu Demandas' }
      ]
    },
    {
      title: 'Configurações',
      icon: <Settings className="h-5 w-5" />,
      permissions: [
        { value: 'menu_settings' as PermissionType, label: 'Menu Configurações' }
      ]
    }
  ];

  return (
    <MainLayout>
      <div className="container mx-auto py-6 space-y-6 max-w-7xl">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Minhas Permissões</h1>
            <p className="text-muted-foreground mt-1">
              Visualize suas permissões, perfis e níveis de acesso
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              asChild
              variant="default"
              className="gap-2"
            >
              <Link to="/auditoria?tab=permissions">
                <Shield className="h-4 w-4" />
                Ver Todos os Usuários
                <ExternalLink className="h-3 w-3" />
              </Link>
            </Button>
            <Button
              onClick={forceRefreshPermissions}
              disabled={isRefreshing}
              variant="outline"
              className="gap-2"
            >
              <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
              {isRefreshing ? 'Atualizando...' : 'Forçar Atualização'}
            </Button>
          </div>
        </div>

        {/* Info Alert */}
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Esta página mostra <strong>apenas suas permissões pessoais</strong>. Para auditar permissões de todos os usuários do sistema, 
            acesse a <Link to="/auditoria?tab=permissions" className="font-semibold underline hover:text-primary">Central de Auditoria</Link>.
          </AlertDescription>
        </Alert>

        {/* User Info */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Informações do Usuário
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-muted-foreground">Nome</div>
                <div className="font-medium">{profileData?.name || 'N/A'}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Email</div>
                <div className="font-medium">{user?.email || 'N/A'}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Tipo</div>
                <Badge variant="outline">{profileData?.type || 'N/A'}</Badge>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Identificador</div>
                <div className="font-medium font-mono text-sm">{profileData?.identifier || 'N/A'}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">User ID</div>
                <div className="font-mono text-xs">{user?.id || 'N/A'}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Admin Flags */}
        <Card>
          <CardHeader>
            <CardTitle>Flags de Administração</CardTitle>
            <CardDescription>
              Indicadores de níveis administrativos especiais
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <AdminFlagBadge
                label="System Admin"
                value={isSystemAdmin || false}
                description="Administrador do sistema com acesso total via user_roles_cache"
              />
              <AdminFlagBadge
                label="Administração Geral"
                value={isAdministracaoGeral || false}
                description="Membro do grupo Administração Geral com override de todas as permissões"
              />
            </div>
          </CardContent>
        </Card>

        {/* Override Alert */}
        {isAdministracaoGeral && (
          <Alert className="border-blue-500 bg-blue-50 dark:bg-blue-950/20">
            <AlertCircle className="h-4 w-4 text-blue-600" />
            <AlertDescription className="text-blue-900 dark:text-blue-100">
              Como membro da <strong>Administração Geral</strong>, você tem acesso override a todas as
              funcionalidades do sistema, independente das permissões específicas listadas abaixo.
            </AlertDescription>
          </Alert>
        )}

        {/* Permission Summary */}
        <Card>
          <CardHeader>
            <CardTitle>Resumo de Permissões</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <div className="text-center">
                <div className="text-3xl font-bold text-primary">{permissions.length}</div>
                <div className="text-sm text-muted-foreground">Permissões Ativas</div>
              </div>
              <Separator orientation="vertical" className="h-12" />
              <div className="text-center">
                <div className="text-3xl font-bold">{userProfiles?.length || 0}</div>
                <div className="text-sm text-muted-foreground">Perfis Associados</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Permission Categories */}
        <div className="space-y-4">
          <h2 className="text-2xl font-semibold">Permissões por Categoria</h2>
          {permissionCategories.map((category) => (
            <PermissionCategoryCard
              key={category.title}
              title={category.title}
              icon={category.icon}
              permissions={category.permissions}
              hasPermission={hasPermission}
              isAdminOverride={isAdministracaoGeral || false}
            />
          ))}
        </div>

        {/* Interactive Test */}
        <PermissionTestPanel
          hasPermission={hasPermission}
          isAdministracaoGeral={isAdministracaoGeral || false}
        />

        {/* Profiles and Groups */}
        {userProfiles && userProfiles.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Perfis e Grupos</CardTitle>
              <CardDescription>
                Perfis aos quais você está vinculado e seus respectivos grupos
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {userProfiles.map((up: any) => (
                  <div key={up.id} className="p-3 rounded-lg border bg-card">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="font-medium">{up.profile?.name}</div>
                        <div className="text-sm text-muted-foreground">
                          Grupo: {up.profile?.group?.name}
                        </div>
                        <Badge variant="outline" className="mt-1">
                          {up.profile?.profile_type}
                        </Badge>
                      </div>
                      {up.profile?.permissions && (
                        <Badge variant="secondary">
                          {up.profile.permissions.length} permissões
                        </Badge>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Raw RPC Data */}
        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="raw-data">
            <AccordionTrigger className="text-lg font-semibold">
              Dados Brutos da RPC (get_all_user_permissions_data)
            </AccordionTrigger>
            <AccordionContent>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex justify-end mb-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyToClipboard(rawRpcData)}
                    >
                      <Copy className="h-4 w-4 mr-2" />
                      Copiar JSON
                    </Button>
                  </div>
                  <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-xs">
                    {JSON.stringify(rawRpcData, null, 2)}
                  </pre>
                </CardContent>
              </Card>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    </MainLayout>
  );
}
