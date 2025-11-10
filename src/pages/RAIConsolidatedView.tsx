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
import { ThumbsUp, MessageSquare, Brain, FileText, Loader2, FileCheck } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CommentsSection } from '@/components/peis/modules/CommentsSection';
import MainLayout from '@/components/layout/MainLayout';
import { useAuth } from '@/context/AuthContext';

export default function RAIConsolidatedView() {
  const { rai_id } = useParams<{ rai_id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const isMobile = useIsMobile();
  const { module, loading } = useRAIModule(rai_id || '');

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

  const getLevelLabel = (level?: string) => {
    const labels: Record<string, string> = {
      'muito_satisfeito': 'Muito Satisfeito',
      'satisfeito': 'Satisfeito',
      'insatisfeito': 'Insatisfeito',
      'muito_insatisfeito': 'Muito Insatisfeito'
    };
    return level ? labels[level] || level : '';
  };

  const getLevelColor = (level?: string) => {
    switch (level) {
      case 'muito_satisfeito':
        return 'bg-green-500';
      case 'satisfeito':
        return 'bg-blue-500';
      case 'insatisfeito':
        return 'bg-orange-500';
      case 'muito_insatisfeito':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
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
    { id: 'consideracoes', title: 'Considerações Finais', hasContent: !!moduleData.consideracoes_finais }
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

  // Validação de permissão de edição
  const canEdit = user?.email === raiInfo?.pea?.teacher?.email || 
                  user?.email?.includes('@admin');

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

          <ConsolidatedSection id="consideracoes" title="Considerações Finais" icon={FileText}>
            {moduleData.consideracoes_finais && (
              <div className="prose prose-sm max-w-none">
                <p className="whitespace-pre-wrap">{moduleData.consideracoes_finais}</p>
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
