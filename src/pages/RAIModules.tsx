import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import { ModuleSidebar } from '@/components/peis/modules/ModuleSidebar';
import { ModuleProgress } from '@/components/peis/modules/ModuleProgress';
import { useRAIModule } from '@/hooks/useRAIModule';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Menu } from 'lucide-react';
import { Module1Form } from '@/components/peis/modules/rai/Module1Form';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { StudentInfoHeader } from '@/components/peis/modules/StudentInfoHeader';
import { StickyModuleHeader } from '@/components/peis/modules/StickyModuleHeader';
import { CommentsSection } from '@/components/peis/modules/CommentsSection';
import { ModuleContributors } from '@/components/peis/modules/ModuleContributors';

const RAIModules: React.FC = () => {
  const { rai_id } = useParams<{ rai_id: string }>();
  const navigate = useNavigate();
  const { module, loading, saveModule } = useRAIModule(rai_id!);
  const isMobile = useIsMobile();
  const { toast } = useToast();
  const [formData, setFormData] = useState(module?.module_data || {});
  const [peiId, setPeiId] = useState<string | null>(null);
  const [paeeId, setPaeeId] = useState<string | null>(null);
  const [studentInfo, setStudentInfo] = useState<any>(null);
  const moduleHeaderRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchPEIInfo = async () => {
      if (!rai_id) return;

      const { data: raiData } = await supabase
        .from('rais')
        .select('id, pea_id')
        .eq('id', rai_id)
        .single();

      if (!raiData?.pea_id) return;

      const { data: peaData } = await supabase
        .from('peas')
        .select('id, pei_discipline_id')
        .eq('id', raiData.pea_id)
        .single();

      if (!peaData?.pei_discipline_id) return;

      const { data: peiDisciplineData } = await supabase
        .from('pei_disciplines')
        .select('id, pei_id')
        .eq('id', peaData.pei_discipline_id)
        .single();

      if (!peiDisciplineData?.pei_id) return;

      const { data: peiData } = await supabase
        .from('peis')
        .select('id, turno, school_semester, paee_id, course_period_id, course:courses(name)')
        .eq('id', peiDisciplineData.pei_id)
        .maybeSingle();

      if (!peiData) return;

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

      if (peiData) {
        setPeiId(peiData.id);
        setPaeeId(peiData.paee_id);
        setStudentInfo({
          studentName: (studentData as any)?.student?.name || 'N/A',
          studentIdentifier: (studentData as any)?.student?.identifier || 'N/A',
          courseName: (peiData as any)?.course?.name || 'N/A',
          periodNumber: coursePeriodData?.period_number,
          periodType: coursePeriodData?.period_type as 'year' | 'period',
          turno: peiData.turno,
          schoolSemester: peiData.school_semester
        });
      }
    };

    fetchPEIInfo();
  }, [rai_id]);

  useEffect(() => {
    if (module?.module_data) {
      setFormData(module.module_data);
    }
  }, [module]);

  const handleSave = async (completed: boolean = false) => {
    // Se está tentando concluir, verificar o prazo
    if (completed) {
      const { data: raiData } = await supabase
        .from('rais')
        .select('prazo_conclusao, created_at')
        .eq('id', rai_id)
        .single();

      if (raiData?.prazo_conclusao) {
        const now = new Date();
        const deadline = new Date(raiData.prazo_conclusao);
        const createdAt = new Date(raiData.created_at);
        const totalDays = Math.floor((deadline.getTime() - createdAt.getTime()) / (1000 * 60 * 60 * 24));
        const elapsedDays = Math.floor((now.getTime() - createdAt.getTime()) / (1000 * 60 * 60 * 24));
        const percentageElapsed = (elapsedDays / totalDays) * 100;

        // Bloquear conclusão se menos de 80% do prazo passou
        if (percentageElapsed < 80 && now < deadline) {
          toast({
            variant: "destructive",
            title: "Conclusão antecipada não permitida",
            description: `O RAI só pode ser concluído após ${Math.ceil(totalDays * 0.8)} dias da criação do PEA (atualmente ${elapsedDays} dias decorridos).`
          });
          return;
        }

        // Aviso se entre 80-100% do prazo
        if (percentageElapsed >= 80 && percentageElapsed < 100) {
          toast({
            title: "Atenção",
            description: `Você está concluindo o RAI antes do prazo ideal (${deadline.toLocaleDateString('pt-BR')}).`
          });
        }
      }
    }

    const result = await saveModule(formData, completed);
    if (result) {
      toast({
        title: completed ? "RAI concluído com sucesso" : "Dados salvos",
        description: completed ? "O RAI foi marcado como concluído." : "Suas alterações foram salvas automaticamente."
      });
      if (completed && paeeId) {
        navigate(`/paee-peis/${paeeId}`);
      }
    }
  };

  const handleFormChange = (data: any) => {
    setFormData(data);
  };

  const handleBack = () => {
    if (paeeId) {
      navigate(`/paee-peis/${paeeId}`);
    } else {
      navigate(-1);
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
      <div className="flex gap-6">
        {!isMobile && (
          <div className="w-72 shrink-0">
            <div className="sticky top-24 self-start">
            <Card>
              <CardContent className="p-4">
                <ModuleSidebar
                  currentModule={1}
                  onModuleChange={() => {}}
                  modules={module ? [module] : []}
                  type="rai"
                />
              </CardContent>
            </Card>
            </div>
          </div>
        )}

        <div className="flex-1">
          <StickyModuleHeader 
            moduleNumber={1}
            moduleTitle="Relatório de avaliação"
            saving={false}
            type="RAI"
            targetRef={moduleHeaderRef}
          />

          <div ref={moduleHeaderRef}>
            <div className="flex items-center gap-4 pb-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={handleBack}
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div className="flex-1">
                <h1 className="text-2xl font-bold">
                  Relatório de Avaliação da Implementação (RAI)
                </h1>
                <p className="text-sm text-muted-foreground">
                  Módulo 1: Relatório de avaliação
                </p>
              </div>
            </div>
            {studentInfo && <StudentInfoHeader {...studentInfo} />}
          </div>

          <div className="space-y-4">
            <ModuleContributors moduleType="rai" moduleId={module?.id} />

          <Card>
            <CardContent className="p-6">
              <Module1Form 
                data={formData} 
                onSave={handleFormChange}
              />
            </CardContent>
          </Card>

            {rai_id && <CommentsSection type="rai" id={rai_id} />}
          </div>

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
                type="rai"
              />
            </SheetContent>
          </Sheet>
        )}
      </div>
    </MainLayout>
  );
};

export default RAIModules;
