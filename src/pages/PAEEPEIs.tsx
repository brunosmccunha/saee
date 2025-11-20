import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Eye, Pencil, RefreshCw, FileText, Calendar } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Skeleton } from '@/components/ui/skeleton';
import { RoleBasedAccess } from '@/components/auth/RoleBasedAccess';
import { logger } from '@/lib/logger';
import { getStatusLabel, getStatusVariant } from '@/lib/statusUtils';
import { LoadingWithProgress } from '@/components/ui/loading-with-progress';

const fetchPAEEData = async (paeeId?: string) => {
  if (!paeeId) throw new Error('PAEE ID não fornecido');

  // Buscar usuário atual
  const { data: { user } } = await supabase.auth.getUser();
  const userEmail = user?.email;

  if (!userEmail) throw new Error('Usuário não autenticado');

  logger.info(`🔄 [PAEEPEIs] Buscando dados do PAEE: ${paeeId}`);
  const startTime = performance.now();

  // ✅ FASE 2: Usar RPC consolidada - 1 query ao invés de 6+ queries
  const { data: rpcData, error: rpcError } = await supabase
    .rpc('get_pei_with_peas_and_rais', {
      p_paee_id: paeeId,
      user_email: userEmail
    });

  if (rpcError) {
    logger.error('❌ [PAEEPEIs] Erro na RPC consolidada:', rpcError);
    throw rpcError;
  }

  logger.debug(`✅ [PAEEPEIs] RPC retornou ${rpcData?.length || 0} linhas em ${(performance.now() - startTime).toFixed(0)}ms`);

  // Buscar dados básicos do PAEE
  const { data: paeeData, error: paeeError } = await supabase
    .from('paees')
    .select(`
      id,
      student_id,
      status,
      authorization_status,
      created_at,
      updated_at
    `)
    .eq('id', paeeId)
    .single();

  if (paeeError) throw paeeError;
  if (!paeeData) {
    throw new Error('PAEE não encontrado');
  }

  // Buscar student separadamente
  let studentData = null;
  if (paeeData.student_id) {
    const { data: student } = await supabase
      .from('users')
      .select('id, name, identifier, email')
      .eq('id', paeeData.student_id)
      .single();
    studentData = student;
  }

  const paee = {
    ...paeeData,
    student: studentData
  };

  // Transformar dados da RPC em estrutura de PEIs com disciplinas, PEAs e RAIs
  const peisMap = new Map<string, any>();
  
  (rpcData || []).forEach((row: any) => {
    // Criar ou obter PEI
    if (!peisMap.has(row.pei_id)) {
      peisMap.set(row.pei_id, {
        id: row.pei_id,
        paee_id: paeeId,
        status: row.pei_status,
        turno: row.pei_turno,
        course_id: row.pei_course_id,
        created_at: row.pei_created_at,
        updated_at: row.pei_updated_at,
        course: {
          id: row.pei_course_id,
          name: row.pei_course_name
        },
        pei_disciplines: []
      });
    }

    const pei = peisMap.get(row.pei_id);

    // Adicionar disciplina se ainda não existe
    if (row.pei_discipline_id) {
      let discipline = pei.pei_disciplines.find((d: any) => d.id === row.pei_discipline_id);
      
      if (!discipline) {
        discipline = {
          id: row.pei_discipline_id,
          pei_id: row.pei_id,
          discipline_id: row.discipline_id,
          discipline: {
            id: row.discipline_id,
            name: row.discipline_name,
            description: row.discipline_description
          },
          peas: []
        };
        pei.pei_disciplines.push(discipline);
      }

      // Adicionar PEA se existe e ainda não foi adicionado
      if (row.pea_id) {
        let pea = discipline.peas.find((p: any) => p.id === row.pea_id);
        
        if (!pea) {
          pea = {
            id: row.pea_id,
            pei_discipline_id: row.pei_discipline_id,
            status: row.pea_status,
            teacher_id: row.pea_teacher_id,
            updated_at: row.pea_updated_at,
            teacher: row.pea_teacher_id ? {
              id: row.pea_teacher_id,
              name: row.pea_teacher_name,
              email: row.pea_teacher_email
            } : null,
            rais: []
          };
          discipline.peas.push(pea);
        }

        // Adicionar RAI se existe e ainda não foi adicionado
        if (row.rai_id && !pea.rais.find((r: any) => r.id === row.rai_id)) {
          pea.rais.push({
            id: row.rai_id,
            pea_id: row.pea_id,
            status: row.rai_status
          });
        }
      }
    }
  });

  const enrichedPeis = Array.from(peisMap.values());

  // Log consolidado dos dados montados
  console.log('✅ [PAEEPEIs] Dados consolidados:', {
    totalPEIs: enrichedPeis.length,
    peiDetails: enrichedPeis.map(pei => ({
      peiId: pei.id,
      courseName: pei.course?.name,
      disciplinesCount: pei.pei_disciplines.length,
      disciplines: pei.pei_disciplines.map((d: any) => ({
        name: d.discipline?.name,
        peasCount: d.peas.length,
        raisCount: d.peas.reduce((acc: number, p: any) => acc + (p.rais?.length || 0), 0)
      }))
    }))
  });

  // Determinar PEAs editáveis
  const editablePEAs: string[] = [];
  if (userEmail) {
    enrichedPeis.forEach(pei => {
      pei.pei_disciplines.forEach((d: any) => {
        const peasArray = Array.isArray(d.peas) ? d.peas : [];
        peasArray.forEach((pea: any) => {
          if (pea?.teacher?.email === userEmail) {
            editablePEAs.push(pea.id);
          }
        });
      });
    });
  }

  logger.debug(`⏱️ [PAEEPEIs] Dados carregados em ${(performance.now() - startTime).toFixed(0)}ms`);

  return { paee, peis: enrichedPeis, editablePEAs };
};

const PAEEPEIs: React.FC = () => {
  const { paee_id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data, isLoading: loading, error } = useQuery({
    queryKey: ['paee-peis', paee_id],
    queryFn: async () => {
      const timeoutMs = 15000; // 15s timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
      
      try {
        const result = await fetchPAEEData(paee_id);
        clearTimeout(timeoutId);
        return result;
      } catch (err) {
        clearTimeout(timeoutId);
        if (controller.signal.aborted) {
          throw new Error('Tempo esgotado ao carregar dados. Tente novamente.');
        }
        throw err;
      }
    },
    enabled: !!paee_id,
    retry: false, // Não retentar automaticamente
    staleTime: 5 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  // Exibir erro via toast e UI se houver
  const isError = !!error;
  const errorMessage = error instanceof Error ? error.message : 'Erro ao carregar dados';
  const isPermissionError = errorMessage.includes('não tem permissão') || errorMessage.includes('não encontrado');

  if (error) {
    console.error('Erro ao buscar dados:', error);
  }

  const paeeData = data?.paee;
  const peis = data?.peis || [];

  const handleRequestReauthorization = async () => {
    try {
      const { error } = await supabase
        .from('paees')
        .update({
          authorization_status: 'pending',
          requires_reauthorization: false,
          last_authorization_change: new Date().toISOString()
        })
        .eq('id', paee_id);

      if (error) throw error;

      toast({
        title: 'Solicitação enviada',
        description: 'A autorização foi solicitada novamente.'
      });

      // Atualizar dados
      queryClient.invalidateQueries({ queryKey: ['paee-peis', paee_id] });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: 'Erro ao solicitar novamente',
        description: error.message
      });
    }
  };

  if (loading) {
    return <LoadingWithProgress message="Carregando PEIs" />;
  }

  if (isError) {
    return (
      <MainLayout>
        <div className="container mx-auto py-8">
          <Button onClick={() => navigate('/dashboard')} variant="outline" className="mb-6">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar ao Dashboard
          </Button>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center space-y-4">
                <h3 className="text-lg font-semibold">
                  {isPermissionError ? 'Acesso Negado' : 'Erro ao Carregar'}
                </h3>
                <p className="text-muted-foreground">
                  {errorMessage}
                </p>
                {isPermissionError && (
                  <p className="text-sm text-muted-foreground">
                    Verifique se você tem permissão para visualizar este PAEE ou entre em contato com o administrador.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="container mx-auto p-4 md:p-6 space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate('/peis')}
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold">PEIs do Estudante</h1>
              <p className="text-muted-foreground">
                {paeeData?.student?.name} 
                {paeeData?.student?.identifier ? 
                  ` (${paeeData.student.identifier})` : 
                  ' (Matrícula não cadastrada)'
                }
                {peis.length > 0 && ` - ${peis.length} PEI${peis.length > 1 ? 's' : ''} cadastrado${peis.length > 1 ? 's' : ''}`}
              </p>
            </div>
          </div>

          {/* Botão de re-solicitação se autorização foi negada */}
          {paeeData?.authorization_status === 'denied' && (
            <div className="flex items-center gap-2">
              <Badge variant="destructive">Autorização Negada</Badge>
              <Button
                variant="outline"
                size="sm"
                onClick={handleRequestReauthorization}
              >
                <RefreshCw className="mr-2 h-4 w-4" />
                Solicitar Novamente
              </Button>
            </div>
          )}
        </div>

        <div className="space-y-6">
          {peis.map(pei => {
            const peiDisciplines = (pei as any).pei_disciplines || [];
            
            // 🔍 DEBUG COMPLETO: Verificar estrutura de dados no render
            console.log('🔍 [PAEEPEIs Render] Dados do PEI:', {
              peiId: pei.id,
              courseName: pei.course?.name,
              disciplinesCount: peiDisciplines.length,
              disciplinesRaw: peiDisciplines,
              disciplinesWithPeas: peiDisciplines.filter((d: any) => {
                const peasArray = Array.isArray(d.peas) ? d.peas : [];
                return peasArray.length > 0;
              }),
              allPeas: peiDisciplines.flatMap((d: any) => Array.isArray(d.peas) ? d.peas : []),
              allRais: peiDisciplines.flatMap((d: any) => {
                const peasArray = Array.isArray(d.peas) ? d.peas : [];
                return peasArray.flatMap((p: any) => Array.isArray(p.rais) ? p.rais : []);
              })
            });
            
            const totalPEAs = peiDisciplines.reduce((acc: number, disc: any) => {
              const peasArray = Array.isArray(disc.peas) ? disc.peas : [];
              return acc + peasArray.length;
            }, 0);
            const emElaboracao = peiDisciplines.reduce((acc: number, disc: any) => {
              const peasArray = Array.isArray(disc.peas) ? disc.peas : [];
              return acc + peasArray.filter((p: any) => p.status === 'Em elaboração').length;
            }, 0);
            const concluidos = peiDisciplines.reduce((acc: number, disc: any) => {
              const peasArray = Array.isArray(disc.peas) ? disc.peas : [];
              return acc + peasArray.filter((p: any) => p.status === 'concluído').length;
            }, 0);

            return (
              <Card key={pei.id} className="hover:shadow-md transition-shadow overflow-hidden">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-lg line-clamp-2">{pei.course?.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {pei.turno} · {pei.school_semester}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Coordenador: {pei.course?.coordenador?.name || 'Não atribuído'}
                      </p>
                    </div>
                    <div className="flex flex-col gap-1 shrink-0">
                      <Badge 
                        variant={
                          pei.status === 'concluído' ? 'default' :
                          pei.status === 'Em elaboração' ? 'secondary' :
                          'outline'
                        }
                      >
                        {pei.status}
                      </Badge>
                      {totalPEAs > 0 && (
                        <Badge variant="outline" className="text-xs">
                          {totalPEAs} PEA{totalPEAs > 1 ? 's' : ''}
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigate(`/pei-consolidated/${pei.id}`, {
                        state: { from: '/paee-peis/' + paee_id }
                      })}
                    >
                      <Eye className="mr-2 h-4 w-4" />
                      Visualizar PEI
                    </Button>
                    <RoleBasedAccess 
                      requiredPermissions={['edit_pei', 'add_pei']} 
                      requireAll={true}
                      fallback={null}
                    >
                      <Button
                        size="sm"
                        onClick={() => navigate(`/pei-modules/${pei.id}`)}
                      >
                        <Pencil className="mr-2 h-4 w-4" />
                        Editar PEI
                      </Button>
                    </RoleBasedAccess>

                    {/* Dropdown Ver PEAs */}
                    {(() => {
                      const hasPeas = peiDisciplines.some((d: any) => {
                        const peasArray = Array.isArray(d.peas) ? d.peas : [];
                        return peasArray.length > 0;
                      });
                      console.log('🔍 [PAEEPEIs] Verificando botão Ver PEAs:', {
                        peiId: pei.id,
                        courseName: pei.course?.name,
                        disciplinesCount: peiDisciplines.length,
                        hasPeas,
                        disciplinesWithPeas: peiDisciplines.filter((d: any) => {
                          const peasArray = Array.isArray(d.peas) ? d.peas : [];
                          return peasArray.length > 0;
                        }).map((d: any) => ({
                          disciplineId: d.id,
                          name: d.discipline?.name,
                          peasCount: Array.isArray(d.peas) ? d.peas.length : 0,
                          peas: d.peas
                        }))
                      });
                      return null;
                    })()}
                    
                    {peiDisciplines.some((d: any) => {
                      const peasArray = Array.isArray(d.peas) ? d.peas : [];
                      return peasArray.length > 0;
                    }) && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="outline" size="sm">
                            <FileText className="mr-2 h-4 w-4" />
                            Ver PEAs ({peiDisciplines.filter((d: any) => {
                              const peasArray = Array.isArray(d.peas) ? d.peas : [];
                              return peasArray.length > 0;
                            }).length})
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start" className="w-80">
                          {peiDisciplines
                            .filter((d: any) => {
                              const peasArray = Array.isArray(d.peas) ? d.peas : [];
                              return peasArray.length > 0;
                            })
                            .map((discipline: any) => {
                              const peasArray = Array.isArray(discipline.peas) ? discipline.peas : [];
                              const pea = peasArray[0];
                              if (!pea) return null;
                              return (
                                <DropdownMenuItem
                                  key={discipline.id}
                                  onClick={() => navigate(`/pea-consolidated/${pea.id}`, {
                                    state: { from: '/paee-peis/' + paee_id }
                                  })}
                                  className="flex items-center justify-between gap-2 cursor-pointer"
                                >
                                  <span className="truncate">{discipline.discipline?.name || 'Sem nome'}</span>
                                  <Badge variant={getStatusVariant(pea.status)} className="shrink-0 text-xs">
                                    {getStatusLabel(pea.status)}
                                  </Badge>
                                </DropdownMenuItem>
                              );
                            })}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}

                    {/* Dropdown Ver RAIs */}
                    {(() => {
                      const hasRais = peiDisciplines.some((d: any) => {
                        const peasArray = Array.isArray(d.peas) ? d.peas : [];
                        return peasArray.some((pea: any) => pea.rais && pea.rais.length > 0);
                      });
                      console.log('🔍 [PAEEPEIs] Verificando botão Ver RAIs:', {
                        peiId: pei.id,
                        courseName: pei.course?.name,
                        hasRais,
                        disciplinesWithRais: peiDisciplines.filter((d: any) => {
                          const peasArray = Array.isArray(d.peas) ? d.peas : [];
                          return peasArray.some((pea: any) => pea.rais && pea.rais.length > 0);
                        }).map((d: any) => ({
                          disciplineId: d.id,
                          name: d.discipline?.name,
                          peas: (Array.isArray(d.peas) ? d.peas : []).map((p: any) => ({
                            peaId: p.id,
                            raisCount: p.rais?.length || 0,
                            rais: p.rais
                          }))
                        }))
                      });
                      return null;
                    })()}
                    {peiDisciplines.some((d: any) => {
                      const peasArray = Array.isArray(d.peas) ? d.peas : [];
                      return peasArray.some((pea: any) => pea.rais && pea.rais.length > 0);
                    }) && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="outline" size="sm">
                            <Calendar className="mr-2 h-4 w-4" />
                            Ver RAIs ({
                              peiDisciplines.filter((d: any) => {
                                const peasArray = Array.isArray(d.peas) ? d.peas : [];
                                return peasArray.some((pea: any) => pea.rais && pea.rais.length > 0);
                              }).length
                            })
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start" className="w-80">
                          {peiDisciplines
                            .filter((d: any) => {
                              const peasArray = Array.isArray(d.peas) ? d.peas : [];
                              return peasArray.some((pea: any) => pea.rais && pea.rais.length > 0);
                            })
                            .map((discipline: any) => {
                              const peasArray = Array.isArray(discipline.peas) ? discipline.peas : [];
                              const peaWithRai = peasArray.find((pea: any) => pea.rais && pea.rais.length > 0);
                              const rai = peaWithRai?.rais[0];
                              return (
                                <DropdownMenuItem
                                  key={discipline.id}
                                  onClick={() => navigate(`/rai-consolidated/${rai.id}`, {
                                    state: { from: '/paee-peis/' + paee_id }
                                  })}
                                  className="flex items-center justify-between gap-2 cursor-pointer"
                                >
                                  <span className="truncate">{discipline.discipline?.name || 'Sem nome'}</span>
                                  <Badge variant={getStatusVariant(rai.status)} className="shrink-0 text-xs">
                                    {getStatusLabel(rai.status)}
                                  </Badge>
                                </DropdownMenuItem>
                              );
                            })}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </div>

                  {/* Listagem de PEAs */}
                  {totalPEAs > 0 && (
                    <div className="border-t pt-3">
                      <p className="text-sm font-semibold mb-2">
                        PEAs das Disciplinas ({emElaboracao} em elaboração, {concluidos} concluídos)
                      </p>
                      <div className="space-y-2">
                        {peiDisciplines.map((disc: any) => {
                          const peasArray = Array.isArray(disc.peas) ? disc.peas : [];
                          if (peasArray.length === 0) return null;
                          
                          return peasArray.map((pea: any) => {
                            const needsReview = pea.pei_updated_at && 
                              new Date(pea.pei_updated_at) > new Date(pea.updated_at);

                            return (
                              <div 
                                key={pea.id} 
                                className={`flex items-center justify-between p-2 rounded-md border ${
                                  needsReview ? 'border-orange-500 bg-orange-50 dark:bg-orange-950/20' : 'bg-muted/50'
                                }`}
                              >
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-medium truncate">
                                    {disc.discipline?.name}
                                  </p>
                                  <p className="text-xs text-muted-foreground truncate">
                                    Docente: {pea.teacher?.name || 'Não atribuído'}
                                  </p>
                                  <div className="flex gap-1 mt-1">
                                    <Badge 
                                      variant={pea.status === 'concluído' ? 'default' : 'secondary'}
                                      className="text-xs"
                                    >
                                      {pea.status}
                                    </Badge>
                                    {needsReview && (
                                      <Badge variant="destructive" className="text-xs">
                                        PEI atualizado
                                      </Badge>
                                    )}
                                  </div>
                                </div>
                                <div className="flex gap-1 ml-2">
                                  <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                      <Button size="sm" variant="outline">
                                        <Eye className="h-3 w-3 mr-1" />
                                        Ver
                                      </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end" className="w-48">
                                      <DropdownMenuItem 
                                        onClick={() => navigate(`/pea-consolidated/${pea.id}`)}
                                        className="cursor-pointer"
                                      >
                                        <FileText className="mr-2 h-4 w-4" />
                                        Ver PEA
                                      </DropdownMenuItem>
                                      
                                      {pea.rais && pea.rais.length > 0 && (
                                        <DropdownMenuItem 
                                          onClick={() => navigate(`/rai-consolidated/${pea.rais[0].id}`)}
                                          className="cursor-pointer"
                                        >
                                          <Calendar className="mr-2 h-4 w-4" />
                                          <span className="flex-1">Ver RAI</span>
                                          <Badge variant="outline" className="ml-2 text-xs">
                                            {pea.rais[0].status}
                                          </Badge>
                                        </DropdownMenuItem>
                                      )}
                                    </DropdownMenuContent>
                                  </DropdownMenu>
                                  
                                  {data?.editablePEAs?.includes(pea.id) && (
                                    <Button
                                      size="sm"
                                      onClick={() => navigate(`/pea-modules/${pea.id}`)}
                                    >
                                      <Pencil className="h-3 w-3" />
                                    </Button>
                                  )}
                                </div>
                              </div>
                            );
                          });
                        })}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        {loading && (
          <div className="space-y-6">
            {[1, 2].map(i => (
              <Card key={i}>
                <CardHeader>
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/2" />
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex gap-2">
                    <Skeleton className="h-10 w-32" />
                    <Skeleton className="h-10 w-32" />
                  </div>
                  <Skeleton className="h-32 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {peis.length === 0 && !loading && (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              Nenhum PEI encontrado para este PAEE.
            </CardContent>
          </Card>
        )}
      </div>
    </MainLayout>
  );
};

export default PAEEPEIs;
