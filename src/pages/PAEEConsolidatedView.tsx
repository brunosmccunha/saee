import { useParams, useNavigate } from 'react-router-dom';
import { usePAEECompleteData } from '@/hooks/usePAEECompleteData';
import { usePAEEModules } from '@/hooks/usePAEEModules';
import { useRAIModulesData } from '@/hooks/useRAIModulesData';
import MainLayout from '@/components/layout/MainLayout';
import { ConsolidatedHeader } from '@/components/consolidated/ConsolidatedHeader';
import { ConsolidatedSection } from '@/components/consolidated/ConsolidatedSection';
import { TableOfContents } from '@/components/consolidated/TableOfContents';
import { SignatureSection } from '@/components/consolidated/SignatureSection';
import { CommentsSection } from '@/components/peis/modules/CommentsSection';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useIsMobile } from '@/hooks/use-mobile';
import { 
  User, Heart, GraduationCap, Accessibility, 
  TrendingUp, Target, FileText, Eye, Pencil,
  BookOpen, ClipboardList
} from 'lucide-react';

export default function PAEEConsolidatedView() {
  const { paee_id } = useParams();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  
  const { paee, peis, allPEAs, allRAIs, loading } = usePAEECompleteData(paee_id);
  const { modules } = usePAEEModules(paee_id || '');
  
  // Buscar módulos dos RAIs
  const raiIds = allRAIs?.map(r => r.id) || [];
  const { data: raiModulesData } = useRAIModulesData(raiIds);

  if (loading) {
    return (
      <div className="container mx-auto py-8 space-y-6">
        <Skeleton className="h-[120px] w-full" />
        <Skeleton className="h-[200px] w-full" />
        <Skeleton className="h-[300px] w-full" />
        <Skeleton className="h-[400px] w-full" />
      </div>
    );
  }

  if (!paee) {
    return (
      <div className="container mx-auto py-8">
        <Card>
          <CardContent className="p-8 text-center">
            <p className="text-muted-foreground">PAEE não encontrado</p>
            <Button onClick={() => navigate('/dashboard')} className="mt-4">
              Voltar ao Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const moduleData = paee?.paee_modules ? paee.paee_modules.reduce((acc, module) => {
    acc[module.module_number] = module;
    return acc;
  }, {} as Record<number, any>) : {};

  // Seções para o sumário da aba PAEE
  const paeeSections = [
    { id: 'modulo-1', title: 'Módulo 1 - Identificação', hasContent: !!moduleData[1]?.module_data },
    { id: 'modulo-2', title: 'Módulo 2 - Saúde', hasContent: !!moduleData[2]?.module_data },
    { id: 'modulo-3', title: 'Módulo 3 - Histórico Escolar', hasContent: !!moduleData[3]?.module_data },
    { id: 'modulo-4', title: 'Módulo 4 - Funcionalidade', hasContent: !!moduleData[4]?.module_data },
    { id: 'modulo-5', title: 'Módulo 5 - Desenvolvimento', hasContent: !!moduleData[5]?.module_data },
    { id: 'modulo-6', title: 'Módulo 6 - Plano de Atendimento', hasContent: !!moduleData[6]?.module_data }
  ];

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'Autorizado': return 'default';
      case 'Não autorizado': return 'destructive';
      case 'Em análise': return 'secondary';
      default: return 'outline';
    }
  };

  const renderFieldValue = (value: any) => {
    if (!value) return <span className="text-muted-foreground">Não informado</span>;
    if (Array.isArray(value)) return value.join(', ');
    if (typeof value === 'boolean') return value ? 'Sim' : 'Não';
    return value;
  };

  const getLevelLabel = (level?: string) => {
    const labels: Record<string, string> = {
      'muito_satisfeito': 'Muito Satisfeito',
      'satisfeito': 'Satisfeito',
      'insatisfeito': 'Insatisfeito',
      'muito_insatisfeito': 'Muito Insatisfeito'
    };
    return level ? labels[level] || level : 'Não informado';
  };

  return (
    <MainLayout>
      <div className="container mx-auto p-4 md:p-6 lg:p-8 space-y-6 max-w-7xl">
        <ConsolidatedHeader
          title="Dados Consolidados - PAEE"
          studentName={paee.student?.name}
          studentIdentifier={paee.student?.identifier}
          status={paee.status}
          onBack={() => navigate(`/paee-view/${paee_id}`)}
        />
        <Tabs defaultValue="paee" className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-6">
            <TabsTrigger value="paee">PAEE</TabsTrigger>
            <TabsTrigger value="peis">PEIs ({peis?.length || 0})</TabsTrigger>
            <TabsTrigger value="peas">PEAs ({allPEAs?.length || 0})</TabsTrigger>
            <TabsTrigger value="rais">RAIs ({allRAIs?.length || 0})</TabsTrigger>
          </TabsList>

          {/* Aba PAEE */}
          <TabsContent value="paee">
            <div className={`grid ${isMobile ? 'grid-cols-1' : 'grid-cols-[250px_1fr]'} gap-6`}>
              {!isMobile && (
                <TableOfContents sections={paeeSections} />
              )}
              
              <div className="space-y-6">
                {/* Módulo 1 - Identificação */}
                <ConsolidatedSection 
                  id="modulo-1" 
                  title="Módulo 1 - Identificação do Estudante" 
                  icon={User}
                  hideIfEmpty={false}
                >
                  <div className="grid gap-4">
                    <div><strong>Instituição:</strong> Instituto Federal da Paraíba - IFPB</div>
                    <div><strong>Nome:</strong> {paee.student?.name}</div>
                    <div><strong>Matrícula:</strong> {paee.student?.identifier}</div>
                    <div><strong>E-mail:</strong> {paee.student?.email}</div>
                    <div><strong>Data de Nascimento:</strong> {paee.student?.birth_date}</div>
                    
                    {moduleData[1]?.module_data && (
                      <>
                        <div><strong>Ano de Ingresso:</strong> {renderFieldValue(moduleData[1].module_data.ano_ingresso)}</div>
                        <div><strong>Escolaridade Atual:</strong> {renderFieldValue(moduleData[1].module_data.escolaridade_atual)}</div>
                        <div><strong>Situação Acadêmica:</strong> {renderFieldValue(moduleData[1].module_data.situacao_academica)}</div>
                        <div><strong>Motivo do Encaminhamento:</strong> {renderFieldValue(moduleData[1].module_data.motivo_encaminhamento)}</div>
                        {moduleData[1].module_data.motivo_outro && (
                          <div><strong>Outro Motivo:</strong> {moduleData[1].module_data.motivo_outro}</div>
                        )}
                      </>
                    )}
                  </div>
                </ConsolidatedSection>

                {/* Módulo 2 - Autorização */}
                <ConsolidatedSection 
                  id="modulo-2" 
                  title="Módulo 2 - Autorização" 
                  icon={Heart}
                  hideIfEmpty={false}
                >
                  {moduleData[2]?.module_data ? (
                    <div className="grid gap-4">
                      <div>
                        <strong>Autoriza Avaliação:</strong> {moduleData[2].module_data.autoriza_avaliacao === 'sim' ? 'Sim' : 'Não'}
                      </div>
                      <div>
                        <strong>Nome do Autorizador:</strong> {renderFieldValue(moduleData[2].module_data.nome_autorizador)}
                      </div>
                      <div>
                        <strong>CPF do Autorizador:</strong> {renderFieldValue(moduleData[2].module_data.cpf_autorizador)}
                      </div>
                      <div>
                        <strong>Grau de Parentesco:</strong> {renderFieldValue(moduleData[2].module_data.grau_parentesco)}
                      </div>
                      <div>
                        <strong>Data de Autorização:</strong> {renderFieldValue(moduleData[2].module_data.data_autorizacao)}
                      </div>
                      {moduleData[2].module_data.notes && (
                        <div>
                          <strong>Observações:</strong> {moduleData[2].module_data.notes}
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-muted-foreground">Módulo não preenchido</p>
                  )}
                </ConsolidatedSection>

                {/* Módulo 3 - Dados Pessoais e Sociais */}
                <ConsolidatedSection 
                  id="modulo-3" 
                  title="Módulo 3 - Dados Pessoais e Sociais" 
                  icon={GraduationCap}
                  hideIfEmpty={false}
                >
                  {moduleData[3]?.module_data ? (
                    <div className="grid gap-4">
                      <div><strong>Nome Completo:</strong> {renderFieldValue(moduleData[3].module_data.nome_completo)}</div>
                      <div><strong>Data de Nascimento:</strong> {renderFieldValue(moduleData[3].module_data.data_nascimento)}</div>
                      <div><strong>Gênero:</strong> {renderFieldValue(moduleData[3].module_data.genero)}</div>
                      <div><strong>Telefone:</strong> {renderFieldValue(moduleData[3].module_data.telefone_contato)}</div>
                      <div><strong>Possui Filhos:</strong> {moduleData[3].module_data.possui_filhos === 'sim' ? 'Sim' : 'Não'}</div>
                      {moduleData[3].module_data.trabalha === 'sim' && (
                        <>
                          <div><strong>Horário de Trabalho:</strong> {renderFieldValue(moduleData[3].module_data.horario_trabalho)}</div>
                          <div><strong>Jornada:</strong> {renderFieldValue(moduleData[3].module_data.jornada_trabalho)}</div>
                        </>
                      )}
                      {moduleData[3].module_data.gostaria_aprender && (
                        <div><strong>Gostaria de Aprender:</strong> {moduleData[3].module_data.gostaria_aprender}</div>
                      )}
                    </div>
                  ) : (
                    <p className="text-muted-foreground">Módulo não preenchido</p>
                  )}
                </ConsolidatedSection>

                {/* Módulo 4 - Perfil Sociocultural da Família */}
                <ConsolidatedSection 
                  id="modulo-4" 
                  title="Módulo 4 - Perfil Sociocultural da Família" 
                  icon={Accessibility}
                  hideIfEmpty={false}
                >
                  {moduleData[4]?.module_data ? (
                    <div className="grid gap-4">
                      <div>
                        <strong>Responsáveis:</strong>
                        {moduleData[4].module_data.responsaveis?.length > 0 ? (
                          <div className="mt-2 space-y-2">
                            {moduleData[4].module_data.responsaveis.map((resp: any, idx: number) => (
                              <div key={idx} className="border-l-2 border-primary pl-3">
                                <p><strong>Nome:</strong> {resp.nome}</p>
                                <p><strong>CPF:</strong> {resp.cpf}</p>
                                <p><strong>Telefone:</strong> {resp.telefone}</p>
                                <p><strong>Profissão:</strong> {resp.profissao}</p>
                                <p><strong>Escolaridade:</strong> {resp.escolaridade}</p>
                              </div>
                            ))}
                          </div>
                        ) : <p>Não informado</p>}
                      </div>
                      <div><strong>Com quem convive:</strong> {renderFieldValue(moduleData[4].module_data.membros_convivem)}</div>
                      <div><strong>Possui irmãos:</strong> {moduleData[4].module_data.possui_irmaos}</div>
                      {moduleData[4].module_data.possui_irmaos === 'Sim' && (
                        <>
                          <div><strong>Quantidade de irmãos:</strong> {moduleData[4].module_data.quantidade_irmaos}</div>
                          <div><strong>Afinidade com irmãos:</strong> {moduleData[4].module_data.afinidade_irmaos}</div>
                        </>
                      )}
                      <div><strong>Renda familiar:</strong> {moduleData[4].module_data.renda_familiar}</div>
                      <div><strong>Usa medicamento:</strong> {moduleData[4].module_data.usa_medicamento}</div>
                      {moduleData[4].module_data.usa_medicamento === 'Sim' && (
                        <div><strong>Qual medicamento:</strong> {moduleData[4].module_data.qual_medicamento}</div>
                      )}
                      <div><strong>Diagnóstico de deficiência/TEA:</strong> {moduleData[4].module_data.diagnostico_deficiencia_tea}</div>
                      {moduleData[4].module_data.diagnostico_deficiencia_tea === 'Sim' && (
                        <>
                          <div><strong>Qual diagnóstico:</strong> {moduleData[4].module_data.qual_diagnostico}</div>
                          <div><strong>Idade do diagnóstico:</strong> {moduleData[4].module_data.idade_diagnostico}</div>
                        </>
                      )}
                      <div><strong>Realiza acompanhamentos:</strong> {moduleData[4].module_data.realiza_acompanhamentos}</div>
                      {moduleData[4].module_data.realiza_acompanhamentos === 'Sim' && (
                        <div><strong>Quais acompanhamentos:</strong> {renderFieldValue(moduleData[4].module_data.quais_acompanhamentos)}</div>
                      )}
                    </div>
                  ) : (
                    <p className="text-muted-foreground">Módulo não preenchido</p>
                  )}
                </ConsolidatedSection>

                {/* Módulo 5 - Trajetória Escolar Anterior */}
                <ConsolidatedSection 
                  id="modulo-5" 
                  title="Módulo 5 - Trajetória Escolar Anterior" 
                  icon={TrendingUp}
                  hideIfEmpty={false}
                >
                  {moduleData[5]?.module_data ? (
                    <div className="grid gap-4">
                      <div><strong>Frequentou creche:</strong> {moduleData[5].module_data.frequentou_creche}</div>
                      {moduleData[5].module_data.frequentou_creche === 'Sim' && (
                        <>
                          <div><strong>Onde:</strong> {moduleData[5].module_data.creche_onde}</div>
                          <div><strong>Período:</strong> {moduleData[5].module_data.creche_periodo}</div>
                        </>
                      )}
                      <div><strong>Frequentou pré-escola:</strong> {moduleData[5].module_data.frequentou_preescola}</div>
                      {moduleData[5].module_data.frequentou_preescola === 'Sim' && (
                        <>
                          <div><strong>Onde:</strong> {moduleData[5].module_data.preescola_onde}</div>
                          <div><strong>Período:</strong> {moduleData[5].module_data.preescola_periodo}</div>
                        </>
                      )}
                      <div><strong>Alfabetizado:</strong> {moduleData[5].module_data.foi_alfabetizado}</div>
                      {moduleData[5].module_data.foi_alfabetizado === 'Sim' && (
                        <div><strong>Onde:</strong> {moduleData[5].module_data.alfabetizado_onde}</div>
                      )}
                      <div><strong>Quantas escolas:</strong> {moduleData[5].module_data.quantas_escolas}</div>
                      <div><strong>Última escola:</strong> {moduleData[5].module_data.ultima_escola}</div>
                      <div><strong>Já reprovou:</strong> {moduleData[5].module_data.ja_reprovou}</div>
                      {moduleData[5].module_data.ja_reprovou === 'Sim' && (
                        <>
                          <div><strong>Quantas:</strong> {moduleData[5].module_data.quantas_reprovacoes}</div>
                          <div><strong>Séries:</strong> {renderFieldValue(moduleData[5].module_data.series_reprovadas)}</div>
                        </>
                      )}
                      <div><strong>Recebeu AEE:</strong> {moduleData[5].module_data.recebeu_aee}</div>
                      {moduleData[5].module_data.recebeu_aee === 'Sim' && (
                        <>
                          <div><strong>Onde:</strong> {moduleData[5].module_data.aee_onde}</div>
                          <div><strong>Período:</strong> {moduleData[5].module_data.aee_periodo}</div>
                        </>
                      )}
                    </div>
                  ) : (
                    <p className="text-muted-foreground">Módulo não preenchido</p>
                  )}
                </ConsolidatedSection>

                {/* Módulo 6 - Histórico Escolar na Última Instituição */}
                <ConsolidatedSection 
                  id="modulo-6" 
                  title="Módulo 6 - Histórico Escolar na Última Instituição" 
                  icon={Target}
                  hideIfEmpty={false}
                >
                  {moduleData[6]?.module_data ? (
                    <div className="grid gap-4">
                      <div>
                        <strong>Histórico Escolar:</strong>
                        <p className="whitespace-pre-wrap">{moduleData[6].module_data.historico_escolar}</p>
                      </div>
                      <div>
                        <strong>Disciplinas com dificuldade:</strong>
                        <p className="whitespace-pre-wrap">{renderFieldValue(moduleData[6].module_data.disciplinas_dificuldade)}</p>
                      </div>
                      <div>
                        <strong>Disciplinas com melhor desempenho:</strong>
                        <p className="whitespace-pre-wrap">{renderFieldValue(moduleData[6].module_data.disciplinas_melhor_desempenho)}</p>
                      </div>
                      <div>
                        <strong>Desenvolvimento registrado:</strong>
                        <p className="whitespace-pre-wrap">{moduleData[6].module_data.desenvolvimento_registrado}</p>
                      </div>
                      <div><strong>Escola dispunha de TA:</strong> {moduleData[6].module_data.escola_dispunha_ta}</div>
                      {moduleData[6].module_data.escola_dispunha_ta === 'Sim' && (
                        <div><strong>Quais TA:</strong> {renderFieldValue(moduleData[6].module_data.quais_ta)}</div>
                      )}
                      <div>
                        <strong>Recursos de acessibilidade:</strong>
                        <p className="whitespace-pre-wrap">{renderFieldValue(moduleData[6].module_data.recursos_acessibilidade)}</p>
                      </div>
                      <div><strong>Mesmas atividades:</strong> {moduleData[6].module_data.mesmas_atividades}</div>
                      <div>
                        <strong>Forma de comunicação:</strong>
                        <p className="whitespace-pre-wrap">{moduleData[6].module_data.forma_comunicacao}</p>
                      </div>
                      <div><strong>Avaliações adaptadas:</strong> {moduleData[6].module_data.avaliacoes_adaptadas}</div>
                      {moduleData[6].module_data.avaliacoes_adaptadas === 'Sim' && (
                        <div><strong>Como:</strong> {moduleData[6].module_data.como_adaptadas}</div>
                      )}
                      <div>
                        <strong>Envolvimento da família:</strong>
                        <p className="whitespace-pre-wrap">{moduleData[6].module_data.envolvimento_familia}</p>
                      </div>
                    </div>
                  ) : (
                    <p className="text-muted-foreground">Módulo não preenchido</p>
                  )}
                </ConsolidatedSection>

                {/* Assinaturas */}
                {paee.modules?.[0]?.module_data?.assinaturas && (
                  <SignatureSection signatures={paee.modules[0].module_data.assinaturas} />
                )}

                {/* Comentários */}
                {paee_id && <CommentsSection type="paee" id={paee_id} />}
              </div>
            </div>
          </TabsContent>

          {/* Aba PEIs */}
          <TabsContent value="peis">
            <div className="space-y-6">
              {peis && peis.length > 0 ? (
                peis.map((pei) => (
                  <Card key={pei.id}>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                          <BookOpen className="h-5 w-5" />
                          {pei.course?.name || 'Curso não especificado'}
                        </CardTitle>
                        <Badge variant={getStatusVariant(pei.status)}>
                          {pei.status}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div>
                          <strong>Coordenador:</strong> {pei.coordinator?.name || 'Não atribuído'}
                        </div>
                        <div>
                          <strong>Ano Letivo:</strong> {pei.school_year} - {pei.school_semester}
                        </div>
                        {pei.turno && (
                          <div>
                            <strong>Turno:</strong> {pei.turno}
                          </div>
                        )}
                        <div className="flex gap-2 pt-2">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => navigate(`/pei-consolidated/${pei.id}`)}
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            Ver PEI Consolidado
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => navigate(`/pei-modules/${pei.id}`)}
                          >
                            <Pencil className="h-4 w-4 mr-2" />
                            Editar Módulos
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <Card>
                  <CardContent className="p-8 text-center">
                    <p className="text-muted-foreground">Nenhum PEI encontrado para este PAEE</p>
                  </CardContent>
                </Card>
              )}

              {/* Comentários */}
              {paee_id && <CommentsSection type="paee" id={paee_id} />}
            </div>
          </TabsContent>

          {/* Aba PEAs */}
          <TabsContent value="peas">
            <div className="space-y-6">
              {allPEAs && allPEAs.length > 0 ? (
                [...allPEAs]
                  .sort((a, b) => {
                    const nameA = a.pei_discipline?.discipline?.name || '';
                    const nameB = b.pei_discipline?.discipline?.name || '';
                    return nameA.localeCompare(nameB);
                  })
                  .map((pea) => (
                  <Card key={pea.id}>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                          <FileText className="h-5 w-5" />
                          {pea.pei_discipline?.discipline?.name || 'Disciplina não especificada'}
                        </CardTitle>
                        <Badge variant={getStatusVariant(pea.status)}>
                          {pea.status}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div>
                          <strong>Professor:</strong> {pea.teacher?.name || 'Não atribuído'}
                        </div>
                        <div>
                          <strong>Curso:</strong> {pea.pei_discipline?.pei?.course?.name || 'N/A'}
                        </div>
                        <div className="flex gap-2 pt-2">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => navigate(`/pea-consolidated/${pea.id}`)}
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            Ver PEA Consolidado
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => navigate(`/pea-modules/${pea.id}`)}
                          >
                            <Pencil className="h-4 w-4 mr-2" />
                            Editar
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <Card>
                  <CardContent className="p-8 text-center">
                    <p className="text-muted-foreground">Nenhum PEA encontrado para este PAEE</p>
                  </CardContent>
                </Card>
              )}

              {/* Comentários */}
              {paee_id && <CommentsSection type="paee" id={paee_id} />}
            </div>
          </TabsContent>

          {/* Aba RAIs */}
          <TabsContent value="rais">
            <div className="space-y-6">
              {allRAIs && allRAIs.length > 0 ? (
                [...allRAIs]
                  .sort((a, b) => {
                    const nameA = a.pea?.pei_discipline?.discipline?.name || '';
                    const nameB = b.pea?.pei_discipline?.discipline?.name || '';
                    return nameA.localeCompare(nameB);
                  })
                  .map((rai) => {
                    const raiModule = raiModulesData?.[rai.id];
                    
                    return (
                      <Card key={rai.id}>
                        <CardHeader>
                          <div className="flex items-center justify-between">
                            <CardTitle className="flex items-center gap-2">
                              <ClipboardList className="h-5 w-5" />
                              {rai.pea?.pei_discipline?.discipline?.name || 'Disciplina não especificada'}
                            </CardTitle>
                            <Badge variant={getStatusVariant(rai.status)}>
                              {rai.status}
                            </Badge>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-4">
                            <div>
                              <strong>Professor:</strong> {rai.pea?.teacher?.name || 'Não atribuído'}
                            </div>
                            <div>
                              <strong>Curso:</strong> {rai.pea?.pei_discipline?.pei?.course?.name || 'N/A'}
                            </div>
                            
                            {raiModule && (
                              <div className="border-t pt-4 mt-4 space-y-4">
                                <h4 className="font-semibold">Dados do Relatório</h4>
                                
                                {/* Níveis de Satisfação */}
                                <div className="space-y-2">
                                  <h5 className="font-medium text-sm text-muted-foreground">Níveis de Satisfação</h5>
                                  <div className="grid gap-2">
                                    {raiModule.satisfacao_objetivos && (
                                      <div><strong>Alcance dos Objetivos:</strong> {getLevelLabel(raiModule.satisfacao_objetivos)}</div>
                                    )}
                                    {raiModule.satisfacao_metodologia && (
                                      <div><strong>Adequação da Metodologia:</strong> {getLevelLabel(raiModule.satisfacao_metodologia)}</div>
                                    )}
                                    {raiModule.satisfacao_recursos && (
                                      <div><strong>Adequação dos Recursos:</strong> {getLevelLabel(raiModule.satisfacao_recursos)}</div>
                                    )}
                                  </div>
                                </div>
                                
                                {/* Relatos */}
                                {raiModule.relato_avancos && (
                                  <div>
                                    <strong>Avanços na Aprendizagem:</strong>
                                    <p className="whitespace-pre-wrap text-sm mt-1 bg-muted p-3 rounded">{raiModule.relato_avancos}</p>
                                  </div>
                                )}
                                
                                {raiModule.relato_dificuldades && (
                                  <div>
                                    <strong>Dificuldades Encontradas:</strong>
                                    <p className="whitespace-pre-wrap text-sm mt-1 bg-muted p-3 rounded">{raiModule.relato_dificuldades}</p>
                                  </div>
                                )}
                                
                                {/* Habilidades Observadas */}
                                <div className="space-y-2">
                                  <h5 className="font-medium text-sm text-muted-foreground">Habilidades Observadas</h5>
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                                    {raiModule.habilidade_atencao && (
                                      <div><strong>Atenção/Concentração:</strong> {getLevelLabel(raiModule.habilidade_atencao)}</div>
                                    )}
                                    {raiModule.habilidade_criatividade && (
                                      <div><strong>Criatividade:</strong> {getLevelLabel(raiModule.habilidade_criatividade)}</div>
                                    )}
                                    {raiModule.habilidade_organizacao && (
                                      <div><strong>Organização:</strong> {getLevelLabel(raiModule.habilidade_organizacao)}</div>
                                    )}
                                    {raiModule.habilidade_autonomia && (
                                      <div><strong>Autonomia:</strong> {getLevelLabel(raiModule.habilidade_autonomia)}</div>
                                    )}
                                    {raiModule.habilidade_proatividade && (
                                      <div><strong>Proatividade:</strong> {getLevelLabel(raiModule.habilidade_proatividade)}</div>
                                    )}
                                    {raiModule.habilidade_frustracao && (
                                      <div><strong>Tolerância à Frustração:</strong> {getLevelLabel(raiModule.habilidade_frustracao)}</div>
                                    )}
                                    {raiModule.habilidade_empatia && (
                                      <div><strong>Empatia:</strong> {getLevelLabel(raiModule.habilidade_empatia)}</div>
                                    )}
                                    {raiModule.habilidade_autoestima && (
                                      <div><strong>Autoestima:</strong> {getLevelLabel(raiModule.habilidade_autoestima)}</div>
                                    )}
                                    {raiModule.habilidade_etica && (
                                      <div><strong>Ética:</strong> {getLevelLabel(raiModule.habilidade_etica)}</div>
                                    )}
                                  </div>
                                </div>
                                
                                {/* Considerações Finais */}
                                {raiModule.consideracoes_finais && (
                                  <div>
                                    <strong>Considerações Finais:</strong>
                                    <p className="whitespace-pre-wrap text-sm mt-1 bg-muted p-3 rounded">{raiModule.consideracoes_finais}</p>
                                  </div>
                                )}
                              </div>
                            )}
                            
                            <div className="flex gap-2 pt-4">
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => navigate(`/rai-consolidated/${rai.id}`)}
                              >
                                <Eye className="h-4 w-4 mr-2" />
                                Ver RAI Consolidado
                              </Button>
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => navigate(`/rai-modules/${rai.id}`)}
                              >
                                <Pencil className="h-4 w-4 mr-2" />
                                Editar
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })
              ) : (
                <Card>
                  <CardContent className="p-8 text-center">
                    <p className="text-muted-foreground">Nenhum RAI encontrado para este PAEE</p>
                  </CardContent>
                </Card>
              )}

              {/* Comentários */}
              {paee_id && <CommentsSection type="paee" id={paee_id} />}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  );
}
