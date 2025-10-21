import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import { ModuleSidebar } from '@/components/peis/modules/ModuleSidebar';
import { ModuleProgress } from '@/components/peis/modules/ModuleProgress';
import { usePAEEModules } from '@/hooks/usePAEEModules';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ArrowRight, Loader2, AlertTriangle } from 'lucide-react';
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
  const { modules, loading, saving, saveModule } = usePAEEModules(paee_id!);
  const isMobile = useIsMobile();

  const isModule2Authorized = () => {
    const module2Data = modules?.modules[2]?.data;
    
    // Verificar se autorizou
    if (module2Data?.autoriza_avaliacao !== 'sim') {
      return false;
    }
    
    // Verificar se a autorização foi CONFIRMADA (todos os campos preenchidos)
    const isComplete = 
      module2Data?.nome_autorizador &&
      module2Data?.cpf_autorizador &&
      module2Data?.grau_parentesco &&
      module2Data?.data_autorizacao &&
      module2Data?.assinatura;
    
    return !!isComplete;
  };

  const canAccessModule = (moduleNumber: number) => {
    if (moduleNumber <= 2) return true;
    return isModule2Authorized();
  };

  const canFinalizePAEE = () => {
    // Verificar se todos os módulos estão preenchidos
    for (let i = 1; i <= 6; i++) {
      const moduleData = modules?.modules[i]?.data;
      if (!moduleData || Object.keys(moduleData).length === 0) {
        return false;
      }
    }
    return true;
  };

  const createPEIsForPAEE = async () => {
    try {
      // 1. Buscar o semestre do curso do PAEE
      const { data: paeeData, error: paeeError } = await supabase
        .from('paees')
        .select(`
          id,
          course_semester_id,
          student_id,
          course_semester:course_semesters(
            id,
            course_year:course_years(
              course:courses(name)
            )
          )
        `)
        .eq('id', paee_id)
        .single();

      if (paeeError) throw paeeError;

      // 2. Buscar todas as disciplinas do semestre
      const { data: disciplines, error: disciplinesError } = await supabase
        .from('course_disciplines')
        .select(`
          discipline_id,
          discipline:disciplines(id, name, code)
        `)
        .eq('course_semester_id', paeeData.course_semester_id);

      if (disciplinesError) throw disciplinesError;

      // 3. Buscar usuário atual
      const { data: userData } = await supabase.auth.getUser();
      const { data: currentUser } = await supabase
        .from('users')
        .select('id')
        .eq('email', userData.user?.email)
        .single();

      // 4. Para cada disciplina, criar um PEI
      const peisToCreate = [];
      
      for (const cd of disciplines || []) {
        // Buscar docente titular da disciplina
        const { data: teacher } = await supabase
          .from('user_disciplines')
          .select('user_id')
          .eq('discipline_id', cd.discipline_id)
          .eq('active', true)
          .eq('role', 'titular')
          .maybeSingle();

        peisToCreate.push({
          paee_id: paee_id,
          discipline_id: cd.discipline_id,
          course_semester_id: paeeData.course_semester_id,
          teacher_id: teacher?.user_id || currentUser?.id,
          status: 'Em elaboração',
          needs_pei: true,
          created_by: currentUser?.id
        });
      }

      // 5. Inserir todos os PEIs de uma vez
      const { error: insertError } = await supabase
        .from('peis')
        .insert(peisToCreate);

      if (insertError) throw insertError;

      return true;
    } catch (error: any) {
      console.error('Erro ao criar PEIs:', error);
      toast({
        variant: "destructive",
        title: "Erro ao criar PEIs",
        description: error.message
      });
      return false;
    }
  };

  const handleFinalizePAEE = async () => {
    if (!canFinalizePAEE()) {
      toast({
        variant: "destructive",
        title: "PAEE incompleto",
        description: "Complete todos os módulos antes de finalizar o PAEE."
      });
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

  const renderModuleContent = () => {
    if (!canAccessModule(currentModule)) {
      return (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <strong>Módulo bloqueado.</strong>
            <br />
            Para acessar os módulos 3 a 6, é necessário completar a autorização no Módulo 2 
            e responder "Sim" à autorização de avaliação.
          </AlertDescription>
        </Alert>
      );
    }

    const moduleData = modules?.modules[currentModule]?.data || {};
    
    switch (currentModule) {
      case 1:
        return <Module1Form 
          data={moduleData} 
          onSave={(data) => saveModule(currentModule, data)}
          paeeId={paee_id!}
        />;
      case 2:
        return <Module2Form 
          data={moduleData} 
          onSave={(data) => saveModule(currentModule, data)}
          paeeId={paee_id!}
        />;
      case 3:
        return <Module3Form 
          data={moduleData} 
          onSave={(data) => saveModule(currentModule, data)}
          paeeId={paee_id!}
        />;
      case 4:
        return <Module4Form 
          data={moduleData} 
          onSave={(data) => saveModule(currentModule, data)}
        />;
      case 5:
        return <Module5Form 
          data={moduleData} 
          onSave={(data) => saveModule(currentModule, data)}
        />;
      case 6:
        return <Module6Form 
          data={moduleData} 
          onSave={(data) => saveModule(currentModule, data)}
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
      <div className="flex gap-6">
        {!isMobile && (
          <div className="w-72 shrink-0">
            <Card>
              <CardContent className="p-4">
                <ModuleSidebar
                  currentModule={currentModule}
                  onModuleChange={setCurrentModule}
                  modules={modules}
                  type="paee"
                  canAccessModule={canAccessModule}
                />
              </CardContent>
            </Card>
          </div>
        )}

        <div className="flex-1 space-y-4">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate('/peis')}
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div className="flex-1">
              <h1 className="text-2xl font-bold">
                Módulo {currentModule}: {getModuleTitle(currentModule)}
              </h1>
              <p className="text-sm text-muted-foreground">
                PAEE · {saving ? 'Salvando...' : 'Salvo automaticamente'}
              </p>
            </div>
            <div className="w-64">
              <ModuleProgress modules={modules} totalModules={6} />
            </div>
          </div>

          <Card>
            <CardContent className="p-6">
              {renderModuleContent()}
            </CardContent>
          </Card>

          <div className="flex justify-between">
            <Button
              variant="outline"
              onClick={() => setCurrentModule(Math.max(1, currentModule - 1))}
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
                Finalizar PAEE e ir para os PEIs
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            ) : (
              <Button
                onClick={() => setCurrentModule(Math.min(6, currentModule + 1))}
                disabled={!canAccessModule(currentModule + 1)}
              >
                Próximo Módulo
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            )}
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
                onModuleChange={setCurrentModule}
                modules={modules}
                type="paee"
                canAccessModule={canAccessModule}
              />
            </SheetContent>
          </Sheet>
        )}
      </div>
    </MainLayout>
  );
};

export default PAEEModules;
