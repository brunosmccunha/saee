import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import MainLayout from "@/components/layout/MainLayout";
import { useRAIModule } from "@/hooks/useRAIModule";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Loader2, Save, AlertCircle, XCircle } from "lucide-react";
import { Module1Form } from "@/components/peis/modules/rai/Module1Form";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { StudentInfoHeader } from "@/components/peis/modules/StudentInfoHeader";
import { ModuleContributors } from "@/components/peis/modules/ModuleContributors";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useIsDocente } from "@/hooks/useIsDocente";

const RAIModules: React.FC = () => {
  const { rai_id } = useParams<{ rai_id: string }>();
  const navigate = useNavigate();
  const { module, loading, saveModule } = useRAIModule(rai_id!);
  const { toast } = useToast();
  const [formData, setFormData] = useState({});
  const [peiId, setPeiId] = useState<string | null>(null);
  const [paeeId, setPaeeId] = useState<string | null>(null);
  const [studentInfo, setStudentInfo] = useState<any>(null);
  const { canEdit, loading: loadingPermission } = useIsDocente(undefined, rai_id);
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    const fetchPEIInfo = async () => {
      if (!module?.rai) return;

      const pei = module.rai.pea?.pei_discipline?.pei;
      const paee = pei?.paee;

      setPeiId(pei?.id || null);
      setPaeeId(paee?.id || null);

      // Verificar autorização
      if (paee?.id) {
        const { data: paeeData } = await supabase
          .from('paees')
          .select('authorization_status')
          .eq('id', paee.id)
          .single();
        
        setIsAuthorized(paeeData?.authorization_status === 'authorized');
      }

      setStudentInfo({
        studentName: paee?.student?.name || "N/A",
        studentIdentifier: paee?.student?.identifier || "N/A",
        courseName: pei?.course?.name || "N/A",
        periodNumber: pei?.course_period?.period_number,
        periodType: pei?.course_period?.period_type as "year" | "period",
        turno: pei?.turno,
        schoolSemester: pei?.school_semester,
      });
    };

    fetchPEIInfo();
  }, [module]);

  useEffect(() => {
    if (module?.module_data && Object.keys(module.module_data).length > 0) {
      console.log('[RAIModules] Populando formData:', module.module_data);
      setFormData(module.module_data);
    } else if (module && !module.module_data) {
      console.warn('[RAIModules] module_data vazio ou indefinido');
    }
  }, [module]);

  const handleSave = async (completed: boolean = false) => {
    // Se está tentando concluir, verificar o prazo
    if (completed) {
      const { data: raiData } = await supabase
        .from("rais")
        .select("prazo_conclusao, created_at")
        .eq("id", rai_id)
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
            description: `O RAI só pode ser concluído após ${Math.ceil(totalDays * 0.8)} dias da criação do PEA (atualmente ${elapsedDays} dias decorridos).`,
          });
          return;
        }

        // Aviso se entre 80-100% do prazo
        if (percentageElapsed >= 80 && percentageElapsed < 100) {
          toast({
            title: "Atenção",
            description: `Você está concluindo o RAI antes do prazo ideal (${deadline.toLocaleDateString("pt-BR")}).`,
          });
        }
      }
    }

    const result = await saveModule(formData, completed);
    if (result) {
      toast({
        title: completed ? "RAI concluído com sucesso" : "Dados salvos",
        description: completed ? "O RAI foi marcado como concluído." : "Suas alterações foram salvas automaticamente.",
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
    navigate(`/rai-consolidated/${rai_id}`);
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="container mx-auto p-4 md:p-6 space-y-6">
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16 space-y-4">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
              <div className="text-center space-y-2">
                <p className="text-lg font-medium">Carregando RAI...</p>
                <p className="text-sm text-muted-foreground">
                  Buscando dados otimizados do módulo
                </p>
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
            <div className="flex items-center gap-4 py-3">
              <Button variant="ghost" size="icon" onClick={handleBack}>
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div className="flex-1">
                <h1 className="text-2xl font-bold">Relatório de Acompanhamento Individualizado (RAI)</h1>
                <p className="text-sm text-muted-foreground">Módulo 1: Relatório de avaliação</p>
              </div>
            </div>
            <div className="pb-4">{studentInfo && <StudentInfoHeader {...studentInfo} />}</div>
          </div>
        </div>
      </div>

      <div className="px-4 pt-6 pb-6">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Alerta de RAI não autorizado */}
          {!isAuthorized && (
            <Alert variant="destructive">
              <XCircle className="h-4 w-4" />
              <AlertTitle>RAI Não Autorizado</AlertTitle>
              <AlertDescription>
                Este RAI está bloqueado porque o PEI ainda não foi autorizado. 
                Acesse o Módulo 6 do PAEE para solicitar autorização.
              </AlertDescription>
            </Alert>
          )}

          {!loadingPermission && !canEdit && isAuthorized && (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Modo Somente Leitura</AlertTitle>
              <AlertDescription>
                Você está visualizando este RAI em modo somente leitura. 
                Apenas o professor da disciplina pode editá-lo.
              </AlertDescription>
            </Alert>
          )}

          {isAuthorized && <ModuleContributors moduleType="rai" moduleId={module?.id} />}
          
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
                  O formulário do RAI está bloqueado até que a autorização seja concedida.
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
                <Button onClick={() => handleSave(true)}>Salvar e Concluir</Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default RAIModules;
