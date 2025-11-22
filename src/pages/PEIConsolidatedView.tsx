import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { usePEIModules } from '@/hooks/usePEIModules';
import { useUnifiedPermissions } from '@/hooks/useUnifiedPermissions';
import { ConsolidatedHeader } from '@/components/consolidated/ConsolidatedHeader';
import { ConsolidatedSection } from '@/components/consolidated/ConsolidatedSection';
import { TableOfContents } from '@/components/consolidated/TableOfContents';
import { SignatureSection } from '@/components/consolidated/SignatureSection';
import { CommentsSection } from '@/components/peis/modules/CommentsSection';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { 
  Users, 
  BookOpen, 
  Target, 
  Package, 
  ClipboardCheck, 
  Shield,
  Lightbulb,
  FileText,
  ArrowLeft
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useIsMobile } from '@/hooks/use-mobile';
import MainLayout from '@/components/layout/MainLayout';
import { LoadingWithProgress } from '@/components/ui/loading-with-progress';

export default function PEIConsolidatedView() {
  const { pei_id } = useParams<{ pei_id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const isMobile = useIsMobile();
  const [peiInfo, setPeiInfo] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [modules, setModules] = useState<any>(null);
  const [modulesLoading, setModulesLoading] = useState(true);
  const { hasPermission } = useUnifiedPermissions();

  const handleBack = () => {
    if (location.state?.from) {
      navigate(location.state.from);
    } else {
      // Fallback inteligente: se temos paee_id, ir para paee-peis
      // Caso contrário, ir para demandas (mais provável)
      if (peiInfo?.paee?.id) {
        navigate(`/paee-peis/${peiInfo.paee.id}`);
      } else {
        navigate('/demandas');
      }
    }
  };

  useEffect(() => {
    const fetchPEIInfo = async () => {
      if (!pei_id) return;

      let cancelled = false;
      let safetyTimeout: ReturnType<typeof setTimeout> | null = null;

      try {
        // Safety timeout de 30s
        safetyTimeout = setTimeout(() => {
          console.warn('⚠️ [PEIConsolidatedView] get_pei_full_data_by_id demorou mais de 30s');
          if (!cancelled) {
            setLoading(false);
            toast({
              variant: "destructive",
              title: "Demora ao carregar PEI",
              description: "O servidor demorou demais para responder. Você pode tentar novamente."
            });
          }
        }, 30000);

        // Usar RPC SECURITY DEFINER para evitar timeout de RLS
        const { data, error } = await supabase
          .rpc('get_pei_full_data_by_id', { p_pei_id: pei_id })
          .single();

        // Limpar safety timeout
        if (safetyTimeout) clearTimeout(safetyTimeout);

        if (cancelled) return;

        if (error) {
          console.error('Error fetching PEI:', error);
          toast({
            variant: "destructive",
            title: "Erro ao carregar PEI",
            description: error.message
          });
          throw error;
        }
        
        if (!data) {
          toast({
            variant: "destructive",
            title: "PEI não encontrado",
            description: "Este PEI não existe ou foi removido do sistema."
          });
          return;
        }
        
        setPeiInfo(data);
      } catch (error: any) {
        if (cancelled) return;
        console.error('Error fetching PEI:', error);
        toast({
          variant: "destructive",
          title: "Erro",
          description: "Não foi possível carregar o PEI. Tente novamente."
        });
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }

      return () => {
        cancelled = true;
        if (safetyTimeout) clearTimeout(safetyTimeout);
      };
    };

    fetchPEIInfo();
  }, [pei_id, toast]);

  // Buscar módulos do PEI usando RPC seguro
  useEffect(() => {
    const fetchPEIModules = async () => {
      if (!pei_id) return;

      let cancelled = false;
      let safetyTimeout: ReturnType<typeof setTimeout> | null = null;

      try {
        setModulesLoading(true);
        
        // Safety timeout de 30s
        safetyTimeout = setTimeout(() => {
          console.warn('⚠️ [PEIConsolidatedView] get_pei_modules_secure demorou mais de 30s');
          if (!cancelled) {
            setModulesLoading(false);
            toast({
              variant: "destructive",
              title: "Demora ao carregar módulos",
              description: "O servidor demorou demais para responder. Você pode tentar novamente."
            });
          }
        }, 30000);

        const { data, error } = await supabase
          .rpc('get_pei_modules_secure', { p_pei_id: pei_id });

        // Limpar safety timeout
        if (safetyTimeout) clearTimeout(safetyTimeout);

        if (cancelled) return;

        if (error) throw error;

        // Transformar array em objeto de módulos
        const modulesObj = (data || []).reduce((acc: any, mod: any) => {
          acc[mod.module_number] = {
            data: mod.module_data,
            completed: mod.completed
          };
          return acc;
        }, {});

        setModules({ modules: modulesObj });
      } catch (error: any) {
        if (cancelled) return;
        console.error('Error fetching PEI modules:', error);
        toast({
          variant: "destructive",
          title: "Erro ao carregar módulos",
          description: error.message
        });
      } finally {
        if (!cancelled) {
          setModulesLoading(false);
        }
      }

      return () => {
        cancelled = true;
        if (safetyTimeout) clearTimeout(safetyTimeout);
      };
    };

    fetchPEIModules();
  }, [pei_id, toast]);

  const getModuleData = (moduleNum: number) => {
    return modules?.modules[moduleNum]?.data || {};
  };

  const mod7 = getModuleData(7);
  const mod8 = getModuleData(8);
  const mod9 = getModuleData(9);
  const mod10 = getModuleData(10);
  const mod11 = getModuleData(11);

  // Debug log para entender os dados dos módulos
  useEffect(() => {
    if (modules) {
      console.log('📊 [PEIConsolidatedView] Dados dos módulos PEI:', {
        peiId: pei_id,
        totalModules: Object.keys(modules?.modules || {}).length,
        moduleData: Object.entries(modules?.modules || {}).map(([num, mod]: any) => ({
          module: num,
          hasData: !!mod?.data,
          dataKeys: Object.keys(mod?.data || {}),
          completed: mod?.completed
        }))
      });
    }
  }, [modules, pei_id]);

  const sections = [
    { id: 'modulo-7', title: 'Etapas para Elaboração do PEI', hasContent: Object.keys(mod7).length > 0 },
    { id: 'modulo-8', title: 'Caracterização do Processo Educativo', hasContent: Object.keys(mod8).length > 0 },
    { id: 'modulo-9', title: 'Responsáveis pela Elaboração do PEI', hasContent: Object.keys(mod9).length > 0 },
    { id: 'modulo-10', title: 'Estudante na Sala de Aula', hasContent: Object.keys(mod10).length > 0 },
    { id: 'modulo-11', title: 'Plano Educacional Individualizado - Ações', hasContent: Object.keys(mod11).length > 0 }
  ];

  if (loading || modulesLoading) {
    return <LoadingWithProgress message="Carregando PEI" />;
  }

  if (!peiInfo) {
    return (
      <MainLayout>
        <div className="container mx-auto p-4 md:p-6">
          <Card>
            <CardContent className="p-8 text-center">
              <FileText className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">Documento não encontrado</h3>
              <p className="text-muted-foreground mb-4">
                Este PEI não existe ou foi removido do sistema.
              </p>
              <Button onClick={handleBack}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Voltar
              </Button>
            </CardContent>
          </Card>
        </div>
      </MainLayout>
    );
  }

  const student = peiInfo.paee?.student;
  const course = peiInfo.course;

  return (
    <MainLayout>
      <div className="container mx-auto p-4 md:p-6 lg:p-8 space-y-6 max-w-7xl">
        <ConsolidatedHeader
          title="Plano Educacional Individualizado (PEI)"
          studentName={student?.name}
          studentIdentifier={student?.identifier}
          courseName={course?.name}
          status={peiInfo.status}
          period={peiInfo.school_semester}
          turno={peiInfo.turno}
          onEdit={
            hasPermission('edit_pei') && hasPermission('add_pei')
              ? () => navigate(`/pei-modules/${pei_id}`)
              : undefined
          }
          onBack={handleBack}
        />

        <div className={`${isMobile ? 'space-y-4' : 'grid grid-cols-[280px_1fr] gap-8'}`}>
        {!isMobile && (
          <aside className="sticky top-6 self-start">
            <TableOfContents sections={sections} />
          </aside>
        )}

        <main className="space-y-6">
          {isMobile && <TableOfContents sections={sections} />}

          {/* MÓDULO 7 */}
          <ConsolidatedSection id="modulo-7" title="Módulo 7 - Etapas para Elaboração do PEI" icon={Shield}>
            {mod7.estrategias_universalistas && mod7.estrategias_universalistas.length > 0 && (
              <div className="space-y-2">
                <p className="font-semibold">Estratégias Universalistas</p>
                <div className="flex flex-wrap gap-2">
                  {mod7.estrategias_universalistas.map((est: string, idx: number) => (
                    <Badge key={idx} variant="secondary">{est}</Badge>
                  ))}
                </div>
                {mod7.estrategias_outro && (
                  <p className="text-sm text-muted-foreground mt-2">Outro: {mod7.estrategias_outro}</p>
                )}
              </div>
            )}

            {mod7.condicoes_acessibilidade && mod7.condicoes_acessibilidade.length > 0 && (
              <div className="space-y-2 mt-4">
                <p className="font-semibold">Condições de Acessibilidade</p>
                <div className="flex flex-wrap gap-2">
                  {mod7.condicoes_acessibilidade.map((cond: string, idx: number) => (
                    <Badge key={idx} variant="outline">{cond}</Badge>
                  ))}
                </div>
                {mod7.condicoes_acessibilidade_outro && (
                  <p className="text-sm text-muted-foreground mt-2">Outro: {mod7.condicoes_acessibilidade_outro}</p>
                )}
              </div>
            )}

            {mod7.testes_avaliativos_docente && (
              <div className="mt-4">
                <p className="font-semibold mb-2">Testes Avaliativos - Corpo Docente</p>
                <div className="prose prose-sm max-w-none p-3 bg-muted/50 rounded-lg">
                  <p className="whitespace-pre-wrap">{mod7.testes_avaliativos_docente}</p>
                </div>
              </div>
            )}

            {mod7.testes_avaliativos_aee && (
              <div className="mt-4">
                <p className="font-semibold mb-2">Testes Avaliativos - AEE</p>
                <div className="prose prose-sm max-w-none p-3 bg-muted/50 rounded-lg">
                  <p className="whitespace-pre-wrap">{mod7.testes_avaliativos_aee}</p>
                </div>
              </div>
            )}
          </ConsolidatedSection>

          {/* MÓDULO 8 */}
          <ConsolidatedSection id="modulo-8" title="Módulo 8 - Caracterização do Processo Educativo" icon={BookOpen}>
            {mod8.disciplinas_selecionadas && mod8.disciplinas_selecionadas.length > 0 && (
              <div>
                <p className="font-semibold mb-2">Disciplinas Selecionadas para Adaptação</p>
                <p className="text-sm text-muted-foreground">
                  {mod8.disciplinas_selecionadas.length} disciplina(s) marcada(s) para PEA
                </p>
              </div>
            )}
          </ConsolidatedSection>

          {/* MÓDULO 9 */}
          <ConsolidatedSection id="modulo-9" title="Módulo 9 - Responsáveis pela Elaboração do PEI" icon={Users}>
            {mod9.equipe_docente && mod9.equipe_docente.length > 0 && (
              <div className="space-y-2">
                <p className="font-semibold">Equipe Docente</p>
                <ul className="list-disc list-inside space-y-1 text-sm">
                  {mod9.equipe_docente.map((item: string, idx: number) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
                {mod9.equipe_docente_outro && (
                  <p className="text-sm text-muted-foreground">Outro: {mod9.equipe_docente_outro}</p>
                )}
              </div>
            )}

            {mod9.equipe_gestao && mod9.equipe_gestao.length > 0 && (
              <div className="space-y-2 mt-4">
                <p className="font-semibold">Equipe de Gestão</p>
                <ul className="list-disc list-inside space-y-1 text-sm">
                  {mod9.equipe_gestao.map((item: string, idx: number) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
                {mod9.equipe_gestao_outro && (
                  <p className="text-sm text-muted-foreground">Outro: {mod9.equipe_gestao_outro}</p>
                )}
              </div>
            )}

            {mod9.equipe_multidisciplinar && mod9.equipe_multidisciplinar.length > 0 && (
              <div className="space-y-2 mt-4">
                <p className="font-semibold">Equipe Multidisciplinar</p>
                <ul className="list-disc list-inside space-y-1 text-sm">
                  {mod9.equipe_multidisciplinar.map((item: string, idx: number) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
                {mod9.equipe_multidisciplinar_outro && (
                  <p className="text-sm text-muted-foreground">Outro: {mod9.equipe_multidisciplinar_outro}</p>
                )}
              </div>
            )}

            {mod9.equipe_apoio && mod9.equipe_apoio.length > 0 && (
              <div className="space-y-2 mt-4">
                <p className="font-semibold">Equipe de Apoio</p>
                <ul className="list-disc list-inside space-y-1 text-sm">
                  {mod9.equipe_apoio.map((item: string, idx: number) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
                {mod9.equipe_apoio_outro && (
                  <p className="text-sm text-muted-foreground">Outro: {mod9.equipe_apoio_outro}</p>
                )}
              </div>
            )}

            {mod9.familia_responsaveis && mod9.familia_responsaveis.length > 0 && (
              <div className="space-y-2 mt-4">
                <p className="font-semibold">Família e Responsáveis</p>
                <ul className="list-disc list-inside space-y-1 text-sm">
                  {mod9.familia_responsaveis.map((item: string, idx: number) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
                {mod9.familia_responsaveis_outros && (
                  <p className="text-sm text-muted-foreground">Outros: {mod9.familia_responsaveis_outros}</p>
                )}
              </div>
            )}
          </ConsolidatedSection>

          {/* MÓDULO 10 */}
          <ConsolidatedSection id="modulo-10" title="Módulo 10 - Estudante na Sala de Aula" icon={Lightbulb}>
            {mod10.turma && (
              <div className="space-y-2">
                <p className="font-semibold">Turma</p>
                <p className="text-sm">{mod10.turma}</p>
              </div>
            )}

            {mod10.participacao_sala && (
              <div className="space-y-2 mt-4">
                <p className="font-semibold">Participação na Sala</p>
                <p className="text-sm p-3 bg-muted/50 rounded-lg">{mod10.participacao_sala}</p>
                {mod10.participacao_sala_outros && (
                  <p className="text-sm text-muted-foreground">Obs: {mod10.participacao_sala_outros}</p>
                )}
              </div>
            )}

            {mod10.interacao_estudantes && mod10.interacao_estudantes.length > 0 && (
              <div className="space-y-2 mt-4">
                <p className="font-semibold">Interação com Estudantes</p>
                <ul className="list-disc list-inside space-y-1 text-sm">
                  {mod10.interacao_estudantes.map((item: string, idx: number) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {mod10.caracteristicas_estudante && mod10.caracteristicas_estudante.length > 0 && (
              <div className="space-y-2 mt-4">
                <p className="font-semibold">Características do Estudante</p>
                <div className="flex flex-wrap gap-2">
                  {mod10.caracteristicas_estudante.map((car: string, idx: number) => (
                    <Badge key={idx} variant="outline" className="text-xs">{car}</Badge>
                  ))}
                </div>
              </div>
            )}
          </ConsolidatedSection>

          {/* MÓDULO 11 */}
          <ConsolidatedSection id="modulo-11" title="Módulo 11 - Plano Educacional Individualizado" icon={Target}>
            {mod11.adequacoes_organizacionais_necessidade === 'sim' && (
              <div className="space-y-2">
                <p className="font-semibold">Adequações Organizacionais</p>
                {mod11.adequacoes_organizacionais_tipos && mod11.adequacoes_organizacionais_tipos.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {mod11.adequacoes_organizacionais_tipos.map((tipo: string, idx: number) => (
                      <Badge key={idx} variant="secondary">{tipo}</Badge>
                    ))}
                  </div>
                )}
              </div>
            )}

            {mod11.objetivo_original && (
              <div className="space-y-2 mt-4">
                <p className="font-semibold">Objetivo Original</p>
                <div className="prose prose-sm max-w-none p-3 bg-muted/50 rounded-lg">
                  <p className="whitespace-pre-wrap">{mod11.objetivo_original}</p>
                </div>
              </div>
            )}

            {mod11.objetivo_alterado && (
              <div className="space-y-2 mt-4">
                <p className="font-semibold">Objetivo Adaptado</p>
                <div className="prose prose-sm max-w-none p-3 bg-muted/50 rounded-lg">
                  <p className="whitespace-pre-wrap">{mod11.objetivo_alterado}</p>
                </div>
              </div>
            )}

            {(mod11.meta_curto_prazo || mod11.meta_medio_prazo || mod11.meta_longo_prazo) && (
              <div className="space-y-3 mt-4">
                <p className="font-semibold">Metas</p>
                {mod11.meta_curto_prazo && (
                  <div className="p-3 bg-muted/50 rounded-lg">
                    <p className="text-sm font-medium mb-1">Curto Prazo</p>
                    <p className="text-sm whitespace-pre-wrap">{mod11.meta_curto_prazo}</p>
                  </div>
                )}
                {mod11.meta_medio_prazo && (
                  <div className="p-3 bg-muted/50 rounded-lg">
                    <p className="text-sm font-medium mb-1">Médio Prazo</p>
                    <p className="text-sm whitespace-pre-wrap">{mod11.meta_medio_prazo}</p>
                  </div>
                )}
                {mod11.meta_longo_prazo && (
                  <div className="p-3 bg-muted/50 rounded-lg">
                    <p className="text-sm font-medium mb-1">Longo Prazo</p>
                    <p className="text-sm whitespace-pre-wrap">{mod11.meta_longo_prazo}</p>
                  </div>
                )}
              </div>
            )}

            {mod11.metodologia_diferenciacoes === 'sim' && mod11.metodologia_tipos && mod11.metodologia_tipos.length > 0 && (
              <div className="space-y-2 mt-4">
                <p className="font-semibold">Diferenciações na Metodologia</p>
                <div className="flex flex-wrap gap-2">
                  {mod11.metodologia_tipos.map((tipo: string, idx: number) => (
                    <Badge key={idx} variant="outline">{tipo}</Badge>
                  ))}
                </div>
              </div>
            )}

            {mod11.periodicidade_avaliacao && (
              <div className="mt-4 p-3 bg-primary/10 rounded-lg">
                <p className="font-semibold text-primary">Periodicidade de Avaliação</p>
                <p className="text-sm mt-1">{mod11.periodicidade_avaliacao}</p>
                {mod11.dias_aviso_antecipado && (
                  <p className="text-xs text-muted-foreground mt-1">
                    Aviso com {mod11.dias_aviso_antecipado} dias de antecedência
                  </p>
                )}
              </div>
            )}
          </ConsolidatedSection>

          <SignatureSection
            signatures={(Object.values(modules?.modules || {}).find((m: any) => m.completed) as any)?.data?.assinaturas}
            completedAt={(Object.values(modules?.modules || {}).find((m: any) => m.completed) as any)?.data?.data_conclusao}
            completedBy={(Object.values(modules?.modules || {}).find((m: any) => m.completed) as any)?.data?.concluido_por}
          />

          {pei_id && (
            <div className="mt-6">
              <CommentsSection type="pei" id={pei_id} />
            </div>
          )}
        </main>
      </div>
      </div>
    </MainLayout>
  );
}
