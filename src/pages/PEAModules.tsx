import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import { ModuleSidebar } from '@/components/peis/modules/ModuleSidebar';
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
import { ModuleContributors } from '@/components/peis/modules/ModuleContributors';

import { cn } from '@/lib/utils';

const PEAModules: React.FC = () => {
  const { pea_id } = useParams<{ pea_id: string }>();
  const navigate = useNavigate();
  const { module, loading, saveModule } = usePEAModule(pea_id!);
  const isMobile = useIsMobile();
  const { toast } = useToast();
  
  const [formData, setFormData] = useState(module?.module_data || {});
  const [peiId, setPeiId] = useState<string | null>(null);
  const [paeeId, setPaeeId] = useState<string | null>(null);
  const [studentInfo, setStudentInfo] = useState<any>(null);
  const [peiNeedsReview, setPeiNeedsReview] = useState(false);
  const moduleHeaderRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchPEIInfo = async () => {
      if (!pea_id) return;

      // ✅ UMA ÚNICA CONSULTA otimizada
      const { data, error } = await supabase
        .rpc('get_pea_editing_data', { p_pea_id: pea_id })
        .maybeSingle();

      if (error) {
        console.error('Erro ao buscar dados do PEA:', error);
        return;
      }

      if (!data) return;

      setPeiId(data.pei_id);
      setPaeeId(data.paee_id);
      
      // Verificar se PEI foi atualizado
      if (data.pei_updated_at && data.pea_updated_at) {
        const peiUpdated = new Date(data.pei_updated_at);
        const peaUpdated = new Date(data.pea_updated_at);
        setPeiNeedsReview(peiUpdated > peaUpdated);
      }
      
      setStudentInfo({
        studentName: data.student_name || 'N/A',
        studentIdentifier: data.student_identifier || 'N/A',
        courseName: data.course_name || 'N/A',
        periodNumber: data.period_number,
        periodType: data.period_type as 'year' | 'period',
        turno: data.turno,
        schoolSemester: data.school_semester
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
      // Limpar flag de "PEI atualizado" ao salvar
      if (pea_id && peiNeedsReview) {
        await supabase
          .from('peas')
          .update({ pei_updated_at: null })
          .eq('id', pea_id);
        setPeiNeedsReview(false);
      }

      if (completed && pea_id) {
        // Verificar se já existe RAI para este PEA
        const { data: existingRai } = await supabase
          .from('rais')
          .select('id')
          .eq('pea_id', pea_id)
          .maybeSingle();
        
        if (!existingRai) {
          // Buscar dados do PEA para herdar periodicidade
          const { data: peaData } = await supabase
            .from('peas')
            .select('periodicidade_avaliacao, prazo_conclusao, dias_aviso_antecipado')
            .eq('id', pea_id)
            .single();

          // Criar RAI automaticamente
          const { data: userData } = await supabase.auth.getUser();
          const { data: userRecord } = await supabase
            .from('users')
            .select('id')
            .eq('email', userData.user?.email)
            .single();

          const { error: raiError } = await supabase
            .from('rais')
            .insert({
              pea_id: pea_id,
              status: 'Em elaboração',
              created_by: userRecord?.id,
              periodicidade_avaliacao: peaData?.periodicidade_avaliacao,
              prazo_conclusao: peaData?.prazo_conclusao,
              dias_aviso_antecipado: peaData?.dias_aviso_antecipado || 7
            });

          if (!raiError) {
            toast({
              title: "PEA concluído com sucesso",
              description: "O RAI foi criado e estará disponível para preenchimento após o prazo definido."
            });
          }
        }
        
        // SEMPRE voltar para detalhes do PAEE após conclusão
        if (paeeId) {
          navigate(`/paee-peis/${paeeId}`);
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
      navigate(`/paee-peis/${paeeId}`);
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
      {/* Header sticky simples */}
      <div className="sticky top-0 z-30 bg-background/95 backdrop-blur-sm border-b">
        <div className="px-4">
          <div className="max-w-5xl mx-auto">
            <div className="flex items-center gap-4 py-4">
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
            </div>
            <div className="pb-4">
              {studentInfo && <StudentInfoHeader {...studentInfo} />}
            </div>
          </div>
        </div>
      </div>

      {/* Conteúdo com padding consistente */}
      <div className="px-4 pt-6 pb-6">
        <div className="max-w-5xl mx-auto space-y-6">
          {peiNeedsReview && (
            <div className="bg-orange-50 dark:bg-orange-950/20 border border-orange-500 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-orange-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-semibold text-orange-800 dark:text-orange-200">
                    PEI foi atualizado
                  </h3>
                  <p className="text-sm text-orange-700 dark:text-orange-300 mt-1">
                    O Plano Educacional Individualizado (PEI) foi modificado após a última edição deste PEA. 
                    Revise as informações e atualize o PEA conforme necessário.
                  </p>
                </div>
              </div>
            </div>
          )}

          <ModuleContributors moduleType="pea" moduleId={module?.id} />

          <Card>
            <CardContent className="p-6">
              <Module1Form 
                data={formData} 
                onSave={handleFormChange}
              />
            </CardContent>
          </Card>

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
      </div>
    </MainLayout>
  );
};

export default PEAModules;
