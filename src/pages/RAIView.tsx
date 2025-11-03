import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import { ModuleSidebar } from '@/components/peis/modules/ModuleSidebar';
import { ModuleProgress } from '@/components/peis/modules/ModuleProgress';
import { useRAIModule } from '@/hooks/useRAIModule';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Loader2, Pencil, Eye } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import { Module1Form } from '@/components/peis/modules/rai/Module1Form';
import { supabase } from '@/integrations/supabase/client';
import { StudentInfoHeader } from '@/components/peis/modules/StudentInfoHeader';
import { StickyModuleHeader } from '@/components/peis/modules/StickyModuleHeader';
import { CommentsSection } from '@/components/peis/modules/CommentsSection';
import { ReadOnlyFormWrapper } from '@/components/forms/ReadOnlyFormWrapper';
import { Badge } from '@/components/ui/badge';

const RAIView: React.FC = () => {
  const { rai_id } = useParams<{ rai_id: string }>();
  const navigate = useNavigate();
  const { module, loading } = useRAIModule(rai_id!);
  const isMobile = useIsMobile();
  const [paeeId, setPaeeId] = useState<string | null>(null);
  const [studentInfo, setStudentInfo] = useState<any>(null);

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
        .select('id, turno, school_semester, paee_id, course_period_id')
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
        setPaeeId(peiData.paee_id);
        setStudentInfo({
          studentName: (studentData as any)?.student?.name || 'N/A',
          studentIdentifier: (studentData as any)?.student?.identifier || 'N/A',
          courseName: (coursePeriodData as any)?.course?.name || 'N/A',
          periodNumber: coursePeriodData?.period_number,
          periodType: coursePeriodData?.period_type as 'year' | 'period',
          turno: peiData.turno,
          schoolSemester: peiData.school_semester
        });
      }
    };

    fetchPEIInfo();
  }, [rai_id]);

  const handleBack = () => {
    navigate(-1);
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
        moduleTitle="Relatório de avaliação"
        saving={false}
        type="RAI"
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
                  type="rai"
                />
              </CardContent>
            </Card>
          </div>
        )}

        <div className="flex-1 space-y-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={handleBack}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div className="flex-1">
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold">
                  Relatório de Avaliação da Implementação (RAI)
                </h1>
                <Badge variant="secondary">Visualização</Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                Módulo 1: Relatório de avaliação · Modo somente leitura
              </p>
            </div>
            <div className="flex gap-2">
              {paeeId && (
                <Button variant="outline" onClick={() => navigate(`/paee-view/${paeeId}`)}>
                  <Eye className="h-4 w-4 mr-2" />
                  Ver Estudante Completo
                </Button>
              )}
              <Button onClick={() => navigate(`/rai-modules/${rai_id}`)}>
                <Pencil className="h-4 w-4 mr-2" />
                Editar RAI
              </Button>
            </div>
          </div>

          {studentInfo && <StudentInfoHeader {...studentInfo} />}

          <Card>
            <CardContent className="p-6">
              <ReadOnlyFormWrapper isReadOnly={true}>
                <Module1Form data={module?.module_data || {}} onSave={() => {}} />
              </ReadOnlyFormWrapper>
            </CardContent>
          </Card>

          {rai_id && <CommentsSection type="rai" id={rai_id} />}

          <div className="flex justify-end">
            <Button variant="outline" onClick={handleBack}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Voltar
            </Button>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default RAIView;
