import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import { ModuleSidebar } from '@/components/peis/modules/ModuleSidebar';
import { ModuleProgress } from '@/components/peis/modules/ModuleProgress';
import { usePEIModules } from '@/hooks/usePEIModules';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ArrowRight, Loader2, Bell, CheckCircle, XCircle, ChevronDown } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useIsMobile } from '@/hooks/use-mobile';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Menu } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Module7Form } from '@/components/peis/modules/pei/Module7Form';
import { Module8Form } from '@/components/peis/modules/pei/Module8Form';
import { Module9Form } from '@/components/peis/modules/pei/Module9Form';
import { Module10Form } from '@/components/peis/modules/pei/Module10Form';
import { Module11Form } from '@/components/peis/modules/pei/Module11Form';
import { supabase } from '@/integrations/supabase/client';
import { StudentInfoHeader } from '@/components/peis/modules/StudentInfoHeader';
import { StickyModuleHeader } from '@/components/peis/modules/StickyModuleHeader';
import { useToast } from '@/hooks/use-toast';
import { usePEIDisciplineRemoval } from '@/hooks/usePEIDisciplineRemoval';
import { ConfirmDisciplineRemovalDialog } from '@/components/peis/ConfirmDisciplineRemovalDialog';

const peiModulesList = [
  { number: 7, title: 'Etapas para elaboração do PEI' },
  { number: 8, title: 'Componentes curriculares' },
  { number: 9, title: 'Equipe para elaboração' },
  { number: 10, title: 'Caracterização do estudante' },
  { number: 11, title: 'Plano Educacional Individualizado' }
];

const getModuleTitle = (moduleNumber: number): string => {
  const module = peiModulesList.find(m => m.number === moduleNumber);
  return module?.title || '';
};

const PEIModulesPage: React.FC = () => {
  const { pei_id } = useParams<{ pei_id: string }>();
  const navigate = useNavigate();
  const [currentModule, setCurrentModule] = useState(7);
  const [pendingModuleData, setPendingModuleData] = useState<any>(null);
  const { modules, loading, saving, saveModule } = usePEIModules(pei_id!);
  const isMobile = useIsMobile();
  const [studentInfo, setStudentInfo] = useState<any>(null);
  const moduleHeaderRef = React.useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const [isPeiFinalized, setIsPeiFinalized] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const { checkPEARAIBeforeRemoval, logRemovalAndExecute, checking, removing } = usePEIDisciplineRemoval();
  const [removalDialogOpen, setRemovalDialogOpen] = useState(false);
  const [disciplinesToRemove, setDisciplinesToRemove] = useState<any[]>([]);
  const [removalReason, setRemovalReason] = useState('');

  useEffect(() => {
    const checkPeiStatus = async () => {
      if (!pei_id) return;
      const { data: peiData } = await supabase
        .from('peis')
        .select('status, paee_id')
        .eq('id', pei_id)
        .single();
      
      setIsPeiFinalized(peiData?.status === 'concluído');

      if (peiData?.paee_id) {
        const { data: paeeData } = await supabase
          .from('paees')
          .select('authorization_status')
          .eq('id', peiData.paee_id)
          .single();
        
        setIsAuthorized(paeeData?.authorization_status === 'authorized');
      }
    };
    checkPeiStatus();
  }, [pei_id]);

  useEffect(() => {
    const fetchStudentInfo = async () => {
      if (!pei_id) return;

      const { data: peiData } = await supabase
        .from('peis')
        .select('id, turno, school_semester, paee_id, course_period_id, course_id')
        .eq('id', pei_id)
        .single();

      if (!peiData) return;

      const { data: studentData } = await supabase
        .from('paees')
        .select('student:users!paees_student_id_fkey(id, name, identifier)')
        .eq('id', peiData.paee_id)
        .single();

      // Tentar buscar via course_period_id primeiro
      let courseName = 'N/A';
      let periodNumber = undefined;
      let periodType = undefined;

      if (peiData.course_period_id) {
        const { data: coursePeriodData } = await supabase
          .from('course_periods')
          .select('period_number, period_type, course:courses(name)')
          .eq('id', peiData.course_period_id)
          .maybeSingle();
        
        if (coursePeriodData) {
          courseName = (coursePeriodData as any)?.course?.name || 'N/A';
          periodNumber = coursePeriodData?.period_number;
          periodType = coursePeriodData?.period_type as 'year' | 'period';
        }
      }

      // Se não houver course_period_id ou não encontrou o nome, buscar pelo course_id
      if (courseName === 'N/A' && peiData.course_id) {
        const { data: courseData } = await supabase
          .from('courses')
          .select('name')
          .eq('id', peiData.course_id)
          .single();
        
        if (courseData) {
          courseName = courseData.name;
        }
      }

      if (peiData) {
        console.log('[PEI] Student data:', studentData);
        console.log('[PEI] Identifier:', (studentData as any)?.student?.identifier);
        
        setStudentInfo({
          paeeId: peiData.paee_id,
          studentName: (studentData as any)?.student?.name || 'N/A',
          studentIdentifier: (studentData as any)?.student?.identifier || 'Sem matrícula',
          courseName: courseName,
          periodNumber: periodNumber,
          periodType: periodType,
          turno: peiData.turno,
          schoolSemester: peiData.school_semester
        });
      }
    };

    fetchStudentInfo();
  }, [pei_id]);

  const handleFinalizePEI = async () => {
    try {
      // ✅ Salvar dados pendentes do módulo atual antes de finalizar
      if (pendingModuleData && hasModuleChanges(currentModule, pendingModuleData)) {
        console.log(`[PEI] Salvando módulo ${currentModule} antes de finalizar`);
        await saveModule(currentModule, pendingModuleData, false, true);
        setPendingModuleData(null);
      }

      // 1. Buscar disciplinas selecionadas do Módulo 8 (IDs de disciplines, não pei_disciplines)
      const module8Data = modules?.modules[8]?.data;
      const rawSelectedIds = module8Data?.disciplinas_selecionadas || [];
      
      // Limpar IDs inválidos (null, undefined, vazios)
      const selectedDisciplineIds = rawSelectedIds.filter(
        (id: string) => id && typeof id === 'string' && id.trim().length > 0
      );

      console.log('[PEIModules] Module 8 data:', module8Data);
      console.log('[PEIModules] Raw selected IDs:', rawSelectedIds);
      console.log('[PEIModules] Cleaned selected discipline IDs:', selectedDisciplineIds);

      if (selectedDisciplineIds.length === 0) {
        toast({
          variant: "destructive",
          title: "Nenhuma disciplina selecionada",
          description: "Selecione pelo menos uma disciplina no Módulo 8"
        });
        return;
      }

      // Validar que são IDs de disciplines VÁLIDOS
      const { data: disciplineDetails, error: validateError } = await supabase
        .from('disciplines')
        .select('id, name')
        .in('id', selectedDisciplineIds);

      if (validateError) throw validateError;

      if (!disciplineDetails || disciplineDetails.length === 0) {
        throw new Error('Nenhuma disciplina válida foi encontrada. Verifique as disciplinas selecionadas no Módulo 8.');
      }

      if (disciplineDetails.length !== selectedDisciplineIds.length) {
        console.error('[PEI] IDs selecionados:', selectedDisciplineIds);
        console.error('[PEI] Disciplinas encontradas:', disciplineDetails.map(d => d.id));
        throw new Error(`Algumas disciplinas selecionadas não existem no sistema. Encontradas: ${disciplineDetails.length} de ${selectedDisciplineIds.length}`);
      }

      console.log('[PEIModules] Disciplinas validadas:', disciplineDetails);

      // 2. Buscar dados do usuário logado
      const { data: { user } } = await supabase.auth.getUser();
      if (!user?.email) throw new Error('Usuário não autenticado');

      const { data: currentUserData, error: userError } = await supabase
        .from('users')
        .select('id')
        .eq('email', user.email)
        .single();

      if (userError || !currentUserData) {
        throw new Error('Dados do usuário não encontrados');
      }

      // 3. CRIAR registros em pei_disciplines para cada disciplina selecionada
      const peiDisciplinesToCreate = selectedDisciplineIds.map((disciplineId: string) => ({
        pei_id: pei_id,
        discipline_id: disciplineId,
        needs_adaptation: true,
        created_by: currentUserData.id
      }));

      const { data: createdPeiDisciplines, error: createError } = await supabase
        .from('pei_disciplines')
        .insert(peiDisciplinesToCreate)
        .select();

      if (createError) throw createError;

      // 4. Marcar PEI como concluído
      const { error: peiError } = await supabase
        .from('peis')
        .update({ 
          status: 'concluído',
          updated_at: new Date().toISOString()
        })
        .eq('id', pei_id);

      if (peiError) throw peiError;

      // 5. Criar PEAs usando os pei_disciplines recém-criados
      let peasCreated = 0;
      for (const peiDiscipline of createdPeiDisciplines || []) {
        // Buscar professores ativos da disciplina
        const { data: teachers } = await supabase
          .from('user_disciplines')
          .select('user_id')
          .eq('discipline_id', peiDiscipline.discipline_id)
          .eq('active', true)
          .limit(1);

        if (teachers && teachers.length > 0) {
          // Criar PEA com o ID correto do pei_discipline
          const { error: peaError } = await supabase
            .from('peas')
            .insert({
              pei_discipline_id: peiDiscipline.id,
              teacher_id: teachers[0].user_id,
              status: 'Em elaboração'
            });

          if (!peaError) {
            peasCreated++;
            
            // ✅ Criar notificação para o docente
            const disciplineName = disciplineDetails.find(
              d => d.id === peiDiscipline.discipline_id
            )?.name || 'Disciplina';
            
            const { data: createdPea } = await supabase
              .from('peas')
              .select('id')
              .eq('pei_discipline_id', peiDiscipline.id)
              .single();
            
            if (createdPea) {
              await supabase
                .from('notifications')
                .insert({
                  user_id: teachers[0].user_id,
                  type: 'pea_created',
                  title: 'Novo PEA criado',
                  message: `Um novo PEA foi criado para a disciplina "${disciplineName}". Por favor, preencha o plano de ensino adaptado.`,
                  document_type: 'pea',
                  document_id: createdPea.id
                });
            }
          }
        }
      }

      toast({
        title: "PEI concluído com sucesso!",
        description: `${peasCreated} PEA(s) criado(s) para as disciplinas selecionadas.`
      });

      // 6. Redirecionar para a tela de visualização do PEI com fallback seguro
      if (studentInfo?.paeeId) {
        navigate(`/paee-peis/${studentInfo.paeeId}`);
      } else {
        // Buscar paeeId do banco se não estiver disponível
        const { data: peiData } = await supabase
          .from('peis')
          .select('paee_id')
          .eq('id', pei_id)
          .single();
        
        if (peiData?.paee_id) {
          navigate(`/paee-peis/${peiData.paee_id}`);
        } else {
          navigate('/peis'); // fallback final
        }
      }

    } catch (error: any) {
      console.error('Erro ao finalizar PEI:', error);
      toast({
        variant: "destructive",
        title: "Erro ao finalizar PEI",
        description: error.message
      });
    }
  };

  const executeDisciplineRemoval = async (disciplineIds: string[]) => {
    const { data: existingPeiDiscs } = await supabase
      .from('pei_disciplines')
      .select('id, discipline_id')
      .eq('pei_id', pei_id);

    const peiDisciplinesToDelete = existingPeiDiscs?.filter(
      pd => disciplineIds.includes(pd.discipline_id)
    ).map(pd => pd.id) || [];
    
    if (peiDisciplinesToDelete.length > 0) {
      const { data: peasToDelete } = await supabase
        .from('peas')
        .select('id')
        .in('pei_discipline_id', peiDisciplinesToDelete);
      
      if (peasToDelete && peasToDelete.length > 0) {
        const peaIds = peasToDelete.map(p => p.id);
        
        await supabase
          .from('notifications')
          .delete()
          .eq('document_type', 'pea')
          .in('document_id', peaIds);
      }
      
      await supabase
        .from('peas')
        .delete()
        .in('pei_discipline_id', peiDisciplinesToDelete);
      
      await supabase
        .from('pei_disciplines')
        .delete()
        .in('id', peiDisciplinesToDelete);
    }
  };

  const handleConfirmRemoval = async () => {
    const success = await logRemovalAndExecute(
      pei_id!,
      disciplinesToRemove,
      removalReason
    );
    
    if (success) {
      await executeDisciplineRemoval(disciplinesToRemove.map(d => d.disciplineId));
      setRemovalDialogOpen(false);
      setRemovalReason('');
      setDisciplinesToRemove([]);
      window.location.reload();
    }
  };

  const handleUpdatePEI = async () => {
    try {
      // ✅ Salvar dados pendentes do módulo atual antes de atualizar
      if (pendingModuleData && hasModuleChanges(currentModule, pendingModuleData)) {
        console.log(`[PEI] Salvando módulo ${currentModule} antes de atualizar`);
        await saveModule(currentModule, pendingModuleData, false, true);
        setPendingModuleData(null);
      }

      const module8Data = modules?.modules[8]?.data;
      const selectedDisciplineIds = (module8Data?.disciplinas_selecionadas || []).filter(
        (id: string) => id && typeof id === 'string' && id.trim().length > 0
      );

      if (selectedDisciplineIds.length === 0) {
        toast({
          variant: "destructive",
          title: "Nenhuma disciplina selecionada",
          description: "Selecione pelo menos uma disciplina no Módulo 8"
        });
        return;
      }

      const { data: existingPeiDiscs } = await supabase
        .from('pei_disciplines')
        .select('id, discipline_id')
        .eq('pei_id', pei_id);

      console.log('[DEBUG] Existing pei_disciplines:', existingPeiDiscs);

      const existingDisciplineIds = (existingPeiDiscs?.map(d => String(d.discipline_id)) || []);
      console.log('[DEBUG] Existing discipline IDs:', existingDisciplineIds);
      console.log('[DEBUG] Selected discipline IDs:', selectedDisciplineIds);

      const removedDisciplineIds = existingDisciplineIds.filter(
        (id: string) => !selectedDisciplineIds.map(sid => String(sid)).includes(id)
      );
      console.log('[DEBUG] Removed discipline IDs:', removedDisciplineIds);

      if (removedDisciplineIds.length > 0) {
        const removalInfo = await checkPEARAIBeforeRemoval(
          pei_id!,
          removedDisciplineIds
        );
        
        const hasAnyPEARAI = removalInfo.some(info => info.hasPEA || info.hasRAI);
        
        if (hasAnyPEARAI) {
          setDisciplinesToRemove(removalInfo);
          setRemovalDialogOpen(true);
          return;
        }
        
        await executeDisciplineRemoval(removedDisciplineIds);
        toast({
          title: "Disciplinas removidas",
          description: `${removedDisciplineIds.length} disciplina(s) removida(s).`
        });
      }

      const newDisciplineIds = selectedDisciplineIds
        .map(id => String(id))
        .filter((id: string) => !existingDisciplineIds.includes(id));
      
      console.log('[DEBUG] New discipline IDs to insert:', newDisciplineIds);

      const { data: userData } = await supabase.auth.getUser();
      const { data: currentUserData } = await supabase
        .from('users')
        .select('id')
        .eq('email', userData.user?.email)
        .single();

      if (newDisciplineIds.length > 0) {
        const { data: createdPeiDisciplines, error: createError } = await supabase
          .rpc('manage_pei_disciplines_secure', {
            p_pei_id: pei_id,
            p_discipline_ids: newDisciplineIds,
            p_created_by: currentUserData?.id
          }) as { data: Array<{ id: string; discipline_id: string; pei_id: string; needs_adaptation: boolean; created_by: string }> | null; error: any };

        if (createError) throw createError;

        let peasCreated = 0;
        for (const peiDiscipline of createdPeiDisciplines || []) {
          const { data: teachers } = await supabase
            .from('user_disciplines')
            .select('user_id')
            .eq('discipline_id', peiDiscipline.discipline_id)
            .eq('active', true)
            .limit(1);

          if (teachers && teachers.length > 0) {
            const { data: newPea } = await supabase
              .from('peas')
              .insert({
                pei_discipline_id: peiDiscipline.id,
                teacher_id: teachers[0].user_id,
                status: 'Em elaboração'
              })
              .select()
              .single();
            
            if (newPea) {
              peasCreated++;
              const { data: disciplineInfo } = await supabase
                .from('disciplines')
                .select('name')
                .eq('id', peiDiscipline.discipline_id)
                .single();

              await supabase
                .from('notifications')
                .insert({
                  user_id: teachers[0].user_id,
                  type: 'pea_created',
                  title: 'Novo PEA criado',
                  message: `Um novo PEA foi criado para "${disciplineInfo?.name || 'disciplina'}". Preencha o plano adaptado.`,
                  document_type: 'pea',
                  document_id: newPea.id
                });
            }
          }
        }

        if (peasCreated > 0) {
          toast({
            title: "PEI atualizado!",
            description: `${peasCreated} novo(s) PEA(s) criado(s).`
          });
        }
      }

      await supabase
        .from('peis')
        .update({ updated_at: new Date().toISOString() })
        .eq('id', pei_id);

      // 9. Marcar PEAs existentes para revisão
      const { data: allPeiDisciplines } = await supabase
        .from('pei_disciplines')
        .select('id')
        .eq('pei_id', pei_id);

      if (allPeiDisciplines && allPeiDisciplines.length > 0) {
        const disciplineIds = allPeiDisciplines.map(d => d.id);
        await supabase
          .from('peas')
          .update({ pei_updated_at: new Date().toISOString() })
          .in('pei_discipline_id', disciplineIds);
      }

      toast({
        title: "Docentes notificados",
        description: "Todos os PEAs foram marcados para revisão."
      });

      // Redirecionar com fallback seguro
      if (studentInfo?.paeeId) {
        navigate(`/paee-peis/${studentInfo.paeeId}`);
      } else {
        // Buscar paeeId do banco se não estiver disponível
        const { data: peiData } = await supabase
          .from('peis')
          .select('paee_id')
          .eq('id', pei_id)
          .single();
        
        if (peiData?.paee_id) {
          navigate(`/paee-peis/${peiData.paee_id}`);
        } else {
          navigate('/peis'); // fallback final
        }
      }

    } catch (error: any) {
      console.error('Erro ao atualizar PEI:', error);
      toast({
        variant: "destructive",
        title: "Erro ao atualizar PEI",
        description: error.message
      });
    }
  };

  // ✅ Helper para detectar se realmente houve alteração nos dados
  const hasModuleChanges = (moduleNumber: number, newData: any): boolean => {
    if (!newData) return false;
    
    const savedData = modules?.modules[moduleNumber]?.data;
    
    // Se não existe dado salvo, qualquer dado novo é uma alteração
    if (!savedData || Object.keys(savedData).length === 0) {
      return Object.keys(newData).length > 0;
    }
    
    // Comparar JSON stringificado (ignora diferenças de ordem)
    return JSON.stringify(savedData) !== JSON.stringify(newData);
  };

  const handleModuleChange = async (newModule: number) => {
    // ✅ Só salvar se houver alterações REAIS
    if (pendingModuleData && hasModuleChanges(currentModule, pendingModuleData)) {
      console.log(`[PEI] Salvando módulo ${currentModule} (alterações detectadas)`);
      await saveModule(currentModule, pendingModuleData, false, true);
    } else if (pendingModuleData) {
      console.log(`[PEI] Módulo ${currentModule} não modificado, pulando salvamento`);
    }
    
    // Sempre limpar dados pendentes
    setPendingModuleData(null);
    
    // Trocar de módulo
    setCurrentModule(newModule);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleModuleDataChange = (data: any) => {
    // Armazena os dados em memória, não salva ainda
    setPendingModuleData(data);
  };

  const handleNextModule = async () => {
    // ✅ handleModuleChange já verifica alterações
    await handleModuleChange(Math.min(11, currentModule + 1));
  };

  // Scroll to top when module changes
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [currentModule]);

  const renderModuleContent = () => {
    // Aguardar módulos carregarem antes de renderizar
    if (!modules || !modules.modules) {
      return (
        <div className="flex items-center justify-center p-8">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      );
    }

    const moduleData = modules.modules[currentModule]?.data || {};
    
    console.log('[PEI] Rendering module:', currentModule);
    console.log('[PEI] Module data from DB:', moduleData);
    console.log('[PEI] All modules:', modules);
    
    switch (currentModule) {
      case 7:
        return <Module7Form 
          data={moduleData} 
          onSave={handleModuleDataChange}
          peiId={pei_id!}
        />;
      case 8:
        return <Module8Form 
          data={moduleData} 
          onSave={handleModuleDataChange}
          peiId={pei_id!}
        />;
      case 9:
        return <Module9Form 
          data={moduleData} 
          onSave={handleModuleDataChange}
        />;
      case 10:
        return <Module10Form 
          data={moduleData} 
          onSave={handleModuleDataChange}
        />;
      case 11:
        return <Module11Form 
          data={moduleData} 
          onSave={handleModuleDataChange}
        />;
      default:
        return <div>Módulo não encontrado</div>;
    }
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      {/* Header sticky */}
      <div className="sticky top-0 z-30 bg-background/95 backdrop-blur-sm border-b">
        <div className="px-4">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center gap-4 py-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                if (studentInfo?.paeeId) {
                  navigate(`/paee-peis/${studentInfo.paeeId}`);
                } else {
                  navigate(-1); // fallback para página anterior
                }
              }}
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
              <div className="flex-1">
                <h1 className="text-3xl font-bold">
                  Módulo {currentModule}: {getModuleTitle(currentModule)}
                </h1>
                <p className="text-base text-muted-foreground flex items-center gap-2">
                  PEI · 
                  {saving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span className="text-blue-600 dark:text-blue-400">Salvando...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle className="h-4 w-4" />
                      <span className="text-green-600 dark:text-green-400">Salvo</span>
                    </>
                  )}
                </p>
              </div>
            </div>
            <div className="pb-4">
              <ModuleProgress modules={modules} totalModules={5} currentModule={currentModule} startModule={7} />
            </div>
            <div className="pb-4">
              {studentInfo && <StudentInfoHeader {...studentInfo} />}
            </div>

            {/* Botões de navegação no topo */}
            <div className="flex justify-between items-center pb-4 border-b">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleModuleChange(Math.max(7, currentModule - 1))}
                disabled={currentModule === 7}
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Anterior
              </Button>

              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="ghost" size="sm" className="gap-1 h-auto py-1 px-2">
                    <span className="text-sm text-muted-foreground">
                      Módulo {currentModule} de 11 (PEI)
                    </span>
                    <ChevronDown className="h-3 w-3 text-muted-foreground" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-96 p-2" align="center">
                  <div className="grid gap-1">
                    {peiModulesList.map((module) => {
                      const isCompleted = modules?.modules[module.number]?.completed;
                      return (
                        <Button
                          key={module.number}
                          variant={currentModule === module.number ? "secondary" : "ghost"}
                          className="justify-start gap-2 h-auto py-2 px-3 text-left"
                          onClick={() => handleModuleChange(module.number)}
                        >
                          <span className="font-semibold shrink-0">{module.number}.</span>
                          <span className="flex-1 text-sm">{module.title}</span>
                          {isCompleted && (
                            <CheckCircle className="h-4 w-4 text-green-600 shrink-0" />
                          )}
                        </Button>
                      );
                    })}
                  </div>
                </PopoverContent>
              </Popover>

              {currentModule === 11 ? (
                isPeiFinalized ? (
                  <Button
                    size="sm"
                    onClick={handleUpdatePEI}
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    Atualizar PEI
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    onClick={handleFinalizePEI}
                    className="bg-green-600 hover:bg-green-700 text-white"
                  >
                    Finalizar PEI
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                )
              ) : (
                <Button
                  size="sm"
                  onClick={handleNextModule}
                >
                  Próximo
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Conteúdo com padding consistente */}
      <div className="px-4 pt-6 pb-6">
        <div className="max-w-7xl mx-auto space-y-6">
          <Card>
            <CardContent className="p-6">
              {renderModuleContent()}
            </CardContent>
          </Card>

          <div className="flex justify-between">
            <Button
              variant="outline"
              onClick={() => navigate(`/pei-consolidated/${pei_id}`)}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Voltar
            </Button>

            {currentModule === 11 ? (
              isPeiFinalized ? (
                <Button
                  onClick={handleUpdatePEI}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  <Bell className="mr-2 h-4 w-4" />
                  Atualizar PEI e Notificar Docentes
                </Button>
              ) : (
                <Button
                  onClick={handleFinalizePEI}
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  Concluir PEI e Criar PEAs
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              )
            ) : (
              <Button
                onClick={() => handleModuleChange(Math.min(11, currentModule + 1))}
                disabled={currentModule === 11}
              >
                Próximo Módulo
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </div>

      <ConfirmDisciplineRemovalDialog
        open={removalDialogOpen}
        onOpenChange={setRemovalDialogOpen}
        disciplines={disciplinesToRemove}
        removalReason={removalReason}
        onRemovalReasonChange={setRemovalReason}
        onConfirm={handleConfirmRemoval}
        loading={removing}
      />
    </MainLayout>
  );
};

export default PEIModulesPage;
