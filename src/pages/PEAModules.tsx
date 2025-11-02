import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import { ModuleSidebar } from '@/components/peis/modules/ModuleSidebar';
import { ModuleProgress } from '@/components/peis/modules/ModuleProgress';
import { usePEAModule } from '@/hooks/usePEAModule';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Menu } from 'lucide-react';
import { Module1Form } from '@/components/peis/modules/pea/Module1Form';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { StudentInfoHeader } from '@/components/peis/modules/StudentInfoHeader';
import { StickyModuleHeader } from '@/components/peis/modules/StickyModuleHeader';
import { CommentsSection } from '@/components/peis/modules/CommentsSection';
import { ModuleContributors } from '@/components/peis/modules/ModuleContributors';
import { useRAIs } from '@/hooks/useRAIs';

const PEAModules: React.FC = () => {
  const { pea_id } = useParams<{ pea_id: string }>();
  const navigate = useNavigate();
  const { module, loading, saveModule } = usePEAModule(pea_id!);
  const isMobile = useIsMobile();
  const { toast } = useToast();
  const { createRAI } = useRAIs();
  const [formData, setFormData] = useState(module?.module_data || {});
  const [peiId, setPeiId] = useState<string | null>(null);
  const [paeeId, setPaeeId] = useState<string | null>(null);
  const [studentInfo, setStudentInfo] = useState<any>(null);
  const moduleHeaderRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchPEIInfo = async () => {
      if (!pea_id) return;

      const { data: peaData, error: peaError } = await supabase
        .from('peas')
        .select('id, pei_discipline_id')
        .eq('id', pea_id)
        .maybeSingle();

      if (peaError || !peaData?.pei_discipline_id) {
        console.error('Erro ao buscar PEA:', peaError);
        return;
      }

      const { data: peiDisciplineData, error: peiDisciplineError } = await supabase
        .from('pei_disciplines')
        .select('id, pei_id')
        .eq('id', peaData.pei_discipline_id)
        .maybeSingle();

      if (peiDisciplineError || !peiDisciplineData?.pei_id) {
        console.error('Erro ao buscar PEI Discipline:', peiDisciplineError);
        return;
      }

      const { data: peiData, error: peiError } = await supabase
        .from('peis')
        .select('id, turno, school_semester, paee_id, course_period_id')
        .eq('id', peiDisciplineData.pei_id)
        .maybeSingle();

      if (peiError || !peiData) {
        console.error('Erro ao buscar PEI:', peiError);
        return;
      }

      const { data: studentData } = await supabase
        .from('paees')
        .select('student:users!paees_student_id_fkey(id, name, identifier)')
        .eq('id', peiData.paee_id)
        .maybeSingle();

      const { data: coursePeriodData } = await supabase
        .from('course_periods')
        .select('period_number, period_type, course:courses(name)')
        .eq('id', peiData.course_period_id)
        .maybeSingle();

      setPeiId(peiData.id);
      setPaeeId(peiData.paee_id);
      console.log('✅ PAEE ID capturado:', peiData.paee_id);
      console.log('✅ PEI ID capturado:', peiData.id);
      
      setStudentInfo({
        studentName: (studentData as any)?.student?.name || 'N/A',
        studentIdentifier: (studentData as any)?.student?.identifier || 'N/A',
        courseName: (coursePeriodData as any)?.course?.name || 'N/A',
        periodNumber: coursePeriodData?.period_number,
        periodType: coursePeriodData?.period_type as 'year' | 'period',
        turno: peiData.turno,
        schoolSemester: peiData.school_semester
      });
    };

    fetchPEIInfo();
  }, [pea_id]);

  useEffect(() => {
    if (module?.module_data) {
      setFormData(module.module_data);
    }
  }, [module]);

  const handleSave = async (completed: boolean = false) => {
    const result = await saveModule(formData, completed);
    if (result) {
      if (completed && pea_id) {
        // Verificar se já existe RAI para este PEA
        const { data: existingRai } = await supabase
          .from('rais')
          .select('id')
          .eq('pea_id', pea_id)
          .maybeSingle();
        
        if (!existingRai) {
          // Criar RAI automaticamente (mas não navegar para ele)
          const newRai = await createRAI(pea_id);
          if (newRai) {
            toast({
              title: "PEA concluído com sucesso",
              description: "O RAI foi criado e estará disponível para preenchimento após o prazo definido."
            });
          }
        }
        
        // SEMPRE voltar para detalhes do PAEE após conclusão
        if (paeeId) {
          navigate(`/paees/${paeeId}/peis`);
        } else {
          console.error('❌ PAEE ID não encontrado');
          toast({
            title: "Erro de navegação",
            description: "Não foi possível retornar aos detalhes do PAEE.",
            variant: "destructive"
          });
          navigate(-1);
        }
        return;
      }
      
      toast({
        title: completed ? "PEA concluído com sucesso" : "Dados salvos",
        description: completed ? "O PEA foi marcado como concluído." : "Suas alterações foram salvas automaticamente."
      });
    }
  };

  const handleBack = () => {
    if (paeeId) {
      navigate(`/paees/${paeeId}/peis`);
    } else {
      navigate(-1);
    }
  };

  const handleFormChange = (data: any) => {
    setFormData(data);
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
        moduleNumber={1}
        moduleTitle="Plano de ensino adaptado"
        saving={false}
        type="PEA"
        targetRef={moduleHeaderRef}
      />
      <div className="flex gap-6">
        {!isMobile && (
          <div className="w-72 shrink-0">
            <Card>
              <CardContent className="p-4">
                <ModuleSidebar
                  currentModule={1}
                  onModuleChange={() => {}}
                  modules={module ? [module] : []}
                  type="pea"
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
              onClick={handleBack}
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div className="flex-1">
              <h1 className="text-2xl font-bold">
                Plano Educacional Adaptado (PEA)
              </h1>
              <p className="text-sm text-muted-foreground">
                Módulo 1: Plano de ensino adaptado
              </p>
            </div>
            <div className="w-64">
              <ModuleProgress modules={module ? [module] : []} totalModules={1} />
            </div>
          </div>

          {studentInfo && <StudentInfoHeader {...studentInfo} />}

          <ModuleContributors moduleType="pea" moduleId={module?.id} />

          <Card>
            <CardContent className="p-6">
              <Module1Form 
                data={formData} 
                onSave={handleFormChange}
              />
            </CardContent>
          </Card>

          {pea_id && <CommentsSection type="pea" id={pea_id} />}

          <div className="flex justify-between">
            <Button
              variant="outline"
              onClick={handleBack}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Voltar
            </Button>

            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => handleSave(false)}
              >
                <Save className="mr-2 h-4 w-4" />
                Salvar
              </Button>
              <Button
                onClick={() => handleSave(true)}
              >
                Salvar e Concluir
              </Button>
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
                currentModule={1}
                onModuleChange={() => {}}
                modules={module ? [module] : []}
                type="pea"
              />
            </SheetContent>
          </Sheet>
        )}
      </div>
    </MainLayout>
  );
};

export default PEAModules;
