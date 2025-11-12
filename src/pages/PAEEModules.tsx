import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import { ModuleSidebar } from '@/components/peis/modules/ModuleSidebar';
import { ModuleProgress } from '@/components/peis/modules/ModuleProgress';
import { usePAEEModules } from '@/hooks/usePAEEModules';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ArrowRight, Loader2, AlertTriangle, CheckCircle, AlertCircle, ChevronDown } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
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
import { debounce } from '@/lib/debounce';

const paeeModulesList = [
  { number: 1, title: 'Informações educacionais atuais' },
  { number: 2, title: 'Dados pessoais do estudante' },
  { number: 3, title: 'Dados pessoais da família' },
  { number: 4, title: 'Escolarização prévia (família)' },
  { number: 5, title: 'Escolarização (instituição)' },
  { number: 6, title: 'Autorização para criação do PEI' }
];

const getModuleTitle = (moduleNumber: number): string => {
  const module = paeeModulesList.find(m => m.number === moduleNumber);
  return module?.title || '';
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

  const isModuleComplete = (moduleNumber: number, data: any): boolean => {
    if (!data || Object.keys(data).length === 0) return false;
    
    switch (moduleNumber) {
      case 1:
        return !!data.ano_ingresso;
      case 2: // Dados pessoais (antigo módulo 3)
        const module2Fields = [
          data.alimentar_se, data.vestir_se, data.forma_comunicacao,
          data.comportamento_casa, data.socializa_colegas
        ].filter(f => f !== undefined && f !== null && f !== '');
        return module2Fields.length >= 3;
      case 3: // Dados família (antigo módulo 4)
        if (data.responsaveis && Array.isArray(data.responsaveis) && data.responsaveis.length > 0) {
          return true;
        }
        const module3Fields = [
          data.membros_convivem, data.renda_familiar, data.acesso_internet
        ].filter(f => Array.isArray(f) ? f.length > 0 : (f !== undefined && f !== null && f !== ''));
        return module3Fields.length >= 2;
      case 4: // Escolarização prévia (antigo módulo 5)
        const module4Fields = [
          data.frequentou_creche, data.frequentou_preescola, 
          data.alfabetizado_onde, data.quantas_escolas
        ].filter(f => f !== undefined && f !== null && f !== '');
        return module4Fields.length >= 2;
      case 5: // Escolarização instituição (antigo módulo 6)
        const textFields = ['historico_escolar', 'disciplinas_dificuldade', 'disciplinas_desempenho'];
        const filledTextFields = textFields.filter(field => 
          data?.[field] && typeof data[field] === 'string' && data[field].trim().length > 0
        );
        return filledTextFields.length >= 2;
      case 6: // Autorização PEI (NOVO)
        // Verificar múltiplas fontes
        if (data?.confirmed === true) return true;
        if (authorizationStatus === 'authorized') return true;
        if (modules?.modules[6]?.completed === true) return true;
        return false;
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

  // Todos os módulos são sempre acessíveis
  const canAccessModule = (moduleNumber: number) => {
    return true;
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
    // 1. Salvar dados do módulo atual
    const currentModuleData = modules?.modules[currentModule]?.data;
    if (currentModuleData && Object.keys(currentModuleData).length > 0) {
      const completed = isModuleComplete(currentModule, currentModuleData);
      await saveModule(currentModule, currentModuleData, completed);
    }
    
    // 2. Validar todos os módulos (1-6)
    const incompleteModules = getIncompleteModules();
    
    if (incompleteModules.length > 0) {
      const moduleNames: { [key: number]: string } = {
        1: 'Informações educacionais atuais',
        2: 'Dados pessoais do estudante',
        3: 'Dados pessoais da família',
        4: 'Escolarização prévia (família)',
        5: 'Escolarização (instituição)',
        6: 'Autorização para criação do PEI'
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
          </div>
        ),
        duration: 8000,
      });
      
      setCurrentModule(incompleteModules[0]);
      return;
    }
    
    // 3. Verificar autorização do módulo 6
    const { data: paeeData } = await supabase
      .from('paees')
      .select('authorization_status')
      .eq('id', paee_id)
      .single();
    
    // Se autorização negada, apenas finaliza PAEE sem criar PEIs
    if (paeeData?.authorization_status === 'denied') {
      await supabase
        .from('paees')
        .update({ status: 'Ativo' })
        .eq('id', paee_id);

      toast({
        title: "PAEE finalizado",
        description: "O PAEE foi finalizado. PEIs não foram criados devido à autorização negada."
      });

      setTimeout(() => {
        navigate('/paees');
      }, 1000);
      return;
    }
    
    // Se não autorizado, impedir finalização
    if (paeeData?.authorization_status !== 'authorized') {
      toast({
        variant: "destructive",
        title: "Autorização Pendente",
        description: "É necessário autorização para criar o PEI (Módulo 6)"
      });
      setCurrentModule(6);
      return;
    }
    
    // 4. Criar PEIs (apenas se autorizado)
    toast({ title: "Criando PEIs..." });
    
    const success = await createPEIsForPAEE();
    
    if (success) {
      await supabase
        .from('paees')
        .update({ status: 'Ativo' })
        .eq('id', paee_id);

      toast({
        title: "PAEE finalizado!",
        description: "Os PEIs foram criados com sucesso."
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

  // Debounced save para módulo 1 (salvamento automático)
  const debouncedSaveModule1 = useMemo(
    () => debounce(async (data: any) => {
      console.log('[PAEEModules] Salvando módulo 1:', { data });
      const completed = isModuleComplete(1, data);
      const success = await saveModule(1, data, completed);
      console.log('[PAEEModules] Módulo 1 salvo:', { success, completed });
    }, 1000),
    [saveModule]
  );

  const renderModuleContent = () => {
    const moduleData = modules?.modules[currentModule]?.data || {};
    
    switch (currentModule) {
      case 1:
        return (
          <RoleBasedAccess requiredPermission="edit_pei">
            <Module1Form 
              data={moduleData} 
              onSave={(data) => {
                updateModuleData(1, data); // Atualização local imediata
                debouncedSaveModule1(data); // Salvamento debounced no banco
              }}
              paeeId={paee_id!}
            />
          </RoleBasedAccess>
        );
      case 2:
        return (
          <RoleBasedAccess requiredPermission="edit_pei">
            <Module2Form 
              data={moduleData} 
              onSave={(data) => updateModuleData(2, data)}
              paeeId={paee_id!}
            />
          </RoleBasedAccess>
        );
      case 3:
        return (
          <RoleBasedAccess requiredPermission="edit_pei">
            <Module3Form 
              data={moduleData} 
              onSave={(data) => updateModuleData(3, data)}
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
              onSave={(data, completed) => {
                updateModuleData(6, data);
                if (completed !== undefined) {
                  saveModule(6, data, completed);
                }
              }}
              paeeId={paee_id!}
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

              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="ghost" size="sm" className="gap-1 h-auto py-1 px-2">
                    <span className="text-sm text-muted-foreground">
                      Módulo {currentModule} de 6
                    </span>
                    <ChevronDown className="h-3 w-3 text-muted-foreground" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-96 p-2" align="center">
                  <div className="grid gap-1">
                    {paeeModulesList.map((module) => {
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
          {/* Atalho Módulo 6 */}
          {currentModule === 1 && authorizationStatus !== 'authorized' && (
            <Alert className="border-blue-200 bg-blue-50">
              <AlertCircle className="h-4 w-4 text-blue-600" />
              <AlertDescription>
                <p className="text-blue-900 font-medium mb-2">
                  Precisa apenas solicitar autorização?
                </p>
                <p className="text-sm text-blue-800 mb-3">
                  Você pode ir direto ao Módulo 6 para solicitar a autorização de criação do PEI. 
                  Os demais módulos podem ser preenchidos depois.
                </p>
                <Button
                  onClick={() => setCurrentModule(6)}
                  variant="outline"
                  size="sm"
                  className="border-blue-300 text-blue-700 hover:bg-blue-100"
                >
                  Ir para Módulo 6 (Autorização)
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </AlertDescription>
            </Alert>
          )}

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
                {authorizationStatus === 'denied' 
                  ? "Finalizar PAEE" 
                  : authorizationStatus === 'authorized'
                  ? "Finalizar PAEE e ir para os PEIs"
                  : "Finalizar PAEE"}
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
