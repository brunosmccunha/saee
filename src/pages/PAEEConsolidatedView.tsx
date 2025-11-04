import { useParams, useNavigate } from 'react-router-dom';
import { usePAEECompleteData } from '@/hooks/usePAEECompleteData';
import { usePAEEModules } from '@/hooks/usePAEEModules';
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

  if (loading) {
    return (
      <div className="container mx-auto py-8 space-y-4">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-96 w-full" />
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

  const moduleData = modules?.modules || {};

  // Seções para o sumário da aba PAEE
  const paeeSections = [
    { id: 'modulo-1', title: 'Módulo 1 - Identificação', hasContent: !!moduleData[1]?.data },
    { id: 'modulo-2', title: 'Módulo 2 - Saúde', hasContent: !!moduleData[2]?.data },
    { id: 'modulo-3', title: 'Módulo 3 - Histórico Escolar', hasContent: !!moduleData[3]?.data },
    { id: 'modulo-4', title: 'Módulo 4 - Funcionalidade', hasContent: !!moduleData[4]?.data },
    { id: 'modulo-5', title: 'Módulo 5 - Desenvolvimento', hasContent: !!moduleData[5]?.data },
    { id: 'modulo-6', title: 'Módulo 6 - Plano de Atendimento', hasContent: !!moduleData[6]?.data }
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

  return (
    <div className="min-h-screen bg-background">
      <ConsolidatedHeader
        title="Dados Consolidados - PAEE"
        studentName={paee.student?.name}
        studentIdentifier={paee.student?.identifier}
        status={paee.status}
        onBack={() => navigate(`/paee-view/${paee_id}`)}
      />

      <div className="container mx-auto py-8">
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
                    
                    {moduleData[1]?.data && (
                      <>
                        <div><strong>Ano de Ingresso:</strong> {renderFieldValue(moduleData[1].data.ano_ingresso)}</div>
                        <div><strong>Escolaridade Atual:</strong> {renderFieldValue(moduleData[1].data.escolaridade_atual)}</div>
                        <div><strong>Situação Acadêmica:</strong> {renderFieldValue(moduleData[1].data.situacao_academica)}</div>
                        <div><strong>Motivo do Encaminhamento:</strong> {renderFieldValue(moduleData[1].data.motivo_encaminhamento)}</div>
                        {moduleData[1].data.motivo_outro && (
                          <div><strong>Outro Motivo:</strong> {moduleData[1].data.motivo_outro}</div>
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
                  {moduleData[2]?.data ? (
                    <div className="grid gap-4">
                      <div>
                        <strong>Autoriza Avaliação:</strong> {moduleData[2].data.autoriza_avaliacao === 'sim' ? 'Sim' : 'Não'}
                      </div>
                      <div>
                        <strong>Nome do Autorizador:</strong> {renderFieldValue(moduleData[2].data.nome_autorizador)}
                      </div>
                      <div>
                        <strong>CPF do Autorizador:</strong> {renderFieldValue(moduleData[2].data.cpf_autorizador)}
                      </div>
                      <div>
                        <strong>Grau de Parentesco:</strong> {renderFieldValue(moduleData[2].data.grau_parentesco)}
                      </div>
                      <div>
                        <strong>Data de Autorização:</strong> {renderFieldValue(moduleData[2].data.data_autorizacao)}
                      </div>
                      {moduleData[2].data.notes && (
                        <div>
                          <strong>Observações:</strong> {moduleData[2].data.notes}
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
                  {moduleData[3]?.data ? (
                    <div className="grid gap-4">
                      <div><strong>Nome Completo:</strong> {renderFieldValue(moduleData[3].data.nome_completo)}</div>
                      <div><strong>Data de Nascimento:</strong> {renderFieldValue(moduleData[3].data.data_nascimento)}</div>
                      <div><strong>Gênero:</strong> {renderFieldValue(moduleData[3].data.genero)}</div>
                      <div><strong>Telefone:</strong> {renderFieldValue(moduleData[3].data.telefone_contato)}</div>
                      <div><strong>Possui Filhos:</strong> {moduleData[3].data.possui_filhos === 'sim' ? 'Sim' : 'Não'}</div>
                      {moduleData[3].data.trabalha === 'sim' && (
                        <>
                          <div><strong>Horário de Trabalho:</strong> {renderFieldValue(moduleData[3].data.horario_trabalho)}</div>
                          <div><strong>Jornada:</strong> {renderFieldValue(moduleData[3].data.jornada_trabalho)}</div>
                        </>
                      )}
                      {moduleData[3].data.gostaria_aprender && (
                        <div><strong>Gostaria de Aprender:</strong> {moduleData[3].data.gostaria_aprender}</div>
                      )}
                    </div>
                  ) : (
                    <p className="text-muted-foreground">Módulo não preenchido</p>
                  )}
                </ConsolidatedSection>

                {/* Módulo 4 - Funcionalidade */}
                <ConsolidatedSection 
                  id="modulo-4" 
                  title="Módulo 4 - Funcionalidade e Recursos" 
                  icon={Accessibility}
                  hideIfEmpty={false}
                >
                  {moduleData[4]?.data ? (
                    <div className="grid gap-4">
                      <div>
                        <strong>Recursos de acessibilidade:</strong> {renderFieldValue(moduleData[4].data.recursos_acessibilidade)}
                      </div>
                      <div>
                        <strong>Tecnologias assistivas:</strong> {renderFieldValue(moduleData[4].data.tecnologias_assistivas)}
                      </div>
                      <div>
                        <strong>Necessidades específicas:</strong> {renderFieldValue(moduleData[4].data.necessidades_especificas)}
                      </div>
                    </div>
                  ) : (
                    <p className="text-muted-foreground">Módulo não preenchido</p>
                  )}
                </ConsolidatedSection>

                {/* Módulo 5 - Desenvolvimento */}
                <ConsolidatedSection 
                  id="modulo-5" 
                  title="Módulo 5 - Desenvolvimento do Estudante" 
                  icon={TrendingUp}
                  hideIfEmpty={false}
                >
                  {moduleData[5]?.data ? (
                    <div className="grid gap-4">
                      <div>
                        <strong>Habilidades cognitivas:</strong> {renderFieldValue(moduleData[5].data.habilidades_cognitivas)}
                      </div>
                      <div>
                        <strong>Habilidades socioemocionais:</strong> {renderFieldValue(moduleData[5].data.habilidades_socioemocionais)}
                      </div>
                      <div>
                        <strong>Pontos fortes:</strong> {renderFieldValue(moduleData[5].data.pontos_fortes)}
                      </div>
                      <div>
                        <strong>Áreas de desenvolvimento:</strong> {renderFieldValue(moduleData[5].data.areas_desenvolvimento)}
                      </div>
                    </div>
                  ) : (
                    <p className="text-muted-foreground">Módulo não preenchido</p>
                  )}
                </ConsolidatedSection>

                {/* Módulo 6 - Plano de Atendimento */}
                <ConsolidatedSection 
                  id="modulo-6" 
                  title="Módulo 6 - Plano de Atendimento Educacional" 
                  icon={Target}
                  hideIfEmpty={false}
                >
                  {moduleData[6]?.data ? (
                    <div className="grid gap-4">
                      <div>
                        <strong>Objetivos:</strong> {renderFieldValue(moduleData[6].data.objetivos)}
                      </div>
                      <div>
                        <strong>Estratégias:</strong> {renderFieldValue(moduleData[6].data.estrategias)}
                      </div>
                      <div>
                        <strong>Recursos necessários:</strong> {renderFieldValue(moduleData[6].data.recursos_necessarios)}
                      </div>
                      <div>
                        <strong>Periodicidade de avaliação:</strong> {renderFieldValue(moduleData[6].data.periodicidade_avaliacao)}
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
                  .map((rai) => (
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
                      <div className="space-y-3">
                        <div>
                          <strong>Professor:</strong> {rai.pea?.teacher?.name || 'Não atribuído'}
                        </div>
                        <div>
                          <strong>Curso:</strong> {rai.pea?.pei_discipline?.pei?.course?.name || 'N/A'}
                        </div>
                        <div className="flex gap-2 pt-2">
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
                ))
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
    </div>
  );
}
