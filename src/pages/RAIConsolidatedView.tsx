import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useRAIModule } from '@/hooks/useRAIModule';
import { ConsolidatedHeader } from '@/components/consolidated/ConsolidatedHeader';
import { ConsolidatedSection } from '@/components/consolidated/ConsolidatedSection';
import { TableOfContents } from '@/components/consolidated/TableOfContents';
import { SignatureSection } from '@/components/consolidated/SignatureSection';
import { Skeleton } from '@/components/ui/skeleton';
import { ThumbsUp, MessageSquare, Brain, FileText, Loader2, FileCheck, Users, Heart, TrendingUp, Target } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { CommentsSection } from '@/components/peis/modules/CommentsSection';
import MainLayout from '@/components/layout/MainLayout';
import { useIsDocente } from '@/hooks/useIsDocente';

export default function RAIConsolidatedView() {
  const { rai_id } = useParams<{ rai_id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const isMobile = useIsMobile();
  const { module, loading } = useRAIModule(rai_id || '');
  const { canEdit, loading: permissionLoading } = useIsDocente(undefined, rai_id);

  const raiInfo = module?.rai;

  const moduleData = module?.module_data || {};

  const handleBack = () => {
    const paeeId = raiInfo?.pea?.pei_discipline?.pei?.paee?.id;
    if (paeeId) {
      navigate(`/paee-peis/${paeeId}`);
    } else {
      navigate(-1);
    }
  };

  // Função helper para converter objeto de checkboxes em array
  const convertCheckboxToArray = (checkboxObj: any): string[] => {
    if (!checkboxObj) return [];
    if (Array.isArray(checkboxObj)) return checkboxObj;
    return Object.entries(checkboxObj)
      .filter(([_, value]) => value === true)
      .map(([key, _]) => key);
  };

  const getLevelLabel = (level?: string) => {
    const labels: Record<string, string> = {
      'muito_satisfeito': 'Muito Satisfeito',
      'satisfeito': 'Satisfeito',
      'insatisfeito': 'Insatisfeito',
      'muito_insatisfeito': 'Muito Insatisfeito',
      'satisfatorio': 'Satisfatório',
      'bom': 'Bom',
      'otimo': 'Ótimo'
    };
    return level ? labels[level] || level : 'Não informado';
  };

  const getLevelColor = (level?: string) => {
    switch (level) {
      case 'muito_satisfeito':
      case 'otimo':
        return 'bg-green-500 text-white';
      case 'satisfeito':
      case 'bom':
        return 'bg-blue-500 text-white';
      case 'insatisfeito':
      case 'satisfatorio':
        return 'bg-orange-500 text-white';
      case 'muito_insatisfeito':
        return 'bg-red-500 text-white';
      default:
        return 'bg-gray-500 text-white';
    }
  };

  const formatRelacionamentoKey = (key: string) => {
    const labels: Record<string, string> = {
      'afetivo': 'Afetivo',
      'agressivo': 'Agressivo',
      'socializado': 'Socializado',
      'antissocial': 'Antissocial',
      'outros': 'Outros'
    };
    return labels[key] || key;
  };
  
  const formatCognitivaKey = (key: string) => {
    const labels: Record<string, string> = {
      'foco': 'Foco',
      'memoria': 'Memória',
      'atencao': 'Atenção',
      'compreensao_geral': 'Compreensão Geral',
      'criatividade': 'Criatividade',
      'responsabilidades_sociais': 'Responsabilidades Sociais',
      'outros': 'Outros'
    };
    return labels[key] || key;
  };
  
  const formatSocioemocionalKey = (key: string) => {
    const labels: Record<string, string> = {
      'empatia': 'Empatia',
      'autoestima': 'Autoestima',
      'etica': 'Ética',
      'autoconhecimento': 'Autoconhecimento',
      'confianca': 'Confiança',
      'compromisso': 'Compromisso',
      'autonomia': 'Autonomia',
      'criatividade': 'Criatividade',
      'paciencia': 'Paciência',
      'outros': 'Outros'
    };
    return labels[key] || key;
  };

  const hasSatisfactionData = !!(
    moduleData.satisfacao_objetivos ||
    moduleData.satisfacao_metodologia ||
    moduleData.satisfacao_recursos
  );

  const hasReportsData = !!(moduleData.relato_avancos || moduleData.relato_dificuldades);

  const hasSkillsData = !!(
    moduleData.habilidade_atencao ||
    moduleData.habilidade_criatividade ||
    moduleData.habilidade_organizacao ||
    moduleData.habilidade_autonomia ||
    moduleData.habilidade_proatividade ||
    moduleData.habilidade_frustracao ||
    moduleData.habilidade_empatia ||
    moduleData.habilidade_autoestima ||
    moduleData.habilidade_etica
  );

  const sections = [
    { id: 'satisfacao', title: 'Níveis de Satisfação', hasContent: hasSatisfactionData },
    { id: 'relatos', title: 'Relatos de Aprendizagem', hasContent: hasReportsData },
    { id: 'habilidades', title: 'Habilidades Cognitivas/Socioemocionais', hasContent: hasSkillsData },
    { id: 'aspectos-relacionamento', title: 'Aspectos - Relacionamento', hasContent: !!(moduleData.aspectos_relacionamento || moduleData.aspectos_relacionamento_comentario) },
    { id: 'aspectos-cognitivas', title: 'Aspectos - Cognitivas', hasContent: !!(moduleData.aspectos_cognitivas || moduleData.aspectos_cognitivas_comentario) },
    { id: 'aspectos-socioemocionais', title: 'Aspectos - Socioemocionais', hasContent: !!(moduleData.aspectos_socioemocionais || moduleData.aspectos_socioemocionais_comentario) },
    { id: 'contexto-desenvolvimento', title: 'Contexto e Desenvolvimento', hasContent: !!(moduleData.avancos_gerais || moduleData.dificuldades_aprendizagem_observadas || moduleData.fatores_externos) },
    { id: 'habilidades-desenvolvidas', title: 'Habilidades Desenvolvidas', hasContent: !!(moduleData.habilidades_desenvolvidas && moduleData.habilidades_desenvolvidas.length > 0) },
    { id: 'consideracoes', title: 'Considerações Finais', hasContent: !!moduleData.consideracoes_finais },
    { id: 'parecer', title: 'Parecer Final', hasContent: !!moduleData.parecer }
  ];

  if (loading) {
    return (
      <MainLayout>
        <div className="container mx-auto p-4 md:p-6 space-y-6">
          <Skeleton className="h-40 w-full" />
          <div className="text-center space-y-2">
            <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto" />
            <p className="text-sm font-medium">Carregando visualização do RAI...</p>
            <p className="text-xs text-muted-foreground">Processando dados...</p>
          </div>
          <Skeleton className="h-96 w-full" />
        </div>
      </MainLayout>
    );
  }

  if (!raiInfo) {
    return (
      <MainLayout>
        <div className="container mx-auto p-4 md:p-6">
          <p>RAI não encontrado.</p>
        </div>
      </MainLayout>
    );
  }

  const student = raiInfo.pea?.pei_discipline?.pei?.paee?.student;
  const course = raiInfo.pea?.pei_discipline?.pei?.course;
  const discipline = raiInfo.pea?.pei_discipline?.discipline;

  // Ações rápidas para navegação entre documentos
  const quickActions = (
    <div className="flex gap-2 flex-wrap">
      <Badge variant="outline" className="flex items-center gap-1">
        <FileCheck className="h-3 w-3" />
        Visualizando RAI
      </Badge>
      
      {raiInfo?.pea?.id && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate(`/pea-consolidated/${raiInfo.pea.id}`)}
        >
          <FileText className="mr-2 h-4 w-4" />
          Ver PEA Relacionado
        </Button>
      )}
    </div>
  );

  return (
    <MainLayout>
      <div className="container mx-auto p-4 md:p-6 space-y-6">
      <ConsolidatedHeader
        title={`Relatório de Acompanhamento Individualizado (RAI) - ${discipline?.name || 'Disciplina'}`}
        studentName={student?.name}
        studentIdentifier={student?.identifier}
        courseName={course?.name}
        status={raiInfo.status}
        period={raiInfo.pea?.pei_discipline?.pei?.school_semester}
        turno={raiInfo.pea?.pei_discipline?.pei?.turno}
        onEdit={canEdit ? () => navigate(`/rai-modules/${rai_id}`) : undefined}
        onBack={handleBack}
        quickActions={quickActions}
      />

      <div className={`${isMobile ? 'space-y-4' : 'grid grid-cols-[300px_1fr] gap-6'}`}>
        {!isMobile && (
          <aside>
            <TableOfContents sections={sections} />
          </aside>
        )}

        <main className="space-y-4">
          {isMobile && <TableOfContents sections={sections} />}

          <ConsolidatedSection id="satisfacao" title="Níveis de Satisfação da Aplicação do PEI" icon={ThumbsUp} hideIfEmpty={!hasSatisfactionData}>
            <div className="space-y-4">
              {moduleData.satisfacao_objetivos && (
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 p-3 bg-muted/50 rounded-lg">
                  <span className={`font-medium ${isMobile ? 'text-sm' : ''}`}>Alcance dos objetivos</span>
                  <Badge className={`${getLevelColor(moduleData.satisfacao_objetivos)} text-white w-fit`}>
                    {getLevelLabel(moduleData.satisfacao_objetivos)}
                  </Badge>
                </div>
              )}
              {moduleData.satisfacao_metodologia && (
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 p-3 bg-muted/50 rounded-lg">
                  <span className={`font-medium ${isMobile ? 'text-sm' : ''}`}>Adequação da metodologia</span>
                  <Badge className={`${getLevelColor(moduleData.satisfacao_metodologia)} text-white w-fit`}>
                    {getLevelLabel(moduleData.satisfacao_metodologia)}
                  </Badge>
                </div>
              )}
              {moduleData.satisfacao_recursos && (
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 p-3 bg-muted/50 rounded-lg">
                  <span className={`font-medium ${isMobile ? 'text-sm' : ''}`}>Adequação dos recursos didáticos</span>
                  <Badge className={`${getLevelColor(moduleData.satisfacao_recursos)} text-white w-fit`}>
                    {getLevelLabel(moduleData.satisfacao_recursos)}
                  </Badge>
                </div>
              )}
            </div>
          </ConsolidatedSection>

          <ConsolidatedSection id="relatos" title="Relatos de Aprendizagem" icon={MessageSquare} hideIfEmpty={!hasReportsData}>
            <div className="space-y-4">
              {moduleData.relato_avancos && (
                <div>
                  <p className={`font-semibold mb-2 ${isMobile ? 'text-sm' : ''}`}>Avanços na aprendizagem</p>
                  <div className="prose prose-sm max-w-none p-3 bg-muted/50 rounded-lg">
                    <p className="whitespace-pre-wrap">{moduleData.relato_avancos}</p>
                  </div>
                </div>
              )}
              {moduleData.relato_dificuldades && (
                <div>
                  <p className={`font-semibold mb-2 ${isMobile ? 'text-sm' : ''}`}>Dificuldades na aprendizagem</p>
                  <div className="prose prose-sm max-w-none p-3 bg-muted/50 rounded-lg">
                    <p className="whitespace-pre-wrap">{moduleData.relato_dificuldades}</p>
                  </div>
                </div>
              )}
            </div>
          </ConsolidatedSection>

          <ConsolidatedSection id="habilidades" title="Observação das Habilidades Cognitivas/Socioemocionais" icon={Brain} hideIfEmpty={!hasSkillsData}>
            <div className="grid md:grid-cols-2 gap-3">
              {moduleData.habilidade_atencao && (
                <div className="p-3 bg-muted/50 rounded-lg">
                  <p className={`font-medium mb-1 ${isMobile ? 'text-sm' : ''}`}>Atenção/Concentração</p>
                  <Badge className={`${getLevelColor(moduleData.habilidade_atencao)} text-white ${isMobile ? 'text-xs' : ''}`}>
                    {getLevelLabel(moduleData.habilidade_atencao)}
                  </Badge>
                </div>
              )}
              {moduleData.habilidade_criatividade && (
                <div className="p-3 bg-muted/50 rounded-lg">
                  <p className={`font-medium mb-1 ${isMobile ? 'text-sm' : ''}`}>Criatividade</p>
                  <Badge className={`${getLevelColor(moduleData.habilidade_criatividade)} text-white ${isMobile ? 'text-xs' : ''}`}>
                    {getLevelLabel(moduleData.habilidade_criatividade)}
                  </Badge>
                </div>
              )}
              {moduleData.habilidade_organizacao && (
                <div className="p-3 bg-muted/50 rounded-lg">
                  <p className={`font-medium mb-1 ${isMobile ? 'text-sm' : ''}`}>Organização</p>
                  <Badge className={`${getLevelColor(moduleData.habilidade_organizacao)} text-white ${isMobile ? 'text-xs' : ''}`}>
                    {getLevelLabel(moduleData.habilidade_organizacao)}
                  </Badge>
                </div>
              )}
              {moduleData.habilidade_autonomia && (
                <div className="p-3 bg-muted/50 rounded-lg">
                  <p className={`font-medium mb-1 ${isMobile ? 'text-sm' : ''}`}>Autonomia</p>
                  <Badge className={`${getLevelColor(moduleData.habilidade_autonomia)} text-white ${isMobile ? 'text-xs' : ''}`}>
                    {getLevelLabel(moduleData.habilidade_autonomia)}
                  </Badge>
                </div>
              )}
              {moduleData.habilidade_proatividade && (
                <div className="p-3 bg-muted/50 rounded-lg">
                  <p className={`font-medium mb-1 ${isMobile ? 'text-sm' : ''}`}>Proatividade</p>
                  <Badge className={`${getLevelColor(moduleData.habilidade_proatividade)} text-white ${isMobile ? 'text-xs' : ''}`}>
                    {getLevelLabel(moduleData.habilidade_proatividade)}
                  </Badge>
                </div>
              )}
              {moduleData.habilidade_frustracao && (
                <div className="p-3 bg-muted/50 rounded-lg">
                  <p className={`font-medium mb-1 ${isMobile ? 'text-sm' : ''}`}>Tolerância à Frustração</p>
                  <Badge className={`${getLevelColor(moduleData.habilidade_frustracao)} text-white ${isMobile ? 'text-xs' : ''}`}>
                    {getLevelLabel(moduleData.habilidade_frustracao)}
                  </Badge>
                </div>
              )}
              {moduleData.habilidade_empatia && (
                <div className="p-3 bg-muted/50 rounded-lg">
                  <p className={`font-medium mb-1 ${isMobile ? 'text-sm' : ''}`}>Empatia</p>
                  <Badge className={`${getLevelColor(moduleData.habilidade_empatia)} text-white ${isMobile ? 'text-xs' : ''}`}>
                    {getLevelLabel(moduleData.habilidade_empatia)}
                  </Badge>
                </div>
              )}
              {moduleData.habilidade_autoestima && (
                <div className="p-3 bg-muted/50 rounded-lg">
                  <p className={`font-medium mb-1 ${isMobile ? 'text-sm' : ''}`}>Autoestima</p>
                  <Badge className={`${getLevelColor(moduleData.habilidade_autoestima)} text-white ${isMobile ? 'text-xs' : ''}`}>
                    {getLevelLabel(moduleData.habilidade_autoestima)}
                  </Badge>
                </div>
              )}
              {moduleData.habilidade_etica && (
                <div className="p-3 bg-muted/50 rounded-lg">
                  <p className={`font-medium mb-1 ${isMobile ? 'text-sm' : ''}`}>Ética</p>
                  <Badge className={`${getLevelColor(moduleData.habilidade_etica)} text-white ${isMobile ? 'text-xs' : ''}`}>
                    {getLevelLabel(moduleData.habilidade_etica)}
                  </Badge>
                </div>
              )}
            </div>
          </ConsolidatedSection>

          {/* Aspectos Observados - Relacionamento */}
          <ConsolidatedSection id="aspectos-relacionamento" title="Aspectos Observados - Relacionamento" icon={Users}>
            {moduleData.aspectos_relacionamento && convertCheckboxToArray(moduleData.aspectos_relacionamento).length > 0 && (
              <div className="space-y-2">
                <p className="font-semibold">Tipo de relacionamento:</p>
                <div className="flex flex-wrap gap-2">
                  {convertCheckboxToArray(moduleData.aspectos_relacionamento).map((key) => (
                    <Badge key={key} variant="secondary">
                      {formatRelacionamentoKey(key)}
                    </Badge>
                  ))}
                </div>
                {moduleData.aspectos_relacionamento_outros_texto && (
                  <p className="text-sm text-muted-foreground mt-2">
                    Outros: {moduleData.aspectos_relacionamento_outros_texto}
                  </p>
                )}
              </div>
            )}
            {moduleData.aspectos_relacionamento_comentario && (
              <div className="mt-4">
                <p className="font-semibold mb-2">Comentários:</p>
                <div className="prose prose-sm max-w-none p-3 bg-muted/50 rounded-lg">
                  <p className="whitespace-pre-wrap">{moduleData.aspectos_relacionamento_comentario}</p>
                </div>
              </div>
            )}
          </ConsolidatedSection>

          {/* Aspectos Observados - Habilidades Cognitivas */}
          <ConsolidatedSection id="aspectos-cognitivas" title="Aspectos Observados - Habilidades Cognitivas" icon={Brain}>
            {moduleData.aspectos_cognitivas && convertCheckboxToArray(moduleData.aspectos_cognitivas).length > 0 && (
              <div className="space-y-2">
                <p className="font-semibold">Habilidades observadas:</p>
                <div className="flex flex-wrap gap-2">
                  {convertCheckboxToArray(moduleData.aspectos_cognitivas).map((key) => (
                    <Badge key={key} variant="secondary">
                      {formatCognitivaKey(key)}
                    </Badge>
                  ))}
                </div>
                {moduleData.aspectos_cognitivas_outros_texto && (
                  <p className="text-sm text-muted-foreground mt-2">
                    Outros: {moduleData.aspectos_cognitivas_outros_texto}
                  </p>
                )}
              </div>
            )}
            {moduleData.aspectos_cognitivas_comentario && (
              <div className="mt-4">
                <p className="font-semibold mb-2">Comentários:</p>
                <div className="prose prose-sm max-w-none p-3 bg-muted/50 rounded-lg">
                  <p className="whitespace-pre-wrap">{moduleData.aspectos_cognitivas_comentario}</p>
                </div>
              </div>
            )}
          </ConsolidatedSection>

          {/* Aspectos Observados - Habilidades Socioemocionais */}
          <ConsolidatedSection id="aspectos-socioemocionais" title="Aspectos Observados - Habilidades Socioemocionais" icon={Heart}>
            {moduleData.aspectos_socioemocionais && convertCheckboxToArray(moduleData.aspectos_socioemocionais).length > 0 && (
              <div className="space-y-2">
                <p className="font-semibold">Habilidades observadas:</p>
                <div className="flex flex-wrap gap-2">
                  {convertCheckboxToArray(moduleData.aspectos_socioemocionais).map((key) => (
                    <Badge key={key} variant="secondary">
                      {formatSocioemocionalKey(key)}
                    </Badge>
                  ))}
                </div>
                {moduleData.aspectos_socioemocionais_outros_texto && (
                  <p className="text-sm text-muted-foreground mt-2">
                    Outros: {moduleData.aspectos_socioemocionais_outros_texto}
                  </p>
                )}
              </div>
            )}
            {moduleData.aspectos_socioemocionais_comentario && (
              <div className="mt-4">
                <p className="font-semibold mb-2">Comentários:</p>
                <div className="prose prose-sm max-w-none p-3 bg-muted/50 rounded-lg">
                  <p className="whitespace-pre-wrap">{moduleData.aspectos_socioemocionais_comentario}</p>
                </div>
              </div>
            )}
          </ConsolidatedSection>

        {/* Contexto e Desenvolvimento do Estudante */}
        <ConsolidatedSection id="contexto-desenvolvimento" title="Contexto e Desenvolvimento do Estudante" icon={TrendingUp}>
          {moduleData.avancos_gerais && (
            <div className="mb-4">
              <p className="font-semibold mb-2">Avanços Gerais no Período</p>
              <div className="prose prose-sm max-w-none p-3 bg-muted/50 rounded-lg">
                <p className="whitespace-pre-wrap">{moduleData.avancos_gerais}</p>
              </div>
            </div>
          )}
          {moduleData.dificuldades_aprendizagem_observadas && (
            <div className="mb-4">
              <p className="font-semibold mb-2">Dificuldades de Aprendizagem Observadas</p>
              <div className="prose prose-sm max-w-none p-3 bg-muted/50 rounded-lg">
                <p className="whitespace-pre-wrap">{moduleData.dificuldades_aprendizagem_observadas}</p>
              </div>
            </div>
          )}
          {moduleData.fatores_externos && (
            <div>
              <p className="font-semibold mb-2">Fatores Externos Influenciadores</p>
              <div className="prose prose-sm max-w-none p-3 bg-muted/50 rounded-lg">
                <p className="whitespace-pre-wrap">{moduleData.fatores_externos}</p>
              </div>
            </div>
          )}
        </ConsolidatedSection>

          {/* Habilidades e Competências Desenvolvidas */}
          <ConsolidatedSection id="habilidades-desenvolvidas" title="Habilidades e Competências Desenvolvidas" icon={Target}>
            {moduleData.habilidades_desenvolvidas && moduleData.habilidades_desenvolvidas.length > 0 && (
              <div className="space-y-3">
                {moduleData.habilidades_desenvolvidas.map((hab: any, idx: number) => (
                  <Card key={idx} className="border-l-4 border-l-primary/50">
                    <CardContent className="pt-4 pb-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <p className="font-semibold mb-1">{hab.descricao || 'Não informado'}</p>
                          {hab.observacoes && (
                            <p className="text-sm text-muted-foreground mt-2 whitespace-pre-wrap">{hab.observacoes}</p>
                          )}
                        </div>
                        <Badge className={getLevelColor(hab.nivel)}>
                          {getLevelLabel(hab.nivel)}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </ConsolidatedSection>

          {/* Considerações Finais */}
          <ConsolidatedSection id="consideracoes" title="Considerações Finais" icon={FileText}>
            {moduleData.consideracoes_finais && (
              <div className="prose prose-sm max-w-none p-3 bg-muted/50 rounded-lg">
                <p className="whitespace-pre-wrap">{moduleData.consideracoes_finais}</p>
              </div>
            )}
          </ConsolidatedSection>

          {/* Parecer Final */}
          <ConsolidatedSection id="parecer" title="Parecer Final" icon={FileText}>
            {moduleData.parecer && (
              <div className="prose prose-sm max-w-none p-4 bg-muted/30 rounded-lg border-l-4 border-l-primary">
                <p className="whitespace-pre-wrap">{moduleData.parecer}</p>
              </div>
            )}
          </ConsolidatedSection>

          <SignatureSection
            signatures={moduleData.assinaturas}
            completedAt={moduleData.data_conclusao}
            completedBy={moduleData.concluido_por}
          />

          {rai_id && <CommentsSection type="rai" id={rai_id} />}
        </main>
      </div>
      </div>
    </MainLayout>
  );
}
