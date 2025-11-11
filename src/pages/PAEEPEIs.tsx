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

const fetchPAEEData = async (paeeId?: string) => {
  if (!paeeId) throw new Error('PAEE ID não fornecido');

  // Buscar usuário atual
  const { data: { user } } = await supabase.auth.getUser();
  const userEmail = user?.email;

  // Verificar se é admin
  const { data: isAdmin } = await supabase.rpc('is_system_admin', {
    user_email: userEmail || ''
  });

  // Buscar PAEE
  const { data: paee, error: paeeError } = await supabase
    .from('paees')
    .select(`
      *,
      student:users!paees_student_id_fkey(name, identifier)
    `)
    .eq('id', paeeId)
    .single();

  if (paeeError) throw paeeError;

  // OTIMIZADO: Buscar dados essenciais dos PEIs primeiro
  const { data: peisData, error: peisError } = await supabase
    .from('peis')
    .select(`
      id,
      status,
      turno,
      school_semester,
      course:courses!peis_course_id_fkey(
        name,
        coordenador:users!courses_coordenador_id_fkey(name)
      )
    `)
    .eq('paee_id', paeeId);

  if (peisError) throw peisError;
  if (!peisData || peisData.length === 0) {
    return { paee, peis: [] };
  }

  // OTIMIZADO: Buscar disciplinas e PEAs em batch usando IN
  const peiIds = peisData.map(p => p.id);
  
  // PASSO 1: Buscar pei_disciplines SEM o JOIN aninhado (contorna bug de RLS)
  const startDisciplines = performance.now();
  const { data: peiDisciplinesData, error: disciplinesError } = await supabase
    .from('pei_disciplines')
    .select('id, pei_id, discipline_id')
    .in('pei_id', peiIds);

  if (disciplinesError) {
    console.error('❌ [PAEEPEIs] Erro ao buscar pei_disciplines:', disciplinesError);
    throw disciplinesError;
  }

  // PASSO 2: Buscar disciplines SEPARADAMENTE (RLS funciona corretamente aqui)
  const disciplineIds = [...new Set((peiDisciplinesData || []).map(d => d.discipline_id))];
  let disciplinesMap = new Map();
  
  if (disciplineIds.length > 0) {
    const { data: disciplinesData, error: discError } = await supabase
      .from('disciplines')
      .select('id, name')
      .in('id', disciplineIds);
    
    if (discError) {
      console.error('❌ [PAEEPEIs] Erro ao buscar disciplines:', discError);
    } else if (disciplinesData) {
      disciplinesData.forEach(d => disciplinesMap.set(d.id, d));
      console.log(`✅ [PAEEPEIs] ${disciplinesData.length} disciplinas carregadas`);
    }
  }

  // PASSO 3: Fazer merge manual dos dados
  const enrichedPeiDisciplines = (peiDisciplinesData || []).map(pd => ({
    id: pd.id,
    pei_id: pd.pei_id,
    discipline: disciplinesMap.get(pd.discipline_id) || null
  }));

  console.log(`⏱️ [PAEEPEIs] Disciplinas carregadas em ${(performance.now() - startDisciplines).toFixed(0)}ms`);

  // BUSCAR PEAs SEPARADAMENTE
  const peiDisciplineIds = enrichedPeiDisciplines.map(d => d.id);
  
  let peasData: any[] = [];
  if (peiDisciplineIds.length > 0) {
    const startPeas = performance.now();
    const { data: peas, error: peasError } = await supabase
      .from('peas')
      .select(`
        id,
        status,
        pei_updated_at,
        updated_at,
        pei_discipline_id,
        teacher:users!peas_teacher_id_fkey(name, email)
      `)
      .in('pei_discipline_id', peiDisciplineIds);
    
    console.log(`⏱️ [PAEEPEIs] PEAs carregados em ${(performance.now() - startPeas).toFixed(0)}ms`);
    
    if (peasError) {
      console.error('❌ [PAEEPEIs] Erro ao buscar PEAs:', peasError);
    } else {
      peasData = peas || [];
      console.log(`✅ [PAEEPEIs] ${peasData.length} PEAs encontrados`);
    }
  }

  // Enriquecer disciplinas com seus PEAs
  const disciplinesWithPeas = enrichedPeiDisciplines.map(disc => ({
    ...disc,
    peas: peasData.filter(p => p.pei_discipline_id === disc.id)
  }));

  // BUSCAR RAIs SEPARADAMENTE para evitar erro 500
  const peaIds = disciplinesWithPeas
    .flatMap(d => d.peas)
    .map((p: any) => p.id)
    .filter(Boolean);

  let raisData: any[] = [];
  if (peaIds.length > 0) {
    const startRais = performance.now();
    const { data: rais, error: raisError } = await supabase
      .from('rais')
      .select('id, status, pea_id')
      .in('pea_id', peaIds);
    
    console.log(`⏱️ [PAEEPEIs] RAIs carregados em ${(performance.now() - startRais).toFixed(0)}ms`);
    
    if (raisError) {
      console.error('❌ [PAEEPEIs] Erro ao buscar RAIs:', raisError);
    } else {
      raisData = rais || [];
      console.log(`✅ [PAEEPEIs] ${raisData.length} RAIs encontrados`);
    }
  }

  // ENRIQUECER PEAs com seus RAIs
  const enrichedDisciplinesData = disciplinesWithPeas.map(disc => ({
    ...disc,
    peas: disc.peas.map((pea: any) => ({
      ...pea,
      rais: raisData.filter(r => r.pea_id === pea.id)
    }))
  }));

  console.log('✅ [PAEEPEIs] Dados enriquecidos:', {
    totalDisciplines: enrichedDisciplinesData.length,
    totalPEAs: enrichedDisciplinesData.flatMap(d => d.peas).length,
    totalRAIs: raisData.length
  });

  // Montar estrutura de dados manualmente usando dados enriquecidos
  const enrichedPeis = peisData.map(pei => ({
    ...pei,
    pei_disciplines: enrichedDisciplinesData.filter(d => d.pei_id === pei.id)
  }));

  // Determinar PEAs editáveis usando dados enriquecidos
  const editablePEAs: string[] = [];
  if (isAdmin) {
    // Admin pode editar tudo
    editablePEAs.push(...enrichedDisciplinesData.flatMap(d => {
      const peasArray = Array.isArray(d.peas) ? d.peas : [d.peas].filter(Boolean);
      return peasArray.map((p: any) => p.id);
    }));
  } else if (userEmail) {
    // Verificar quais PEAs o usuário é professor
    editablePEAs.push(
      ...enrichedDisciplinesData
        .flatMap(d => {
          const peasArray = Array.isArray(d.peas) ? d.peas : [d.peas].filter(Boolean);
          return peasArray;
        })
        .filter((pea: any) => pea?.teacher?.email === userEmail)
        .map((pea: any) => pea.id)
    );
  }

  return { paee, peis: enrichedPeis, editablePEAs };
};

const PAEEPEIs: React.FC = () => {
  const { paee_id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data, isLoading: loading, error } = useQuery({
    queryKey: ['paee-peis', paee_id],
    queryFn: () => fetchPAEEData(paee_id),
    enabled: !!paee_id,
    staleTime: 5 * 60 * 1000, // 5 minutos
    gcTime: 15 * 60 * 1000, // 15 minutos
    refetchOnWindowFocus: false,
  });

  // Exibir erro via toast se houver
  if (error) {
    console.error('Erro ao buscar dados:', error);
    toast({
      variant: "destructive",
      title: "Erro",
      description: (error as Error).message || "Não foi possível carregar os dados."
    });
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
        title: 'Re-solicitação enviada',
        description: `${paeeData?.student?.name} será notificado para autorizar novamente.`
      });

      // Recarregar dados
      queryClient.invalidateQueries({ queryKey: ['paee-peis', paee_id] });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Erro ao solicitar novamente',
        description: error.message
      });
    }
  };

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
            
            // DEBUG: Verificar estrutura dos dados
            console.log('🔍 [PAEEPEIs] PEI:', pei.id);
            console.log('🔍 [PAEEPEIs] Disciplines:', peiDisciplines.length);
            peiDisciplines.forEach((d: any, idx: number) => {
              console.log(`  📚 Disciplina ${idx}:`, {
                id: d.id,
                name: d.discipline?.name,
                hasPeas: !!d.peas,
                peasLength: Array.isArray(d.peas) ? d.peas.length : 0,
                peas: d.peas,
                hasRais: d.peas?.[0]?.rais ? true : false,
                raisLength: d.peas?.[0]?.rais?.length || 0
              });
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
            
            console.log('📊 [PAEEPEIs] Stats:', { totalPEAs, emElaboracao, concluidos });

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
                      onClick={() => navigate(`/pei-consolidated/${pei.id}`)}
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
                    {peiDisciplines.some((d: any) => d.peas && d.peas.length > 0) && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="outline" size="sm">
                            <FileText className="mr-2 h-4 w-4" />
                            Ver PEAs ({peiDisciplines.filter((d: any) => d.peas && d.peas.length > 0).length})
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start" className="w-80">
                          {peiDisciplines
                            .filter((d: any) => d.peas && d.peas.length > 0)
                            .map((discipline: any) => {
                              const pea = discipline.peas[0];
                              console.log('🔍 [Dropdown PEA] Discipline:', {
                                id: discipline.id,
                                discipline: discipline.discipline,
                                disciplineName: discipline.discipline?.name,
                                fullObject: discipline
                              });
                              return (
                                <DropdownMenuItem
                                  key={discipline.id}
                                  onClick={() => navigate(`/pea-consolidated/${pea.id}`)}
                                  className="flex items-center justify-between gap-2 cursor-pointer"
                                >
                                  <span className="truncate">{discipline.discipline?.name || 'Sem nome'}</span>
                                  <Badge variant={pea.status === 'concluído' ? 'default' : 'secondary'} className="shrink-0 text-xs">
                                    {pea.status}
                                  </Badge>
                                </DropdownMenuItem>
                              );
                            })}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}

                    {/* Dropdown Ver RAIs */}
                    {peiDisciplines.some((d: any) => d.peas?.[0]?.rais && d.peas[0].rais.length > 0) && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="outline" size="sm">
                            <Calendar className="mr-2 h-4 w-4" />
                            Ver RAIs ({peiDisciplines.filter((d: any) => d.peas?.[0]?.rais && d.peas[0].rais.length > 0).length})
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start" className="w-80">
                          {peiDisciplines
                            .filter((d: any) => d.peas?.[0]?.rais && d.peas[0].rais.length > 0)
                            .map((discipline: any) => {
                              const pea = discipline.peas[0];
                              const rai = pea.rais[0];
                              console.log('🔍 [Dropdown RAI] Discipline:', {
                                id: discipline.id,
                                discipline: discipline.discipline,
                                disciplineName: discipline.discipline?.name,
                                fullObject: discipline
                              });
                              return (
                                <DropdownMenuItem
                                  key={discipline.id}
                                  onClick={() => navigate(`/rai-consolidated/${rai.id}`)}
                                  className="flex items-center justify-between gap-2 cursor-pointer"
                                >
                                  <span className="truncate">{discipline.discipline?.name || 'Sem nome'}</span>
                                  <Badge variant={rai.status === 'concluído' ? 'default' : 'secondary'} className="shrink-0 text-xs">
                                    {rai.status}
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
