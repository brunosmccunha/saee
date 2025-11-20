import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import { usePEAModule } from '@/hooks/usePEAModule';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Loader2, Save, AlertCircle, Bell, XCircle, Lock } from 'lucide-react';
import { Module1Form } from '@/components/peis/modules/pea/Module1Form';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { StudentInfoHeader } from '@/components/peis/modules/StudentInfoHeader';
import { ModuleContributors } from '@/components/peis/modules/ModuleContributors';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useIsDocente } from '@/hooks/useIsDocente';
import { useAuthorizationData } from '@/hooks/useAuthorizationData';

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
  const [accessError, setAccessError] = useState<string | null>(null);
  const [fetchingData, setFetchingData] = useState(true);
  
  // Hook de autorização para diferenciar permissão vs autorização do responsável
  const { data: authData, loading: loadingAuth } = useAuthorizationData(paeeId || undefined);

  useEffect(() => {
    const fetchPEIInfo = async () => {
      if (!pea_id) return;

      try {
        setFetchingData(true);
        setAccessError(null);

        // ✅ UMA ÚNICA CONSULTA via RPC SEGURA
        const { data, error } = await supabase
          .rpc('get_pea_editing_data_secure', { p_pea_id: pea_id })
          .maybeSingle();

        if (error) {
          console.error('❌ Erro ao buscar dados do PEA:', error);
          
          // Diferenciar erro de permissão vs erro técnico
          if (error.message?.includes('Sem permissão')) {
            setAccessError('permission_denied');
          } else if (error.message?.includes('PEA não encontrado')) {
            setAccessError('not_found');
          } else {
            setAccessError('technical_error');
          }
          return;
        }

        if (!data) {
          setAccessError('not_found');
          return;
        }

        // Type assertion para o retorno do RPC
        const rpcData = data as any;

        setPeiId(rpcData.pei_id);
        setPaeeId(rpcData.paee_id);
      
        // Verificar se PEI foi atualizado
        if (rpcData.pei_updated_at && rpcData.pea_updated_at) {
          const peiUpdated = new Date(rpcData.pei_updated_at);
          const peaUpdated = new Date(rpcData.pea_updated_at);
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

        setStudentInfo({
          studentName: rpcData.student_name || 'N/A',
          studentIdentifier: rpcData.student_identifier || 'N/A',
          courseName: rpcData.course_name || 'N/A',
          periodNumber: rpcData.period_number,
          periodType: rpcData.period_type as 'year' | 'period',
          turno: rpcData.turno,
          schoolSemester: rpcData.school_semester
        });
      } catch (err) {
        console.error('❌ Exceção ao buscar dados do PEA:', err);
        setAccessError('technical_error');
      } finally {
        setFetchingData(false);
      }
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

  // Verificar se o PAEE está autorizado baseado nos dados retornados
  const isAuthorized = authData?.authorized === true && authData?.requestStatus === 'completed';
  const isPendingAuthorization = authData?.requestStatus === 'pending_authorization' || 
                                 authData?.requestStatus === 'authorization_draft';
  const isDenied = authData?.requestStatus === 'denied';

  if (loading || loadingPermission || fetchingData || loadingAuth) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      </MainLayout>
    );
  }

  // ERRO DE ACESSO: Sem permissão técnica (RLS)
  if (accessError === 'permission_denied') {
    return (
      <MainLayout>
        <div className="max-w-5xl mx-auto p-6">
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center justify-center py-12">
                <Lock className="h-16 w-16 text-destructive mb-4" />
                <h2 className="text-2xl font-semibold text-foreground mb-2">
                  Acesso Negado
                </h2>
                <p className="text-muted-foreground text-center max-w-md mb-6">
                  Você não tem permissão para acessar este PEA. Verifique se está vinculado como docente desta disciplina.
                </p>
                <Button onClick={() => navigate(-1)}>
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Voltar
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </MainLayout>
    );
  }

  // ERRO TÉCNICO
  if (accessError === 'technical_error' || accessError === 'not_found') {
    return (
      <MainLayout>
        <div className="max-w-5xl mx-auto p-6">
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center justify-center py-12">
                <AlertCircle className="h-16 w-16 text-warning mb-4" />
                <h2 className="text-2xl font-semibold text-foreground mb-2">
                  {accessError === 'not_found' ? 'PEA não encontrado' : 'Erro ao carregar dados'}
                </h2>
                <p className="text-muted-foreground text-center max-w-md mb-6">
                  {accessError === 'not_found' 
                    ? 'O PEA solicitado não foi encontrado ou foi removido.' 
                    : 'Ocorreu um erro ao carregar os dados. Tente novamente.'}
                </p>
                <Button onClick={() => navigate(-1)}>
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Voltar
                </Button>
              </div>
            </CardContent>
          </Card>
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
        {/* Alerta de PEA aguardando autorização do responsável */}
        {isPendingAuthorization && (
          <Alert>
            <AlertTitle className="flex items-center gap-2">
              <Bell className="w-5 h-5" />
              Aguardando Autorização do Responsável
            </AlertTitle>
            <AlertDescription>
              Este PEA está aguardando a autorização do responsável pelo estudante. 
              A edição completa estará disponível após a autorização ser confirmada.
            </AlertDescription>
          </Alert>
        )}

        {/* Alerta de recusa de autorização */}
        {authData?.authorized === false && (
          <Alert variant="destructive">
            <AlertTitle className="flex items-center gap-2">
              <XCircle className="w-5 h-5" />
              Autorização Recusada
            </AlertTitle>
            <AlertDescription>
              O responsável recusou a autorização para este PAEE. 
              Entre em contato com a coordenação para mais informações.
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

          {canEdit && <ModuleContributors moduleType="pea" moduleId={module?.id} />}

          {/* ✅ CORREÇÃO: Professor pode editar PEA independente de autorização do PAEE */}
          {canEdit && !isDenied ? (
            <Card>
              <CardContent className="p-6">
                <Module1Form
                  data={formData}
                  onSave={handleFormChange}
                />
              </CardContent>
            </Card>
          ) : (
            <div className="flex flex-col items-center justify-center py-12">
              <Lock className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground text-center">
                {!canEdit 
                  ? 'Você não tem permissão para editar este PEA'
                  : 'Formulário bloqueado porque o PAEE foi negado'
                }
              </p>
            </div>
          )}

          <div className="flex justify-between">
            <Button variant="outline" onClick={handleBack}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Voltar
            </Button>

            {canEdit && !isDenied && (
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
