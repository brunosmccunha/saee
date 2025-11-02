import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import { ModuleSidebar } from '@/components/peis/modules/ModuleSidebar';
import { ModuleProgress } from '@/components/peis/modules/ModuleProgress';
import { usePEIModules } from '@/hooks/usePEIModules';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ArrowRight, Loader2, Bell } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Menu } from 'lucide-react';
import { Module7Form } from '@/components/peis/modules/pei/Module7Form';
import { Module8Form } from '@/components/peis/modules/pei/Module8Form';
import { Module9Form } from '@/components/peis/modules/pei/Module9Form';
import { Module10Form } from '@/components/peis/modules/pei/Module10Form';
import { Module11Form } from '@/components/peis/modules/pei/Module11Form';
import { supabase } from '@/integrations/supabase/client';
import { StudentInfoHeader } from '@/components/peis/modules/StudentInfoHeader';
import { StickyModuleHeader } from '@/components/peis/modules/StickyModuleHeader';
import { useToast } from '@/hooks/use-toast';

const getModuleTitle = (moduleNumber: number): string => {
  const titles: { [key: number]: string } = {
    7: 'Etapas para elaboração do PEI',
    8: 'Componentes curriculares',
    9: 'Equipe para elaboração',
    10: 'Caracterização do estudante',
    11: 'Plano de Ação'
  };
  return titles[moduleNumber] || '';
};

const PEIModulesPage: React.FC = () => {
  const { pei_id } = useParams<{ pei_id: string }>();
  const navigate = useNavigate();
  const [currentModule, setCurrentModule] = useState(7);
  const { modules, loading, saving, saveModule } = usePEIModules(pei_id!);
  const isMobile = useIsMobile();
  const [studentInfo, setStudentInfo] = useState<any>(null);
  const moduleHeaderRef = React.useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [currentModuleData, setCurrentModuleData] = useState<any>(null);
  const [isPeiFinalized, setIsPeiFinalized] = useState(false);

  useEffect(() => {
    const checkPeiStatus = async () => {
      if (!pei_id) return;
      const { data } = await supabase
        .from('peis')
        .select('status')
        .eq('id', pei_id)
        .single();
      setIsPeiFinalized(data?.status === 'concluído');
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
    // Salvar dados atuais antes de finalizar
    if (hasUnsavedChanges && currentModuleData) {
      await saveModule(currentModule, currentModuleData);
      setHasUnsavedChanges(false);
    }

    try {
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
          }
        }
      }

      toast({
        title: "PEI concluído com sucesso!",
        description: `${peasCreated} PEA(s) criado(s) para as disciplinas selecionadas.`
      });

      // 6. Redirecionar para a tela de visualização do PEI
      navigate(`/paee-peis/${studentInfo?.paeeId}`);

    } catch (error: any) {
      console.error('Erro ao finalizar PEI:', error);
      toast({
        variant: "destructive",
        title: "Erro ao finalizar PEI",
        description: error.message
      });
    }
  };

  const handleUpdatePEI = async () => {
    // Salvar dados atuais antes de atualizar
    if (hasUnsavedChanges && currentModuleData) {
      await saveModule(currentModule, currentModuleData, false);
      setHasUnsavedChanges(false);
    }

    try {
      // 1. Buscar disciplinas do Módulo 8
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

      // 2. Buscar pei_disciplines existentes
      const { data: existingPeiDiscs } = await supabase
        .from('pei_disciplines')
        .select('id, discipline_id')
        .eq('pei_id', pei_id);

      const existingDisciplineIds = existingPeiDiscs?.map(d => d.discipline_id) || [];

      // 3. Identificar disciplinas NOVAS (que não existiam antes)
      const newDisciplineIds = selectedDisciplineIds.filter(
        (id: string) => !existingDisciplineIds.includes(id)
      );

      // 4. Criar pei_disciplines para disciplinas novas
      const { data: userData } = await supabase.auth.getUser();
      const { data: currentUserData } = await supabase
        .from('users')
        .select('id')
        .eq('email', userData.user?.email)
        .single();

      if (newDisciplineIds.length > 0) {
        const peiDisciplinesToCreate = newDisciplineIds.map((disciplineId: string) => ({
          pei_id: pei_id,
          discipline_id: disciplineId,
          needs_adaptation: true,
          created_by: currentUserData?.id
        }));

        const { data: createdPeiDisciplines, error: createError } = await supabase
          .from('pei_disciplines')
          .insert(peiDisciplinesToCreate)
          .select();

        if (createError) throw createError;

        // 5. Criar PEAs para as novas disciplinas
        let peasCreated = 0;
        for (const peiDiscipline of createdPeiDisciplines || []) {
          const { data: teachers } = await supabase
            .from('user_disciplines')
            .select('user_id')
            .eq('discipline_id', peiDiscipline.discipline_id)
            .eq('active', true)
            .limit(1);

          if (teachers && teachers.length > 0) {
            await supabase
              .from('peas')
              .insert({
                pei_discipline_id: peiDiscipline.id,
                teacher_id: teachers[0].user_id,
                status: 'Em elaboração'
              });
            peasCreated++;
          }
        }

        if (peasCreated > 0) {
          toast({
            title: "PEI atualizado com sucesso!",
            description: `${peasCreated} novo(s) PEA(s) criado(s). Docentes serão notificados.`
          });
        }
      }

      // 6. Atualizar timestamp do PEI para notificar docentes
      await supabase
        .from('peis')
        .update({ updated_at: new Date().toISOString() })
        .eq('id', pei_id);

      // 7. Marcar PEAs existentes para revisão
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

      navigate(`/paee-peis/${studentInfo?.paeeId}`);

    } catch (error: any) {
      console.error('Erro ao atualizar PEI:', error);
      toast({
        variant: "destructive",
        title: "Erro ao atualizar PEI",
        description: error.message
      });
    }
  };

  const handleModuleChange = async (newModule: number) => {
    if (hasUnsavedChanges && currentModuleData) {
      await saveModule(currentModule, currentModuleData, false); // não marcar como concluído
    }
    setCurrentModule(newModule);
    setHasUnsavedChanges(false);
    setCurrentModuleData(null);
    // Rolar para o topo ao trocar de módulo
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveModule = async (markAsCompleted: boolean = false) => {
    if (!currentModuleData) {
      toast({
        variant: "destructive",
        title: "Nenhuma alteração para salvar"
      });
      return;
    }
    
    await saveModule(currentModule, currentModuleData, markAsCompleted);
    setHasUnsavedChanges(false);
    
    toast({
      title: markAsCompleted ? "Módulo concluído!" : "Módulo salvo",
      description: markAsCompleted 
        ? "O módulo foi marcado como concluído com sucesso." 
        : "As alterações foram salvas com sucesso."
    });
  };

  // Salvar ao sair da página
  useEffect(() => {
    const handleBeforeUnload = async (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedChanges]);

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
          onSave={(data) => {
            setHasUnsavedChanges(true);
            setCurrentModuleData(data);
          }}
          peiId={pei_id!}
        />;
      case 8:
        return <Module8Form 
          data={moduleData} 
          onSave={(data) => {
            setHasUnsavedChanges(true);
            setCurrentModuleData(data);
          }}
          peiId={pei_id!}
        />;
      case 9:
        return <Module9Form 
          data={moduleData} 
          onSave={(data) => {
            setHasUnsavedChanges(true);
            setCurrentModuleData(data);
          }}
        />;
      case 10:
        return <Module10Form 
          data={moduleData} 
          onSave={(data) => {
            setHasUnsavedChanges(true);
            setCurrentModuleData(data);
          }}
        />;
      case 11:
        return <Module11Form 
          data={moduleData} 
          onSave={(data) => {
            setHasUnsavedChanges(true);
            setCurrentModuleData(data);
          }}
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
      <StickyModuleHeader 
        moduleNumber={currentModule}
        moduleTitle={getModuleTitle(currentModule)}
        saving={saving}
        type="PEI"
        targetRef={moduleHeaderRef}
      />
      <div className="flex gap-6">
        {!isMobile && (
          <div className="w-72 shrink-0 relative" style={{ position: 'relative' }}>
            <Card className="relative">
              <CardContent className="p-4">
              <ModuleSidebar
                currentModule={currentModule}
                onModuleChange={handleModuleChange}
                modules={modules}
                type="pei"
              />
              </CardContent>
            </Card>
          </div>
        )}

        <div className="flex-1 space-y-4">
          <div ref={moduleHeaderRef} className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate(`/paee-peis/${studentInfo?.paeeId}`)}
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div className="flex-1">
              <h1 className="text-2xl font-bold">
                Módulo {currentModule}: {getModuleTitle(currentModule)}
              </h1>
              <p className="text-sm text-muted-foreground">
                PEI · {saving ? 'Salvando...' : 'Salvo automaticamente'}
              </p>
            </div>
            <div className="w-64">
              <ModuleProgress modules={modules} totalModules={5} />
            </div>
          </div>

          {studentInfo && <StudentInfoHeader {...studentInfo} />}

          <Card>
            <CardContent className="p-6">
              {renderModuleContent()}
            </CardContent>
          </Card>

          <div className="flex flex-col gap-3">
            <div className="flex justify-between items-center">
              <Button
                type="button"
                variant="outline"
                onClick={() => handleModuleChange(Math.max(7, currentModule - 1))}
                disabled={currentModule === 7}
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Módulo Anterior
              </Button>

              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleSaveModule(false)}
                  disabled={!hasUnsavedChanges || saving}
                >
                  {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  Salvar
                </Button>
                
                <Button
                  type="button"
                  onClick={() => handleSaveModule(true)}
                  disabled={!hasUnsavedChanges || saving}
                  className="bg-primary"
                >
                  {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  Marcar como Concluído
                </Button>
              </div>

              {currentModule === 11 ? (
                isPeiFinalized ? (
                  <Button
                    type="button"
                    onClick={handleUpdatePEI}
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    <Bell className="mr-2 h-4 w-4" />
                    Atualizar PEI e Notificar Docentes
                  </Button>
                ) : (
                  <Button
                    type="button"
                    onClick={handleFinalizePEI}
                    className="bg-green-600 hover:bg-green-700 text-white"
                  >
                    Concluir PEI e Criar PEAs
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                )
              ) : (
                <Button
                  type="button"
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

        {isMobile && (
          <Sheet>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="fixed bottom-4 right-4"
              >
                <Menu className="h-4 w-4" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left">
              <ModuleSidebar
                currentModule={currentModule}
                onModuleChange={handleModuleChange}
                modules={modules}
                type="pei"
              />
            </SheetContent>
          </Sheet>
        )}
      </div>
    </MainLayout>
  );
};

export default PEIModulesPage;
