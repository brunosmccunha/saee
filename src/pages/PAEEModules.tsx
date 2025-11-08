import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import { ModuleSidebar } from '@/components/peis/modules/ModuleSidebar';
import { ModuleProgress } from '@/components/peis/modules/ModuleProgress';
import { usePAEEModules } from '@/hooks/usePAEEModules';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ArrowRight, Loader2, AlertTriangle, CheckCircle } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { useIsMobile } from '@/hooks/use-mobile';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Menu } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Module1Form } from '@/components/peis/modules/paee/Module1Form';
import { Module2Form } from '@/components/peis/modules/paee/Module2Form';
import { Module3Form } from '@/components/peis/modules/paee/Module3Form';
import { Module4Form } from '@/components/peis/modules/paee/Module4Form';
import { Module5Form } from '@/components/peis/modules/paee/Module5Form';
import { Module6Form } from '@/components/peis/modules/paee/Module6Form';
import { supabase } from '@/integrations/supabase/client';
import { StickyModuleHeader } from '@/components/peis/modules/StickyModuleHeader';
import { RoleBasedAccess } from '@/components/auth/RoleBasedAccess';

const getModuleTitle = (moduleNumber: number): string => {
  const titles: { [key: number]: string } = {
    1: 'Informações educacionais atuais',
    2: 'Autorização para avaliação',
    3: 'Dados pessoais do estudante',
    4: 'Dados pessoais da família',
    5: 'Escolarização prévia (família)',
    6: 'Escolarização (instituição)'
  };
  return titles[moduleNumber] || '';
};

const PAEEModules: React.FC = () => {
  const { paee_id } = useParams<{ paee_id: string }>();
  const navigate = useNavigate();
  const [currentModule, setCurrentModule] = useState(1);
  const { modules: modulesFromDB, loading, saving, saveModule, markAsCompleted } = usePAEEModules(paee_id!);
  const [modules, setModules] = useState<any>(null);
  const isMobile = useIsMobile();
  const [module2Completed, setModule2Completed] = useState(false);
  const [requiresReauth, setRequiresReauth] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [authorizationStatus, setAuthorizationStatus] = useState<string | null>(null);
  const moduleHeaderRef = React.useRef<HTMLDivElement>(null);

  // Sincronizar dados do banco com estado local
  useEffect(() => {
    if (modulesFromDB) {
      setModules(modulesFromDB);
    }
  }, [modulesFromDB]);

  // Verificar authorization_status
  useEffect(() => {
    const checkAuthStatus = async () => {
      if (!paee_id) return;
      const { data } = await supabase
        .from('paees')
        .select('authorization_status, requires_reauthorization')
        .eq('id', paee_id)
        .single();
      
      if (data) {
        setAuthorizationStatus(data.authorization_status);
        if (data.requires_reauthorization) {
          setRequiresReauth(true);
        }
      }
    };
    checkAuthStatus();
  }, [paee_id]);

  // Detectar se é edição
  useEffect(() => {
    if (modules && Object.keys(modules.modules || {}).length > 0) {
      setIsEditing(true);
    }
  }, [modules]);

  // Inicializar module2Completed com dados do banco
  useEffect(() => {
    if (modules?.modules[2]?.completed) {
      setModule2Completed(true);
    }
  }, [modules]);

  // Scroll to top when module changes
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [currentModule]);

  // Verificação em tempo real do status do módulo 2
  useEffect(() => {
    const checkModule2Completion = async () => {
      if (!paee_id) return;

      const { data, error } = await supabase
        .from('paee_modules')
        .select('completed')
        .eq('paee_id', paee_id)
        .eq('module_number', 2)
        .maybeSingle();
      
      if (!error && data) {
        if (data.completed !== module2Completed) {
          setModule2Completed(data.completed);
        }
      }
    };
    
    checkModule2Completion();
  }, [paee_id, supabase]);

  // Listener em tempo real para mudanças no módulo 2
  useEffect(() => {
    if (!paee_id) return;

    const channel = supabase
      .channel('paee-module-2-changes')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'paee_modules',
          filter: `paee_id=eq.${paee_id}`
        },
        (payload) => {
          if (payload.new && (payload.new as any).module_number === 2) {
            setModule2Completed((payload.new as any).completed);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [paee_id, supabase]);

  // Função para validar se módulo está completo baseado em dados mínimos
  const isModuleComplete = (moduleNumber: number, data: any): boolean => {
    if (!data || Object.keys(data).length === 0) return false;
    
    switch (moduleNumber) {
      case 1:
        return !!data.ano_ingresso;
      case 2:
        return !!data.autoriza_avaliacao;
      case 3:
        const module3Fields = [
          data.alimentar_se, data.vestir_se, data.forma_comunicacao,
          data.comportamento_casa, data.socializa_colegas
        ].filter(f => f !== undefined && f !== null && f !== '');
        return module3Fields.length >= 3;
      case 4:
        // Verificar se existe pelo menos 1 responsável cadastrado
        if (data.responsaveis && Array.isArray(data.responsaveis) && data.responsaveis.length > 0) {
          return true;
        }
        
        // Ou verificar campos essenciais alternativos
        const module4Fields = [
          data.membros_convivem,
          data.renda_familiar,
          data.acesso_internet,
          data.possui_irmaos,
          data.diagnostico_deficiencia_tea
        ].filter(f => {
          // Arrays devem ter pelo menos 1 item
          if (Array.isArray(f)) return f.length > 0;
          // Outros campos não podem ser vazios
          return f !== undefined && f !== null && f !== '';
        });
        
        return module4Fields.length >= 3;
      case 5:
        const module5Fields = [
          data.frequentou_creche,
          data.frequentou_preescola,
          data.alfabetizado_onde,
          data.quantas_escolas,
          data.ultima_escola_nome
        ].filter(f => f !== undefined && f !== null && f !== '');
        return module5Fields.length >= 3;
      case 6:
        // VALIDAÇÃO CORRETA: Usar campos REAIS do Module6Form.tsx
        if (!data || Object.keys(data).length === 0) return false;
        
        // Campos de texto principais do formulário
        const textFields = [
          'historico_escolar',
          'disciplinas_dificuldade', 
          'disciplinas_desempenho',
          'dificuldades_facilidades_professores',
          'observacoes_pedagogicas'
        ];
        
        // Radio buttons principais do formulário
        const radioFields = [
          'mesmas_atividades',
          'escola_dispunha_ta',
          'teve_apoio_ta',
          'precisava_prova_adaptada',
          'registrou_desenvolvimento'
        ];
        
        // Arrays (checkboxes) do formulário
        const arrayFields = [
          'recursos_acessibilidade',
          'forma_comunicacao'
        ];
        
        // Contar campos preenchidos
        const filledTextFields = textFields.filter(field => 
          data?.[field] && typeof data[field] === 'string' && data[field].trim().length > 0
        );
        
        const filledRadioFields = radioFields.filter(field => 
          data?.[field] && data[field] !== ''
        );
        
        const filledArrayFields = arrayFields.filter(field => 
          Array.isArray(data?.[field]) && data[field].length > 0
        );
        
        // Considerar completo se tiver:
        // - Pelo menos 2 campos de texto OU
        // - Pelo menos 2 radio buttons OU  
        // - Pelo menos 1 array preenchido
        return filledTextFields.length >= 2 || 
               filledRadioFields.length >= 2 || 
               filledArrayFields.length >= 1;
      default:
        return false;
    }
  };

  // Handler para mudança de módulo (sidebar ou botão)
  const handleModuleChange = async (newModule: number) => {
    // 1. Salvar dados do módulo atual antes de sair
    const currentModuleData = modules?.modules[currentModule]?.data;
    if (currentModuleData && Object.keys(currentModuleData).length > 0) {
      const completed = isModuleComplete(currentModule, currentModuleData);
      await saveModule(currentModule, currentModuleData, completed);
    }
    
    // 2. Navegar para o novo módulo
    setCurrentModule(newModule);
  };

  // Handler para próximo módulo
  const handleNextModule = async () => {
    await handleModuleChange(Math.min(6, currentModule + 1));
  };

  const isModule2Authorized = () => {
    // Verificar múltiplas fontes de verdade
    return (
      module2Completed || 
      modules?.modules[2]?.completed === true ||
      authorizationStatus === 'authorized'
    );
  };

  const canAccessModule = (moduleNumber: number) => {
    if (moduleNumber === 1) return true;
    if (moduleNumber === 2) return true;
    
    // Módulos 3-6 só liberados se autorizado
    if (moduleNumber >= 3 && moduleNumber <= 6) {
      return isModule2Authorized();
    }
    
    return false;
  };

  const getIncompleteModules = () => {
    const incomplete: number[] = [];
    
    for (let i = 1; i <= 6; i++) {
      const moduleData = modules?.modules[i]?.data;
      if (!isModuleComplete(i, moduleData)) {
        incomplete.push(i);
      }
    }
    
    return incomplete;
  };

  const createPEIsForPAEE = async () => {
    // Nova estrutura: PAEEs não criam PEIs automaticamente
    // PEIs devem ser criados pelo coordenador do curso
    toast({
      title: "PAEE finalizado!",
      description: "Agora o coordenador de curso pode criar os PEIs necessários.",
    });
    return true;
  };

  const handleFinalizePAEE = async () => {
    const module6Data = modules?.modules[6]?.data;
    
    // DEBUG COMPLETO: Ver exatamente quais campos estão preenchidos
    console.log('🔍 [DEBUG] Finalizando PAEE - Análise detalhada do Módulo 6:', {
      hasData: !!module6Data,
      keyCount: module6Data ? Object.keys(module6Data).length : 0,
      textFieldsFilled: [
        'historico_escolar',
        'disciplinas_dificuldade', 
        'disciplinas_desempenho',
        'dificuldades_facilidades_professores',
        'observacoes_pedagogicas'
      ].filter(f => module6Data?.[f]?.trim()),
      radioFieldsFilled: [
        'mesmas_atividades',
        'escola_dispunha_ta',
        'teve_apoio_ta',
        'precisava_prova_adaptada',
        'registrou_desenvolvimento'
      ].filter(f => module6Data?.[f]),
      arrayFieldsFilled: [
        'recursos_acessibilidade',
        'forma_comunicacao'
      ].filter(f => Array.isArray(module6Data?.[f]) && module6Data[f].length > 0),
      allData: module6Data
    });
    
    // Salvar dados do Módulo 6 antes de validar
    if (module6Data && Object.keys(module6Data).length > 0) {
      const completed = isModuleComplete(6, module6Data);
      console.log('💾 [DEBUG] Salvando Módulo 6:', { completed });
      const saved = await saveModule(6, module6Data, completed);
      
      if (!saved) {
        console.error('❌ [DEBUG] Falha ao salvar Módulo 6');
        toast({
          variant: "destructive",
          title: "Erro ao finalizar",
          description: "Não foi possível salvar o Módulo 6. Tente novamente."
        });
        return;
      }
      
      // Aguardar sincronização do estado
      await new Promise(resolve => setTimeout(resolve, 500));
      console.log('✅ [DEBUG] Módulo 6 salvo e sincronizado');
    }

    const incompleteModules = getIncompleteModules();

    if (incompleteModules.length > 0) {
      const moduleNames: { [key: number]: string } = {
        1: 'Informações educacionais atuais',
        2: 'Autorização para avaliação',
        3: 'Dados pessoais do estudante',
        4: 'Dados pessoais da família',
        5: 'Escolarização prévia (família)',
        6: 'Escolarização (instituição)'
      };
      
      const incompleteList = incompleteModules
        .map(num => `• Módulo ${num}: ${moduleNames[num]}`)
        .join('\n');
      
      toast({
        variant: "destructive",
        title: "PAEE incompleto",
        description: (
          <div className="space-y-2">
            <p className="font-semibold">Complete os seguintes módulos:</p>
            <div className="text-sm whitespace-pre-line">{incompleteList}</div>
            <p className="text-xs text-muted-foreground mt-2">
              Clique em "Anterior" ou "Próximo" para navegar até os módulos vazios.
            </p>
          </div>
        ),
        duration: 8000,
      });
      
      // Navegar automaticamente para o primeiro módulo incompleto
      setCurrentModule(incompleteModules[0]);
      
      return;
    }

    toast({
      title: "Criando PEIs...",
      description: "Aguarde enquanto os PEIs são gerados automaticamente."
    });

    const success = await createPEIsForPAEE();

    if (success) {
      await supabase
        .from('paees')
        .update({ status: 'Ativo' })
        .eq('id', paee_id);

      toast({
        title: "PAEE finalizado!",
        description: "Os PEIs foram criados com sucesso. Você será redirecionado.",
      });

      setTimeout(() => {
        navigate('/peis');
      }, 1000);
    }
  };

  // Atualizar estado do módulo sem salvar no banco (economiza queries)
  const updateModuleData = (moduleNumber: number, data: any) => {
    setModules((prev: any) => ({
      ...prev!,
      modules: {
        ...prev!.modules,
        [moduleNumber]: {
          data,
          completed: prev!.modules[moduleNumber]?.completed || false,
          updated_at: new Date().toISOString()
        }
      }
    }));
  };

  const renderModuleContent = () => {
    if (!canAccessModule(currentModule)) {
      return (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <strong>Módulo bloqueado.</strong>
            <br />
            Para acessar os módulos 3 a 6, é necessário completar e confirmar a autorização no Módulo 2.
          </AlertDescription>
        </Alert>
      );
    }

    const moduleData = modules?.modules[currentModule]?.data || {};
    
    switch (currentModule) {
      case 1:
        return (
          <RoleBasedAccess requiredPermission="edit_pei">
            <Module1Form 
              data={moduleData} 
              onSave={(data) => updateModuleData(1, data)}
              paeeId={paee_id!}
            />
          </RoleBasedAccess>
        );
        case 2:
          return <Module2Form 
            data={moduleData} 
            onSave={(data, completed) => saveModule(currentModule, data, completed === true)}
            paeeId={paee_id!}
          />;
      case 3:
        return (
          <RoleBasedAccess requiredPermission="edit_pei">
            <Module3Form 
              data={moduleData} 
              onSave={(data) => updateModuleData(3, data)}
              paeeId={paee_id!}
            />
          </RoleBasedAccess>
        );
      case 4:
        return (
          <RoleBasedAccess requiredPermission="edit_pei">
            <Module4Form 
              data={moduleData} 
              onSave={(data) => updateModuleData(4, data)}
            />
          </RoleBasedAccess>
        );
      case 5:
        return (
          <RoleBasedAccess requiredPermission="edit_pei">
            <Module5Form 
              data={moduleData} 
              onSave={(data) => updateModuleData(5, data)}
            />
          </RoleBasedAccess>
        );
      case 6:
        return (
          <RoleBasedAccess requiredPermission="edit_pei">
            <Module6Form 
              data={moduleData} 
              onSave={(data) => updateModuleData(6, data)}
            />
          </RoleBasedAccess>
        );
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
                onClick={() => navigate('/peis')}
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div className="flex-1">
                <h1 className="text-3xl font-bold">
                  Módulo {currentModule}: {getModuleTitle(currentModule)}
                </h1>
                <p className="text-base text-muted-foreground flex items-center gap-2">
                  PAEE · 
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
              <ModuleProgress modules={modules} totalModules={6} currentModule={currentModule} startModule={1} />
            </div>

            {/* Botões de navegação no topo */}
            <div className="flex justify-between items-center pb-4 border-b">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleModuleChange(Math.max(1, currentModule - 1))}
                disabled={currentModule === 1}
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Anterior
              </Button>

              <span className="text-sm text-muted-foreground">
                Módulo {currentModule} de 6
              </span>

              {currentModule === 6 ? (
                <Button
                  size="sm"
                  onClick={handleFinalizePAEE}
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  Finalizar PAEE
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              ) : (
                <Button
                  size="sm"
                  onClick={handleNextModule}
                  disabled={!canAccessModule(currentModule + 1)}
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
              onClick={() => handleModuleChange(Math.max(1, currentModule - 1))}
              disabled={currentModule === 1}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Módulo Anterior
            </Button>

            {currentModule === 6 ? (
              <Button
                onClick={handleFinalizePAEE}
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                {isEditing && hasChanges 
                  ? "Atualizar PAEE e ir para os PEIs" 
                  : "Finalizar PAEE e ir para os PEIs"}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            ) : (
              <Button
                onClick={handleNextModule}
                disabled={!canAccessModule(currentModule + 1)}
              >
                Próximo Módulo
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default PAEEModules;
