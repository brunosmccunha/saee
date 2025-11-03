import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import { ModuleSidebar } from '@/components/peis/modules/ModuleSidebar';
import { usePEAModule } from '@/hooks/usePEAModule';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Loader2, Pencil, Eye } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import { Module1Form } from '@/components/peis/modules/pea/Module1Form';
import { supabase } from '@/integrations/supabase/client';
import { StudentInfoHeader } from '@/components/peis/modules/StudentInfoHeader';
import { StickyModuleHeader } from '@/components/peis/modules/StickyModuleHeader';
import { CommentsSection } from '@/components/peis/modules/CommentsSection';
import { ReadOnlyFormWrapper } from '@/components/forms/ReadOnlyFormWrapper';
import { Badge } from '@/components/ui/badge';

const PEAView: React.FC = () => {
  const { pea_id } = useParams<{ pea_id: string }>();
  const navigate = useNavigate();
  const { module, loading } = usePEAModule(pea_id!);
  const isMobile = useIsMobile();
  const [paeeId, setPaeeId] = useState<string | null>(null);
  const [studentInfo, setStudentInfo] = useState<any>(null);

  useEffect(() => {
    const fetchPEIInfo = async () => {
      if (!pea_id) return;

      const { data: peaData, error } = await supabase
        .from('peas')
        .select(`
          id,
          pei_discipline:pei_disciplines(
            id,
            pei:peis(
              id,
              turno,
              school_semester,
              paee_id,
              course_period_id,
              course:courses(id, name),
              paee:paees(
                student:users!paees_student_id_fkey(id, name, identifier)
              )
            )
          )
        `)
        .eq('id', pea_id)
        .maybeSingle();

      if (error) {
        console.error('[PEAView] Erro ao buscar PEA:', error);
        return;
      }

      if (!peaData) return;

      const pei = (peaData as any)?.pei_discipline?.pei;
      const student = pei?.paee?.student;
      const course = pei?.course;

      console.log('[PEAView] PEA Data:', peaData);
      console.log('[PEAView] PEI:', pei);
      console.log('[PEAView] Student:', student);
      console.log('[PEAView] Course:', course);

      if (pei?.paee_id) {
        setPaeeId(pei.paee_id);
      }

      // Buscar dados do período se existir
      let periodNumber, periodType;
      if (pei?.course_period_id) {
        const { data: coursePeriodData } = await supabase
          .from('course_periods')
          .select('period_number, period_type')
          .eq('id', pei.course_period_id)
          .maybeSingle();
        
        periodNumber = coursePeriodData?.period_number;
        periodType = coursePeriodData?.period_type;
      }
      
      setStudentInfo({
        studentName: student?.name || 'N/A',
        studentIdentifier: student?.identifier || 'N/A',
        courseName: course?.name || 'N/A',
        periodNumber: periodNumber,
        periodType: periodType as 'year' | 'period',
        turno: pei?.turno,
        schoolSemester: pei?.school_semester
      });
    };

    fetchPEIInfo();
  }, [pea_id]);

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
        moduleTitle="Plano de ensino adaptado"
        saving={false}
        type="PEA"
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
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={handleBack}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div className="flex-1">
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold">
                  Plano Educacional Adaptado (PEA)
                </h1>
                <Badge variant="secondary">Visualização</Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                Módulo 1: Plano de ensino adaptado · Modo somente leitura
              </p>
            </div>
            <div className="flex gap-2">
              {paeeId && (
                <Button variant="outline" onClick={() => navigate(`/paee-view/${paeeId}`)}>
                  <Eye className="h-4 w-4 mr-2" />
                  Ver Estudante Completo
                </Button>
              )}
              <Button onClick={() => navigate(`/pea-modules/${pea_id}`)}>
                <Pencil className="h-4 w-4 mr-2" />
                Editar PEA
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

          {pea_id && <CommentsSection type="pea" id={pea_id} />}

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

export default PEAView;
