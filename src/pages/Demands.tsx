import React, { useState, useMemo } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Search, Calendar, User, Book, Info, ListTodo, Clock, AlertCircle, Eye } from 'lucide-react';
import { useDeadlineAlerts } from '@/hooks/useDeadlineAlerts';
import { useDemands } from '@/hooks/useDemands';
import { useAuth } from '@/context/AuthContext';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useNavigate } from 'react-router-dom';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useUnifiedPermissions } from '@/hooks/useUnifiedPermissions';

const Demands: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const { user } = useAuth();
  const { alerts, loading: alertsLoading, urgentes, vencidos } = useDeadlineAlerts();
  const { demands, loading: demandsLoading } = useDemands();
  const navigate = useNavigate();
  const { hasAnyPermission, loading: permissionsLoading } = useUnifiedPermissions();
  const loading = alertsLoading || demandsLoading || permissionsLoading;
  
  console.log('[Demands] demands carregadas na tela:', {
    total: demands.length,
    sample: demands[0]
  });
  
  // Verificar se é apenas docente (sem ser coordenador ou admin)
  const isOnlyTeacher = useMemo(() => {
    // Durante loading, retornar false para evitar flickering da aba PEI
    if (permissionsLoading) {
      return false;
    }
    
    // Docente = NÃO tem permissões de coordenador/admin
    return !hasAnyPermission([
      'edit_pei',
      'add_course',
      'edit_course'
    ]);
  }, [hasAnyPermission, permissionsLoading]);

  const getStatusVariant = (dias: number): 'default' | 'secondary' | 'destructive' | 'outline' => {
    if (dias < 0) return 'destructive';
    if (dias <= 3) return 'destructive';
    if (dias <= 7) return 'secondary';
    return 'outline';
  };

  const getStatusLabel = (dias: number): string => {
    if (dias < 0) return `Vencido há ${Math.abs(dias)} dia${Math.abs(dias) === 1 ? '' : 's'}`;
    if (dias === 0) return 'Vence hoje';
    return `${dias} dia${dias === 1 ? '' : 's'} restante${dias === 1 ? '' : 's'}`;
  };

  // Usar useMemo para otimizar filtragem
  const filteredAlerts = useMemo(() => {
    if (!searchTerm) return alerts;
    const search = searchTerm.toLowerCase();
    return alerts.filter(alert => 
      alert.estudante?.name?.toLowerCase().includes(search) ||
      alert.estudante?.identifier?.toLowerCase().includes(search) ||
      alert.curso?.toLowerCase().includes(search) ||
      alert.responsavel?.name?.toLowerCase().includes(search)
    );
  }, [alerts, searchTerm]);

  // Filtrar alertas baseado em permissão (docentes não veem PEIs na aba "Todos")
  const filteredAlertsForTab = useMemo(() => {
    if (isOnlyTeacher) {
      return filteredAlerts.filter(a => a.tipo !== 'PEI');
    }
    return filteredAlerts;
  }, [filteredAlerts, isOnlyTeacher]);

  const filteredDemands = useMemo(() => {
    if (!searchTerm) return demands;
    const search = searchTerm.toLowerCase();
    return demands.filter(demand => 
      demand.title?.toLowerCase().includes(search) ||
      demand.description?.toLowerCase().includes(search) ||
      demand.paee_student_name?.toLowerCase().includes(search) ||
      demand.pei_course_name?.toLowerCase().includes(search)
    );
  }, [demands, searchTerm]);

  const categorizedDemands = useMemo(() => ({
    pending: filteredDemands.filter(d => d.status === 'Pendente' && d.assigned_to === user?.id),
    all: filteredDemands
  }), [filteredDemands, user]);

  const filterByTipo = useMemo(() => ({
    PEI: filteredAlertsForTab.filter(a => a.tipo === 'PEI'),
    PEA: filteredAlertsForTab.filter(a => a.tipo === 'PEA'),
    RAI: filteredAlertsForTab.filter(a => a.tipo === 'RAI'),
  }), [filteredAlerts]);

  const vencidosAlerts = useMemo(() => 
    filteredAlerts.filter(a => a.dias_ate_vencimento < 0),
    [filteredAlerts]
  );

  const handleGoToDocument = (alert: any) => {
    if (alert.tipo === 'PEI') {
      // Verificar permissão DIRETAMENTE ao invés de confiar apenas no isOnlyTeacher
      const canEditPEI = hasAnyPermission(['edit_pei', 'add_course']);
      
      console.log('[Demands] 🔍 Navegação PEI:', {
        alertId: alert.registro_id,
        canEditPEI,
        isOnlyTeacher,
        destination: canEditPEI ? '/pei-modules' : '/pei-consolidated'
      });
      
      if (canEditPEI) {
        navigate(`/pei-modules/${alert.registro_id}`);
      } else {
        navigate(`/pei-consolidated/${alert.registro_id}`, {
          state: { from: '/demandas' }
        });
      }
    } else if (alert.tipo === 'PEA') {
      navigate(`/pea-modules/${alert.registro_id}`);
    } else if (alert.tipo === 'RAI') {
      navigate(`/rai-modules/${alert.registro_id}`);
    }
  };

  const LoadingContent = () => (
    <div className="space-y-3">
      {[1, 2, 3, 4, 5].map(i => (
        <Skeleton key={i} className="h-48 w-full" />
      ))}
    </div>
  );

  // Mostrar loading enquanto permissões ainda estão carregando
  if (permissionsLoading) {
    return (
      <MainLayout>
        <div className="container mx-auto py-6 space-y-6">
          <div className="space-y-3">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            {[1, 2, 3, 4, 5].map(i => (
              <Skeleton key={i} className="h-48 w-full" />
            ))}
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="container mx-auto py-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Demandas e Prazos</h1>
            <p className="text-muted-foreground mt-1">
              Gerencie os prazos de avaliação de PEIs, PEAs e RAIs
            </p>
          </div>
          <div className="flex gap-2">
            <Badge variant="destructive" className="h-8 px-3">
              {urgentes} Urgente{urgentes !== 1 ? 's' : ''}
            </Badge>
            <Badge variant="destructive" className="h-8 px-3">
              {vencidos} Vencido{vencidos !== 1 ? 's' : ''}
            </Badge>
          </div>
        </div>

        {/* Busca */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por estudante, curso ou responsável..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Tabs */}
        <Tabs defaultValue="todos" className="space-y-4">
          <TabsList className={`grid w-full ${isOnlyTeacher ? 'grid-cols-6' : 'grid-cols-7'}`}>
            <TabsTrigger value="todos">
              Todos
              <Badge variant="outline" className="ml-2">{filteredAlertsForTab.length}</Badge>
            </TabsTrigger>
            {!isOnlyTeacher && (
              <TabsTrigger value="pei">
                PEIs
                <Badge variant="outline" className="ml-2">{filterByTipo.PEI.length}</Badge>
              </TabsTrigger>
            )}
            <TabsTrigger value="pea">
              PEAs
              <Badge variant="outline" className="ml-2">{filterByTipo.PEA.length}</Badge>
            </TabsTrigger>
            <TabsTrigger value="rai">
              RAIs
              <Badge variant="outline" className="ml-2">{filterByTipo.RAI.length}</Badge>
            </TabsTrigger>
            <TabsTrigger value="vencidos">
              Vencidos
              <Badge variant="destructive" className="ml-2">{vencidosAlerts.length}</Badge>
            </TabsTrigger>
            <TabsTrigger value="demandas">
              Demandas
              <Badge variant="outline" className="ml-2">{filteredDemands.length}</Badge>
            </TabsTrigger>
            <TabsTrigger value="minhas-pendentes">
              Minhas Pendentes
              <Badge variant="outline" className="ml-2">{categorizedDemands.pending.length}</Badge>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="todos" className="space-y-4">
            {loading ? (
              <LoadingContent />
            ) : filteredAlertsForTab.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <Info className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-muted-foreground font-medium mb-2">
                    Nenhuma demanda encontrada
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Você não possui PEIs, PEAs ou RAIs com prazos próximos ou vencidos no momento.
                    Se esperava ver demandas aqui, entre em contato com o administrador.
                  </p>
                </CardContent>
              </Card>
            ) : (
              filteredAlertsForTab.map(alert => (
                <Card key={alert.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge>{alert.tipo}</Badge>
                        <Badge variant={getStatusVariant(alert.dias_ate_vencimento)}>
                          {getStatusLabel(alert.dias_ate_vencimento)}
                        </Badge>
                      </div>
                    </div>
                    <CardTitle className="mt-2">{alert.estudante?.name || 'Estudante não identificado'}</CardTitle>
                    <CardDescription>
                      {alert.curso && alert.periodo ? `${alert.curso} - ${alert.periodo}` : alert.curso || alert.periodo || 'Informação não disponível'}
                      {alert.turno && ` | Turno: ${alert.turno}`}
                      {alert.disciplina && ` | Disciplina: ${alert.disciplina}`}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <span className="text-muted-foreground">
                            {alert.tipo === 'PEI' ? 'Criador:' : 'Docente:'}
                          </span>
                          <span className="ml-2 font-medium">
                            {alert.tipo === 'PEI' 
                              ? (alert.coordenador?.name || 'Não definido')
                              : (alert.responsavel?.name || 'Não definido')
                            }
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <span className="text-muted-foreground">Prazo:</span>
                          <span className="ml-2 font-medium">
                            {format(new Date(alert.prazo_vencimento), 'dd/MM/yyyy', { locale: ptBR })}
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button onClick={() => handleGoToDocument(alert)} className="w-full">
                      <Book className="h-4 w-4 mr-2" />
                      Ir para o documento
                    </Button>
                  </CardFooter>
                </Card>
              ))
            )}
          </TabsContent>

          {!isOnlyTeacher && (
            <TabsContent value="pei" className="space-y-4">
              {loading ? (
                <LoadingContent />
              ) : filterByTipo.PEI.length === 0 ? (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-12">
                    <Info className="h-12 w-12 text-muted-foreground mb-4" />
                    <p className="text-muted-foreground">Nenhum PEI encontrado</p>
                  </CardContent>
                </Card>
              ) : (
                filterByTipo.PEI.map(alert => (
                  <Card key={alert.id}>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Badge>PEI</Badge>
                          <Badge variant={getStatusVariant(alert.dias_ate_vencimento)}>
                            {getStatusLabel(alert.dias_ate_vencimento)}
                          </Badge>
                        </div>
                      </div>
                      <CardTitle className="mt-2">{alert.estudante?.name}</CardTitle>
                      <CardDescription>
                        {alert.curso && alert.periodo ? `${alert.curso} - ${alert.periodo}` : alert.curso || alert.periodo || 'Informação não disponível'}
                        {alert.turno && ` | Turno: ${alert.turno}`}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-muted-foreground" />
                          <span className="text-muted-foreground">Criador:</span>
                          <span className="ml-2 font-medium">{alert.coordenador?.name || 'Não definido'}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span className="text-muted-foreground">Avaliação:</span>
                          <span className="ml-2 font-medium">
                            {format(new Date(alert.prazo_vencimento), 'dd/MM/yyyy', { locale: ptBR })}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter>
                      <Button onClick={() => handleGoToDocument(alert)} className="w-full">
                        <Book className="h-4 w-4 mr-2" />
                        Ir para o documento
                      </Button>
                    </CardFooter>
                  </Card>
                ))
              )}
            </TabsContent>
          )}

          <TabsContent value="pea" className="space-y-4">
            {loading ? (
              <LoadingContent />
            ) : filterByTipo.PEA.map(alert => (
              <Card key={alert.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Badge>PEA</Badge>
                      <Badge variant={getStatusVariant(alert.dias_ate_vencimento)}>
                        {getStatusLabel(alert.dias_ate_vencimento)}
                      </Badge>
                    </div>
                  </div>
                  <CardTitle className="mt-2">{alert.estudante?.name}</CardTitle>
                  <CardDescription>
                    {alert.disciplina && `${alert.disciplina} | `}
                    {alert.curso && alert.periodo ? `${alert.curso} - ${alert.periodo}` : alert.curso || alert.periodo || 'Informação não disponível'}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">Docente:</span>
                      <span className="ml-2 font-medium">{alert.responsavel?.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">Conclusão:</span>
                      <span className="ml-2 font-medium">
                        {format(new Date(alert.prazo_vencimento), 'dd/MM/yyyy', { locale: ptBR })}
                      </span>
                    </div>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button onClick={() => handleGoToDocument(alert)} className="w-full">
                    <Book className="h-4 w-4 mr-2" />
                    Ir para o PEA
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="rai" className="space-y-4">
            {loading ? (
              <LoadingContent />
            ) : filterByTipo.RAI.map(alert => (
              <Card key={alert.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Badge>RAI</Badge>
                      <Badge variant={getStatusVariant(alert.dias_ate_vencimento)}>
                        {getStatusLabel(alert.dias_ate_vencimento)}
                      </Badge>
                    </div>
                  </div>
                  <CardTitle className="mt-2">{alert.estudante?.name}</CardTitle>
                  <CardDescription>
                    {alert.disciplina && `${alert.disciplina} | `}
                    {alert.curso && alert.periodo ? `${alert.curso} - ${alert.periodo}` : alert.curso || alert.periodo || 'Informação não disponível'}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">Docente:</span>
                      <span className="ml-2 font-medium">{alert.responsavel?.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">Conclusão:</span>
                      <span className="ml-2 font-medium">
                        {format(new Date(alert.prazo_vencimento), 'dd/MM/yyyy', { locale: ptBR })}
                      </span>
                    </div>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button onClick={() => handleGoToDocument(alert)} className="w-full">
                    <Book className="h-4 w-4 mr-2" />
                    Ir para o RAI
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="vencidos" className="space-y-4">
            {loading ? (
              <LoadingContent />
            ) : vencidosAlerts.map(alert => (
              <Card key={alert.id} className="border-destructive">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Badge>{alert.tipo}</Badge>
                      <Badge variant="destructive">
                        {getStatusLabel(alert.dias_ate_vencimento)}
                      </Badge>
                    </div>
                  </div>
                  <CardTitle className="mt-2">{alert.estudante?.name}</CardTitle>
                  <CardDescription>
                    {alert.curso && alert.periodo ? `${alert.curso} - ${alert.periodo}` : alert.curso || alert.periodo || 'Informação não disponível'}
                    {alert.disciplina && ` | ${alert.disciplina}`}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">Responsável:</span>
                      <span className="ml-2 font-medium">{alert.responsavel?.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">Venceu em:</span>
                      <span className="ml-2 font-medium text-destructive">
                        {format(new Date(alert.prazo_vencimento), 'dd/MM/yyyy', { locale: ptBR })}
                      </span>
                    </div>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button onClick={() => handleGoToDocument(alert)} className="w-full" variant="destructive">
                    <Book className="h-4 w-4 mr-2" />
                    Ir para o documento
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </TabsContent>

          {/* Aba Demandas */}
          <TabsContent value="demandas" className="space-y-4">
            {loading ? (
              <LoadingContent />
            ) : filteredDemands.length === 0 ? (
              <Card>
                <CardContent className="pt-6">
                  <p className="text-center text-muted-foreground">
                    Nenhuma demanda manual encontrada.
                  </p>
                </CardContent>
              </Card>
            ) : (
              filteredDemands.map((demand) => (
                <Card key={demand.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <Badge variant="outline">{demand.priority}</Badge>
                      <Badge variant={demand.status === 'Pendente' ? 'destructive' : 'outline'}>
                        {demand.status}
                      </Badge>
                    </div>
                    <CardTitle className="mt-2">{demand.title}</CardTitle>
                    <CardDescription>
                      {demand.paee_student_name && `Aluno: ${demand.paee_student_name}`}
                      {demand.pei_course_name && ` • Curso: ${demand.pei_course_name}`}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {demand.description && (
                      <p className="text-sm text-muted-foreground mb-4">{demand.description}</p>
                    )}
                    <div className="flex flex-col gap-2 text-sm">
                      {demand.due_date && (
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4" />
                          <span>Prazo: {new Date(demand.due_date).toLocaleDateString('pt-BR')}</span>
                        </div>
                      )}
                      {demand.assigned_to_name && (
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4" />
                          <span>Atribuída a: {demand.assigned_to_name}</span>
                        </div>
                      )}
                      {demand.created_by_name && (
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4" />
                          <span>Criada por: {demand.created_by_name}</span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>

          {/* Aba Minhas Pendentes */}
          <TabsContent value="minhas-pendentes" className="space-y-4">
            {loading ? (
              <LoadingContent />
            ) : categorizedDemands.pending.length === 0 ? (
              <Card>
                <CardContent className="pt-6">
                  <p className="text-center text-muted-foreground">
                    Você não possui demandas pendentes.
                  </p>
                </CardContent>
              </Card>
            ) : (
              categorizedDemands.pending.map((demand) => (
                <Card key={demand.id} className="border-destructive">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <Badge variant="outline">{demand.priority}</Badge>
                      <Badge variant="destructive">Pendente</Badge>
                    </div>
                    <CardTitle className="mt-2">{demand.title}</CardTitle>
                    <CardDescription>
                      {demand.paee_student_name && `Aluno: ${demand.paee_student_name}`}
                      {demand.pei_course_name && ` • Curso: ${demand.pei_course_name}`}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {demand.description && (
                      <p className="text-sm text-muted-foreground mb-4">{demand.description}</p>
                    )}
                    <div className="flex flex-col gap-2 text-sm">
                      {demand.due_date && (
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4" />
                          <span>Prazo: {new Date(demand.due_date).toLocaleDateString('pt-BR')}</span>
                        </div>
                      )}
                      {demand.created_by_name && (
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4" />
                          <span>Criada por: {demand.created_by_name}</span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  );
};

export default Demands;
