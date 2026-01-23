import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { usePEAModule } from '@/hooks/usePEAModule';
import { ConsolidatedHeader } from '@/components/consolidated/ConsolidatedHeader';
import { ConsolidatedSection } from '@/components/consolidated/ConsolidatedSection';
import { TableOfContents } from '@/components/consolidated/TableOfContents';
import { SignatureSection } from '@/components/consolidated/SignatureSection';
import { Skeleton } from '@/components/ui/skeleton';
import { BookOpen, Target, FileText, Lightbulb, ClipboardCheck, Library, Calendar, ArrowLeft, FileCheck } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useIsMobile } from '@/hooks/use-mobile';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { CommentsSection } from '@/components/peis/modules/CommentsSection';
import MainLayout from '@/components/layout/MainLayout';
import { useAuth } from '@/context/AuthContext';
import { LoadingWithProgress } from '@/components/ui/loading-with-progress';

export default function PEAConsolidatedView() {
  const { pea_id } = useParams<{ pea_id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const isMobile = useIsMobile();
  const [peaInfo, setPeaInfo] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [raiId, setRaiId] = useState<string | null>(null);
  const { module } = usePEAModule(pea_id || '');

  useEffect(() => {
    const fetchPEAInfo = async () => {
      if (!pea_id) {
        console.log('⚠️ [PEAConsolidatedView] pea_id não fornecido');
        return;
      }

      try {
        console.log('🚀 [PEAConsolidatedView] Iniciando carregamento do PEA:', pea_id);
        
        // Usar RPC com SECURITY DEFINER para bypassar RLS nas tabelas aninhadas
        const { data, error } = await supabase
          .rpc('get_pea_full_data_by_id', { p_pea_id: pea_id });

        if (error) {
          console.error('❌ [PEAConsolidatedView] Erro na RPC do PEA:', {
            pea_id,
            errorMessage: error.message,
            errorCode: error.code,
            errorDetails: error.details,
            errorHint: error.hint,
            fullError: error
          });
          throw error;
        }
        
        // A RPC retorna um array, pegar o primeiro item
        const row = Array.isArray(data) ? data[0] : data;
        
        if (!row) {
          console.warn('⚠️ [PEAConsolidatedView] PEA não encontrado ou sem permissão:', pea_id);
          setPeaInfo(null);
          setLoading(false);
          return;
        }
        
        // Transformar dados da RPC para o formato esperado pelo componente
        const peaInfo = {
          id: row.pea_id,
          status: row.pea_status,
          created_at: row.pea_created_at,
          updated_at: row.pea_updated_at,
          periodicidade_avaliacao: row.periodicidade_avaliacao,
          prazo_conclusao: row.prazo_conclusao,
          dias_aviso_antecipado: row.dias_aviso_antecipado,
          teacher: row.teacher_id ? {
            id: row.teacher_id,
            name: row.teacher_name,
            email: row.teacher_email
          } : null,
          pei_discipline: {
            id: row.pei_discipline_id,
            discipline: {
              id: row.discipline_id,
              name: row.discipline_name
            },
            pei: {
              id: row.pei_id,
              school_year: row.school_year,
              school_semester: row.school_semester,
              turno: row.turno,
              course: row.course_id ? {
                id: row.course_id,
                name: row.course_name
              } : null,
              course_period: row.course_period_id ? {
                id: row.course_period_id,
                period_number: row.period_number,
                period_type: row.period_type
              } : null,
              paee: {
                id: row.paee_id,
                student: {
                  id: row.student_id,
                  name: row.student_name,
                  identifier: row.student_identifier
                }
              }
            }
          }
        };
        
        console.log('✅ [PEAConsolidatedView] PEA carregado com sucesso:', {
          pea_id: peaInfo.id,
          teacher: peaInfo.teacher?.name,
          discipline: peaInfo.pei_discipline?.discipline?.name,
          student: peaInfo.pei_discipline?.pei?.paee?.student?.name,
          course: peaInfo.pei_discipline?.pei?.course?.name
        });
        
        setPeaInfo(peaInfo);
      } catch (error: any) {
        console.error('❌ [PEAConsolidatedView] ERRO CRÍTICO ao carregar PEA:', error);
        toast({
          variant: 'destructive',
          title: 'Erro ao carregar PEA',
          description: `${error.message}${error.hint ? ` (Dica: ${error.hint})` : ''}`,
          duration: 10000
        });
      } finally {
        setLoading(false);
      }
    };

    fetchPEAInfo();
  }, [pea_id, toast]);

  // Buscar RAI associado ao PEA (MOVIDO PARA ANTES DO RETURN)
  useEffect(() => {
    const fetchRAI = async () => {
      if (!pea_id) return;
      
      const { data } = await supabase
        .from('rais')
        .select('id')
        .eq('pea_id', pea_id)
        .maybeSingle();
      
      if (data) {
        setRaiId(data.id);
      }
    };
    
    fetchRAI();
  }, [pea_id]);

  if (loading) {
    return <LoadingWithProgress message="Carregando PEA" />;
  }

  const moduleData = module?.module_data || {};

  const sections = [
    { id: 'objetivo-geral', title: 'Objetivo Geral', hasContent: !!moduleData.objetivo_geral },
    { id: 'objetivos-especificos', title: 'Objetivos Específicos', hasContent: !!moduleData.objetivos_especificos },
    { id: 'conteudos', title: 'Conteúdos Programáticos', hasContent: !!moduleData.conteudos_programaticos },
    { id: 'metodologia', title: 'Metodologia', hasContent: !!moduleData.metodologia },
    { id: 'avaliacao', title: 'Avaliação', hasContent: !!moduleData.avaliacao },
    { id: 'bibliografia-basica', title: 'Bibliografia Básica', hasContent: !!moduleData.bibliografia_basica },
    { id: 'bibliografia-complementar', title: 'Bibliografia Complementar', hasContent: !!moduleData.bibliografia_complementar },
    { id: 'periodicidade', title: 'Periodicidade e Prazos', hasContent: !!(peaInfo?.periodicidade_avaliacao || moduleData?.periodicidade_avaliacao || peaInfo?.prazo_conclusao) }
  ];

  const handleBack = () => {
    const paeeId = peaInfo?.pei_discipline?.pei?.paee?.id;
    if (paeeId) {
      navigate(`/paee-peis/${paeeId}`);
    } else {
      navigate(-1);
    }
  };

  const getPeriodLabel = (periodicidade?: string) => {
    const labels: Record<string, string> = {
      'mensal': 'Mensal',
      'bimestral': 'Bimestral',
      'trimestral': 'Trimestral',
      'semestral': 'Semestral',
      'anual': 'Anual'
    };
    return periodicidade ? labels[periodicidade] || periodicidade : '';
  };

  if (loading) {
    console.log('⏳ [PEAConsolidatedView] Aguardando carregamento...');
    return (
      <MainLayout>
        <div className="container mx-auto p-4 md:p-6 space-y-6">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-96 w-full" />
        </div>
      </MainLayout>
    );
  }

  if (!peaInfo) {
    console.error('❌ [PEAConsolidatedView] PEA não encontrado após carregamento');
    return (
      <MainLayout>
        <div className="container mx-auto p-4 md:p-6">
          <Card>
            <CardContent className="p-8 text-center">
              <FileText className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">Documento não encontrado</h3>
              <p className="text-muted-foreground mb-4">
                Este PEA não existe, foi removido do sistema, ou você não tem permissão para visualizá-lo.
              </p>
              <p className="text-sm text-muted-foreground mb-4">
                Verifique se você é o professor responsável pela disciplina ou se tem acesso de administrador.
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
  
  console.log('✅ [PEAConsolidatedView] Renderizando página com dados:', {
    pea_id: peaInfo.id,
    teacher: peaInfo.teacher?.name,
    discipline: peaInfo.pei_discipline?.discipline?.name
  });

  const student = peaInfo.pei_discipline?.pei?.paee?.student;
  const course = peaInfo.pei_discipline?.pei?.course;
  const discipline = peaInfo.pei_discipline?.discipline;

  // Validação de permissão de edição
  const canEdit = user?.email === peaInfo?.teacher?.email || 
                  user?.email?.includes('@admin');

  // Ações rápidas para navegação entre documentos
  const quickActions = (
    <div className="flex gap-2 flex-wrap">
      <Badge variant="outline" className="flex items-center gap-1">
        <FileCheck className="h-3 w-3" />
        Visualizando PEA
      </Badge>
      
      {raiId && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate(`/rai-consolidated/${raiId}`)}
        >
          <FileText className="mr-2 h-4 w-4" />
          Ver RAI Associado
        </Button>
      )}
    </div>
  );

  return (
    <MainLayout>
      <div className="container mx-auto p-4 md:p-6 space-y-6">
      <ConsolidatedHeader
        title={`Plano de Ensino Adaptado (PEA) - ${discipline?.name || 'Disciplina'}`}
        studentName={student?.name}
        studentIdentifier={student?.identifier}
        courseName={course?.name}
        status={peaInfo.status}
        period={peaInfo.pei_discipline?.pei?.school_semester}
        turno={peaInfo.pei_discipline?.pei?.turno}
        onEdit={canEdit ? () => navigate(`/pea-modules/${pea_id}`) : undefined}
        onBack={handleBack}
        quickActions={quickActions}
      />

      <div className={`${isMobile ? 'space-y-4' : 'grid grid-cols-[250px_1fr] gap-6'}`}>
        {!isMobile && (
          <aside>
            <TableOfContents sections={sections} />
          </aside>
        )}

        <main className="space-y-4">
          {isMobile && <TableOfContents sections={sections} />}

          <ConsolidatedSection id="objetivo-geral" title="Objetivo Geral" icon={Target}>
            {moduleData.objetivo_geral && (
              <div className="prose prose-sm max-w-none">
                <p className="whitespace-pre-wrap">{moduleData.objetivo_geral}</p>
              </div>
            )}
          </ConsolidatedSection>

          <ConsolidatedSection id="objetivos-especificos" title="Objetivos Específicos" icon={BookOpen}>
            {moduleData.objetivos_especificos && (
              <div className="prose prose-sm max-w-none">
                <p className="whitespace-pre-wrap">{moduleData.objetivos_especificos}</p>
              </div>
            )}
          </ConsolidatedSection>

          <ConsolidatedSection id="conteudos" title="Conteúdos Programáticos" icon={FileText}>
            {moduleData.conteudos_programaticos && (
              <div className="prose prose-sm max-w-none">
                <p className="whitespace-pre-wrap">{moduleData.conteudos_programaticos}</p>
              </div>
            )}
          </ConsolidatedSection>

          <ConsolidatedSection id="metodologia" title="Metodologia" icon={Lightbulb}>
            {moduleData.metodologia && (
              <div className="prose prose-sm max-w-none">
                <p className="whitespace-pre-wrap">{moduleData.metodologia}</p>
              </div>
            )}
          </ConsolidatedSection>

          <ConsolidatedSection id="avaliacao" title="Avaliação" icon={ClipboardCheck}>
            {moduleData.avaliacao && (
              <div className="prose prose-sm max-w-none">
                <p className="whitespace-pre-wrap">{moduleData.avaliacao}</p>
              </div>
            )}
          </ConsolidatedSection>

          <ConsolidatedSection id="bibliografia-basica" title="Bibliografia Básica" icon={Library}>
            {moduleData.bibliografia_basica && (
              <div className="prose prose-sm max-w-none">
                <p className="whitespace-pre-wrap">{moduleData.bibliografia_basica}</p>
              </div>
            )}
          </ConsolidatedSection>

          <ConsolidatedSection id="bibliografia-complementar" title="Bibliografia Complementar" icon={Library}>
            {moduleData.bibliografia_complementar && (
              <div className="prose prose-sm max-w-none">
                <p className="whitespace-pre-wrap">{moduleData.bibliografia_complementar}</p>
              </div>
            )}
          </ConsolidatedSection>

          <ConsolidatedSection 
            id="periodicidade" 
            title="Periodicidade e Prazos" 
            icon={Calendar}
            hideIfEmpty={!peaInfo?.periodicidade_avaliacao && !moduleData?.periodicidade_avaliacao && !peaInfo?.prazo_conclusao}
          >
            <div className="space-y-3">
              {(peaInfo?.periodicidade_avaliacao || moduleData?.periodicidade_avaliacao) && (
                <div>
                  <p className="text-sm font-semibold text-muted-foreground">Periodicidade de Avaliação</p>
                  <p className="text-base">{getPeriodLabel(peaInfo?.periodicidade_avaliacao || moduleData?.periodicidade_avaliacao)}</p>
                </div>
              )}
              {peaInfo?.prazo_conclusao && (
                <div>
                  <p className="text-sm font-semibold text-muted-foreground">Prazo de Conclusão</p>
                  <p className="text-base">
                    {format(new Date(peaInfo.prazo_conclusao), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                  </p>
                </div>
              )}
            </div>
          </ConsolidatedSection>

          <SignatureSection
            signatures={moduleData.assinaturas}
            completedAt={moduleData.data_conclusao}
            completedBy={moduleData.concluido_por}
          />

          {pea_id && <CommentsSection type="pea" id={pea_id} />}
        </main>
      </div>
      </div>
    </MainLayout>
  );
}
