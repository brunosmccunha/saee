import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import { usePEAModule } from '@/hooks/usePEAModule';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Loader2, Save, AlertCircle, Bell, XCircle } from 'lucide-react';
import { Module1Form } from '@/components/peis/modules/pea/Module1Form';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { StudentInfoHeader } from '@/components/peis/modules/StudentInfoHeader';
import { ModuleContributors } from '@/components/peis/modules/ModuleContributors';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useIsDocente } from '@/hooks/useIsDocente';

const PEAModules: React.FC = () => {
  const { pea_id } = useParams<{ pea_id: string }>();
  const navigate = useNavigate();
  const { module, loading, saveModule } = usePEAModule(pea_id!);
  const { toast } = useToast();
  const [formData, setFormData] = useState(module?.module_data || {});
  const [peiId, setPeiId] = useState<string | null>(null);
  const [paeeId, setPaeeId] = useState<string | null>(null);
  const [studentInfo, setStudentInfo] = useState<any>(null);
  const [peiNeedsReview, setPeiNeedsReview] = useState(false);
  const [updatedModules, setUpdatedModules] = useState<number[]>([]);
  const { canEdit, loading: loadingPermission } = useIsDocente(pea_id);
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    const fetchPEIInfo = async () => {
      if (!pea_id) return;

      // ✅ UMA ÚNICA CONSULTA via RPC SEGURA
      const { data, error } = await supabase
        .rpc('get_pea_editing_data_secure', { p_pea_id: pea_id })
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

      // Buscar módulos atualizados
      const { data: peaData } = await supabase
        .from('peas')
        .select('pei_modules_updated')
        .eq('id', pea_id)
        .single();
      
      if (peaData?.pei_modules_updated && Array.isArray(peaData.pei_modules_updated)) {
        setUpdatedModules(peaData.pei_modules_updated as number[]);
      }

      // Verificar autorização
      if (data.paee_id) {
        const { data: paeeData } = await supabase
          .from('paees')
          .select('authorization_status')
          .eq('id', data.paee_id)
          .single();
        
        setIsAuthorized(paeeData?.authorization_status === 'authorized');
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
          .update({ 
            pei_updated_at: null,
            pei_modules_updated: [] 
          })
          .eq('id', pea_id);
        setPeiNeedsReview(false);
        setUpdatedModules([]);
      }

      if (completed && pea_id) {
        // Verificar se já existe RAI
        const { data: existingRai } = await supabase
          .from('rais')
          .select('id')
          .eq('pea_id', pea_id)
          .maybeSingle();
        
        if (!existingRai) {
          // Buscar periodicidade do PEA
          const { data: peaData } = await supabase
            .from('peas')
            .select('periodicidade_avaliacao, prazo_conclusao, dias_aviso_antecipado')
            .eq('id', pea_id)
            .maybeSingle();

          // Buscar usuário atual
          const { data: userData } = await supabase.auth.getUser();
          const { data: userRecord } = await supabase
            .from('users')
            .select('id')
            .eq('email', userData.user?.email)
            .maybeSingle();

          // Criar RAI
          const { error: raiError } = await supabase
            .from('rais')
            .insert({
              pea_id: pea_id,
              status: 'Em elaboração',
              periodicidade_avaliacao: peaData?.periodicidade_avaliacao,
              prazo_conclusao: peaData?.prazo_conclusao,
              dias_aviso_antecipado: peaData?.dias_aviso_antecipado || 7,
              created_by: userRecord?.id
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
    navigate(`/pea-consolidated/${pea_id}`);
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
      <div className="sticky top-0 z-30 bg-background/95 backdrop-blur-sm border-b">
        <div className="px-4">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center gap-4 py-4">
              <Button variant="ghost" size="icon" onClick={handleBack}>
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div className="flex-1">
                <h1 className="text-2xl font-bold">
                  Plano de Ensino Adaptado (PEA)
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

      <div className="px-4 pt-6 pb-6">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Alerta de PEA não autorizado */}
          {!isAuthorized && (
            <Alert variant="destructive">
              <XCircle className="h-4 w-4" />
              <AlertTitle>PEA Não Autorizado</AlertTitle>
              <AlertDescription>
                Este PEA está bloqueado porque o PEI ainda não foi autorizado. 
                Acesse o Módulo 6 do PAEE para solicitar autorização.
              </AlertDescription>
            </Alert>
          )}

          {!loadingPermission && !canEdit && isAuthorized && (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Modo Somente Leitura</AlertTitle>
              <AlertDescription>
                Você está visualizando este PEA em modo somente leitura. 
                Apenas o professor da disciplina pode editá-lo.
              </AlertDescription>
            </Alert>
          )}

          {peiNeedsReview && updatedModules.length > 0 && isAuthorized && (
            <Alert>
              <Bell className="h-4 w-4" />
              <AlertTitle>PEI Atualizado</AlertTitle>
              <AlertDescription>
                Os seguintes módulos do PEI foram atualizados: 
                <strong> Módulo(s) {updatedModules.join(', ')}</strong>. 
                Revise as informações e ajuste o PEA se necessário.
              </AlertDescription>
            </Alert>
          )}

          {isAuthorized && <ModuleContributors moduleType="pea" moduleId={module?.id} />}

          {isAuthorized ? (
            <Card>
              <CardContent className="p-6">
                <Module1Form data={formData} onSave={handleFormChange} />
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <XCircle className="h-16 w-16 text-destructive mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Formulário Bloqueado</h3>
                <p className="text-muted-foreground">
                  O formulário do PEA está bloqueado até que a autorização seja concedida.
                </p>
              </CardContent>
            </Card>
          )}

          <div className="flex justify-between">
            <Button variant="outline" onClick={handleBack}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Voltar
            </Button>

            {canEdit && isAuthorized && (
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => handleSave(false)}>
                  <Save className="mr-2 h-4 w-4" />
                  Salvar
                </Button>
                <Button onClick={() => handleSave(true)}>
                  Salvar e Concluir
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default PEAModules;
