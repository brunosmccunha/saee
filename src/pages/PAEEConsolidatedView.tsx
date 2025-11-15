import { useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useLazyPAEEData } from '@/hooks/useLazyPAEEData';
import { useLazyModuleData } from '@/hooks/useLazyModuleData';
import { useLazyTabData } from '@/hooks/useLazyTabData';
import MainLayout from '@/components/layout/MainLayout';
import { ConsolidatedHeader } from '@/components/consolidated/ConsolidatedHeader';
import { ConsolidatedSection } from '@/components/consolidated/ConsolidatedSection';
import { TableOfContents } from '@/components/consolidated/TableOfContents';
import { SignatureSection } from '@/components/consolidated/SignatureSection';
import { CommentsSection } from '@/components/peis/modules/CommentsSection';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useIsMobile } from '@/hooks/use-mobile';
import { Loader2 } from 'lucide-react';
import { 
  User, Heart, GraduationCap, Accessibility, 
  TrendingUp, Target, FileText, Eye, Pencil,
  BookOpen, ClipboardList, InfoIcon
} from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { getStatusLabel, getStatusVariant } from '@/lib/statusUtils';

export default function PAEEConsolidatedView() {
  const { paee_id } = useParams();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [activeTab, setActiveTab] = useState('paee');
  const [expandedModules, setExpandedModules] = useState<Record<number, any>>({});
  const [paeeModulesLoading, setPaeeModulesLoading] = useState(false);
  
  // Novos hooks lazy
  const { paee, loading, counts } = useLazyPAEEData(paee_id);
  const { loadModule, moduleCache, loadingModules } = useLazyModuleData();
  const { peis, peas, rais, raiModules, loadingTab, loadPEIs, loadPEAs, loadRAIs } = useLazyTabData();
  
  // Handler para expansão de módulos - DEFINIR ANTES DO useEffect
  const handleModuleExpand = async (moduleNumber: number) => {
    // ✅ CORREÇÃO 1: Não retornar early se já está expandido E não tem dados
    const existingData = expandedModules[moduleNumber] || moduleCache[`${paee_id}-${moduleNumber}`];
    if (!paee_id || (existingData && existingData !== null)) return;
    
    console.log(`🔄 [handleModuleExpand] Carregando módulo ${moduleNumber}...`);
    const data = await loadModule(paee_id, moduleNumber);
    
    // ✅ CORREÇÃO 2: Apenas salvar se data não for null
    if (data) {
      console.log(`✅ [handleModuleExpand] Módulo ${moduleNumber} carregado com sucesso:`, data);
      setExpandedModules(prev => ({ ...prev, [moduleNumber]: data }));
    } else {
      console.warn(`⚠️ [handleModuleExpand] Módulo ${moduleNumber} não encontrado no banco`);
    }
  };
  
  // Carregar dados quando trocar de aba
  useEffect(() => {
    if (!paee_id) {
      console.log('⚠️ [PAEEConsolidatedView] paee_id não encontrado');
      return;
    }
    
    console.log('📍 [PAEEConsolidatedView] Mudança de aba detectada:', {
      activeTab,
      paee_id,
      estadoDados: { 
        peis: peis ? `${peis.length} itens` : 'não carregado', 
        peas: peas ? `${peas.length} itens` : 'não carregado', 
        rais: rais ? `${rais.length} itens` : 'não carregado',
        counts 
      }
    });
    
    if (activeTab === 'paee') {
      // ✅ Pré-carregar todos os 6 módulos PAEE automaticamente E aguardar
      console.log('🔄 [PAEEConsolidatedView] Pré-carregando módulos PAEE...');
      
      // ✅ AGUARDAR todos os módulos carregarem
      Promise.all(
        [1, 2, 3, 4, 5, 6].map(async (moduleNumber) => {
          const existingData = expandedModules[moduleNumber] || moduleCache[`${paee_id}-${moduleNumber}`];
          if (!existingData || existingData === null) {
            await handleModuleExpand(moduleNumber);
          }
        })
      ).then(() => {
        console.log('✅ [PAEEConsolidatedView] Todos os módulos PAEE carregados');
      });
    } else if (activeTab === 'peis' && !peis) {
      console.log('🔄 [PAEEConsolidatedView] Iniciando carregamento de PEIs...');
      loadPEIs(paee_id);
    } else if (activeTab === 'peas' && !peas) {
      console.log('🔄 [PAEEConsolidatedView] Iniciando carregamento de PEAs...');
      loadPEAs(paee_id);
    } else if (activeTab === 'rais' && !rais) {
      console.log('🔄 [PAEEConsolidatedView] Iniciando carregamento de RAIs...');
      loadRAIs(paee_id);
    } else {
      console.log('ℹ️ [PAEEConsolidatedView] Dados já carregados para esta aba');
    }
  }, [activeTab, paee_id]); // ✅ REMOVIDO handleModuleExpand para evitar loop infinito

  if (loading) {
    console.log('⏳ [PAEEConsolidatedView] Aguardando carregamento inicial...');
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
    console.error('❌ [PAEEConsolidatedView] PAEE não encontrado após carregamento');
    return (
      <div className="container mx-auto py-8">
        <Card>
          <CardContent className="p-8 text-center">
            <p className="text-muted-foreground">PAEE não encontrado ou você não tem permissão para visualizá-lo</p>
            <p className="text-sm text-muted-foreground mt-2">
              Verifique se você tem acesso a este documento ou se o ID está correto.
            </p>
            <Button onClick={() => navigate('/dashboard')} className="mt-4">
              Voltar ao Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }
  
  console.log('✅ [PAEEConsolidatedView] Renderizando página com dados:', {
    paee: paee.id,
    student: paee.student?.name,
    counts
  });

  // Usar cache ou módulos expandidos
  const getModuleData = (moduleNumber: number) => {
    const fromExpanded = expandedModules[moduleNumber];
    const fromCache = moduleCache[`${paee_id}-${moduleNumber}`];
    
    console.log(`📊 [getModuleData] Módulo ${moduleNumber}:`, {
      hasExpanded: !!fromExpanded,
      hasCache: !!fromCache,
      expandedKeys: fromExpanded ? Object.keys(fromExpanded) : [],
      cacheKeys: fromCache ? Object.keys(fromCache) : []
    });
    
    return fromCache || fromExpanded;
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'Autorizado': return 'default';
      case 'Não autorizado': return 'destructive';
      case 'Em análise': return 'secondary';
      default: return 'outline';
    }
  };

  const renderFieldValue = (value: any): React.ReactNode => {
    if (value === null || value === undefined || value === '') return <span className="text-muted-foreground">Não informado</span>;
    if (typeof value === 'boolean') return value ? 'Sim' : 'Não';
    if (Array.isArray(value)) {
      if (value.length === 0) return <span className="text-muted-foreground">Não informado</span>;
      return (
        <div className="flex flex-wrap gap-1">
          {value.map((item, idx) => (
            <Badge key={idx} variant="outline">{typeof item === 'object' ? JSON.stringify(item) : item}</Badge>
          ))}
        </div>
      );
    }
    if (typeof value === 'object') return JSON.stringify(value);
    return String(value);
  };

  const formatDate = (dateString: string | null | undefined): string => {
    if (!dateString) return 'Não informado';
    try {
      return format(new Date(dateString), "dd 'de' MMMM 'de' yyyy", { locale: ptBR });
    } catch {
      return dateString;
    }
  };

  const renderBooleanBadge = (value: any): React.ReactNode => {
    if (value === null || value === undefined || value === '') return <Badge variant="secondary">Não informado</Badge>;
    const isYes = value === 'sim' || value === true;
    return <Badge variant={isYes ? 'default' : 'secondary'}>{isYes ? 'Sim' : 'Não'}</Badge>;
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
          onBack={() => navigate('/peis')}
        />
        
        <Alert className="mb-4">
          <InfoIcon className="h-4 w-4" />
          <AlertTitle>Visualização Consolidada</AlertTitle>
          <AlertDescription>
            Esta página reúne todos os dados do PAEE em um formato otimizado para impressão e exportação em PDF. 
            Navegue pelas abas para visualizar módulos PAEE, PEIs, PEAs e RAIs de forma organizada.
          </AlertDescription>
        </Alert>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-6">
            <TabsTrigger value="paee">PAEE</TabsTrigger>
            <TabsTrigger value="peis">
              PEIs ({peis?.length ?? counts.peis})
              {loadingTab === 'peis' && <Loader2 className="h-3 w-3 animate-spin ml-2" />}
            </TabsTrigger>
            <TabsTrigger value="peas">
              PEAs ({peas?.length ?? counts.peas})
              {loadingTab === 'peas' && <Loader2 className="h-3 w-3 animate-spin ml-2" />}
            </TabsTrigger>
            <TabsTrigger value="rais">
              RAIs ({rais?.length ?? counts.rais})
              {loadingTab === 'rais' && <Loader2 className="h-3 w-3 animate-spin ml-2" />}
            </TabsTrigger>
          </TabsList>

          {/* Aba PAEE com Accordion */}
          <TabsContent value="paee">
            {paeeModulesLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-96 w-full" />
                <Skeleton className="h-96 w-full" />
              </div>
            ) : (
              <div className="space-y-6">
                <Accordion type="single" collapsible className="w-full">
                {/* Módulo 1 - Identificação */}
                <AccordionItem value="module-1">
                  <AccordionTrigger onClick={() => handleModuleExpand(1)} className="hover:no-underline">
                    <div className="flex items-center gap-2">
                      <User className="h-5 w-5" />
                      <span>Módulo 1 - Identificação do Estudante</span>
                      {loadingModules.has(1) && <Loader2 className="h-4 w-4 animate-spin ml-2" />}
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    {loadingModules.has(1) ? (
                      <Skeleton className="h-40" />
                    ) : (
                      <div className="grid gap-4 p-4">
                        <div><strong>Instituição:</strong> Instituto Federal da Paraíba - IFPB</div>
                        <div><strong>Nome:</strong> {paee.student?.name}</div>
                        <div><strong>Matrícula:</strong> {paee.student?.identifier}</div>
                        <div><strong>E-mail:</strong> {paee.student?.email}</div>
                        <div><strong>Data de Nascimento:</strong> {paee.student?.birth_date}</div>
                        
                        {getModuleData(1)?.module_data ? (
                          <>
                            <div><strong>Ano de Ingresso:</strong> {renderFieldValue(getModuleData(1).module_data.ano_ingresso)}</div>
                            <div><strong>Escolaridade Atual:</strong> {renderFieldValue(getModuleData(1).module_data.escolaridade_atual)}</div>
                            <div><strong>Situação Acadêmica:</strong> {renderFieldValue(getModuleData(1).module_data.situacao_academica)}</div>
                            <div><strong>Motivo do Encaminhamento:</strong> {renderFieldValue(getModuleData(1).module_data.motivo_encaminhamento)}</div>
                            {getModuleData(1).module_data.motivo_outro && (
                              <div><strong>Outro Motivo:</strong> {getModuleData(1).module_data.motivo_outro}</div>
                            )}
                          </>
                        ) : (
                          <div className="text-muted-foreground p-4">Nenhum dado adicional registrado para este módulo.</div>
                        )}
                      </div>
                    )}
                  </AccordionContent>
                </AccordionItem>

                {/* Módulo 2 - Autorização */}
                <AccordionItem value="module-2">
                  <AccordionTrigger onClick={() => handleModuleExpand(2)} className="hover:no-underline">
                    <div className="flex items-center gap-2">
                      <Heart className="h-5 w-5" />
                      <span>Módulo 2 - Autorização</span>
                      {loadingModules.has(2) && <Loader2 className="h-4 w-4 animate-spin ml-2" />}
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    {loadingModules.has(2) ? (
                      <Skeleton className="h-40" />
                    ) : getModuleData(2)?.module_data ? (
                      <div className="space-y-4 pt-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-medium text-muted-foreground">Autoriza Avaliação:</p>
                            {renderBooleanBadge(getModuleData(2).module_data.autoriza_avaliacao)}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-muted-foreground mb-1">Data de Autorização</p>
                            <p className="text-base">{formatDate(getModuleData(2).module_data.data_autorizacao)}</p>
                          </div>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-muted-foreground mb-1">Nome do Autorizador</p>
                          <p className="text-base">{renderFieldValue(getModuleData(2).module_data.nome_autorizador)}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-muted-foreground mb-1">CPF do Autorizador</p>
                          <p className="text-base">{renderFieldValue(getModuleData(2).module_data.cpf_autorizador)}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-muted-foreground mb-1">Grau de Parentesco</p>
                          <p className="text-base">{renderFieldValue(getModuleData(2).module_data.grau_parentesco)}</p>
                        </div>
                        {getModuleData(2).module_data.notes && (
                          <div>
                            <p className="text-sm font-medium text-muted-foreground mb-2">Observações</p>
                            <div className="prose prose-sm max-w-none p-3 bg-muted/50 rounded-lg">
                              <p className="whitespace-pre-wrap">{getModuleData(2).module_data.notes}</p>
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <p className="text-muted-foreground p-4">Módulo não preenchido</p>
                    )}
                  </AccordionContent>
                </AccordionItem>

                {/* Módulo 3 - Dados Pessoais e Sociais */}
                <AccordionItem value="module-3">
                  <AccordionTrigger onClick={() => handleModuleExpand(3)} className="hover:no-underline">
                    <div className="flex items-center gap-2">
                      <GraduationCap className="h-5 w-5" />
                      <span>Módulo 3 - Dados Pessoais e Sociais</span>
                      {loadingModules.has(3) && <Loader2 className="h-4 w-4 animate-spin ml-2" />}
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    {loadingModules.has(3) ? (
                      <Skeleton className="h-40" />
                    ) : getModuleData(3)?.module_data ? (
                      <div className="space-y-4 pt-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm font-medium text-muted-foreground mb-1">Nome Completo</p>
                            <p className="text-base">{renderFieldValue(getModuleData(3).module_data.nome_completo)}</p>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-muted-foreground mb-1">Data de Nascimento</p>
                            <p className="text-base">{formatDate(getModuleData(3).module_data.data_nascimento)}</p>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-muted-foreground mb-1">Gênero</p>
                            <p className="text-base">{renderFieldValue(getModuleData(3).module_data.genero)}</p>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-muted-foreground mb-1">Telefone</p>
                            <p className="text-base">{renderFieldValue(getModuleData(3).module_data.telefone_contato)}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-medium text-muted-foreground">Possui Filhos:</p>
                            {renderBooleanBadge(getModuleData(3).module_data.possui_filhos)}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <p className="text-muted-foreground p-4">Módulo não preenchido</p>
                    )}
                  </AccordionContent>
                </AccordionItem>

                {/* Módulo 4 - Perfil Sociocultural da Família */}
                <AccordionItem value="module-4">
                  <AccordionTrigger onClick={() => handleModuleExpand(4)} className="hover:no-underline">
                    <div className="flex items-center gap-2">
                      <Accessibility className="h-5 w-5" />
                      <span>Módulo 4 - Perfil Sociocultural da Família</span>
                      {loadingModules.has(4) && <Loader2 className="h-4 w-4 animate-spin ml-2" />}
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    {loadingModules.has(4) ? (
                      <Skeleton className="h-40" />
                    ) : getModuleData(4)?.module_data ? (
                      <div className="space-y-4 pt-4">
                        {getModuleData(4).module_data.responsaveis?.length > 0 && (
                          <div>
                            <p className="text-sm font-medium text-muted-foreground mb-3">Responsáveis</p>
                            <div className="space-y-3">
                              {getModuleData(4).module_data.responsaveis.map((resp: any, idx: number) => (
                                <Card key={idx} className="bg-muted/30">
                                  <CardContent className="pt-4 space-y-2">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                                      <p><strong>Nome:</strong> {resp.nome || 'Não informado'}</p>
                                      <p><strong>CPF:</strong> {resp.cpf || 'Não informado'}</p>
                                      <p><strong>Telefone:</strong> {resp.telefone || 'Não informado'}</p>
                                      <p><strong>Profissão:</strong> {resp.profissao || 'Não informado'}</p>
                                      <p><strong>Escolaridade:</strong> {resp.escolaridade || 'Não informado'}</p>
                                    </div>
                                  </CardContent>
                                </Card>
                              ))}
                            </div>
                          </div>
                        )}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm font-medium text-muted-foreground mb-1">Com quem convive</p>
                            <p className="text-base">{renderFieldValue(getModuleData(4).module_data.membros_convivem)}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-medium text-muted-foreground">Possui irmãos:</p>
                            {renderBooleanBadge(getModuleData(4).module_data.possui_irmaos)}
                          </div>
                          {getModuleData(4).module_data.possui_irmaos === 'Sim' && (
                            <>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Quantidade de irmãos</p>
                                <p className="text-base">{renderFieldValue(getModuleData(4).module_data.quantidade_irmaos)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Afinidade com irmãos</p>
                                <p className="text-base">{renderFieldValue(getModuleData(4).module_data.afinidade_irmaos)}</p>
                              </div>
                            </>
                          )}
                          <div>
                            <p className="text-sm font-medium text-muted-foreground mb-1">Renda familiar</p>
                            <p className="text-base">{renderFieldValue(getModuleData(4).module_data.renda_familiar)}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-medium text-muted-foreground">Usa medicamento:</p>
                            {renderBooleanBadge(getModuleData(4).module_data.usa_medicamento)}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <p className="text-muted-foreground p-4">Módulo não preenchido</p>
                    )}
                  </AccordionContent>
                </AccordionItem>

                {/* Módulo 5 - Trajetória Escolar Anterior */}
                <AccordionItem value="module-5">
                  <AccordionTrigger onClick={() => handleModuleExpand(5)} className="hover:no-underline">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="h-5 w-5" />
                      <span>Módulo 5 - Trajetória Escolar Anterior</span>
                      {loadingModules.has(5) && <Loader2 className="h-4 w-4 animate-spin ml-2" />}
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    {loadingModules.has(5) ? (
                      <Skeleton className="h-40" />
                    ) : getModuleData(5)?.module_data ? (
                      <div className="grid gap-4 p-4">
                        <div><strong>Frequentou creche:</strong> {renderFieldValue(getModuleData(5).module_data.frequentou_creche)}</div>
                        <div><strong>Frequentou pré-escola:</strong> {renderFieldValue(getModuleData(5).module_data.frequentou_preescola)}</div>
                        <div><strong>Onde foi alfabetizado:</strong> {renderFieldValue(getModuleData(5).module_data.alfabetizado_onde)}</div>
                        <div><strong>Por quantas escolas passou:</strong> {renderFieldValue(getModuleData(5).module_data.quantas_escolas)}</div>
                        <div><strong>Última escola - Nome:</strong> {renderFieldValue(getModuleData(5).module_data.ultima_escola_nome)}</div>
                        <div><strong>Última escola - Endereço:</strong> {renderFieldValue(getModuleData(5).module_data.ultima_escola_endereco)}</div>
                        <div><strong>Usava SRM:</strong> {renderFieldValue(getModuleData(5).module_data.usava_srm)}</div>
                        <div><strong>Frequência SRM:</strong> {renderFieldValue(getModuleData(5).module_data.srm_frequencia)}</div>
                        <div><strong>Recebeu AEE:</strong> {renderFieldValue(getModuleData(5).module_data.recebeu_aee)}</div>
                        <div><strong>Acompanhamento escolar:</strong> {renderFieldValue(getModuleData(5).module_data.acompanhamento_escolar)}</div>
                        <div><strong>Professor em sala:</strong> {renderFieldValue(getModuleData(5).module_data.professor_em_sala)}</div>
                        <div><strong>Observações da família:</strong> {renderFieldValue(getModuleData(5).module_data.observacoes_familia)}</div>
                      </div>
                    ) : (
                      <p className="text-muted-foreground p-4">Módulo não preenchido</p>
                    )}
                  </AccordionContent>
                </AccordionItem>

                {/* Módulo 6 - Histórico Escolar na Última Instituição */}
                <AccordionItem value="module-6">
                  <AccordionTrigger onClick={() => handleModuleExpand(6)} className="hover:no-underline">
                    <div className="flex items-center gap-2">
                      <Target className="h-5 w-5" />
                      <span>Módulo 6 - Histórico Escolar na Última Instituição</span>
                      {loadingModules.has(6) && <Loader2 className="h-4 w-4 animate-spin ml-2" />}
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    {loadingModules.has(6) ? (
                      <Skeleton className="h-40" />
                    ) : getModuleData(6)?.module_data ? (
                      <div className="grid gap-4 p-4">
                        <div>
                          <strong>Histórico Escolar:</strong>
                          <p className="whitespace-pre-wrap">{getModuleData(6).module_data.historico_escolar}</p>
                        </div>
                        <div>
                          <strong>Disciplinas com dificuldade:</strong>
                          <p className="whitespace-pre-wrap">{renderFieldValue(getModuleData(6).module_data.disciplinas_dificuldade)}</p>
                        </div>
                        <div>
                          <strong>Disciplinas com melhor desempenho:</strong>
                          <p className="whitespace-pre-wrap">{renderFieldValue(getModuleData(6).module_data.disciplinas_melhor_desempenho)}</p>
                        </div>
                        <div>
                          <strong>Desenvolvimento registrado:</strong>
                          <p className="whitespace-pre-wrap">{getModuleData(6).module_data.desenvolvimento_registrado}</p>
                        </div>
                        <div><strong>Escola dispunha de TA:</strong> {getModuleData(6).module_data.escola_dispunha_ta}</div>
                        {getModuleData(6).module_data.escola_dispunha_ta === 'Sim' && (
                          <div><strong>Quais TA:</strong> {renderFieldValue(getModuleData(6).module_data.quais_ta)}</div>
                        )}
                        <div>
                          <strong>Recursos de acessibilidade:</strong>
                          <p className="whitespace-pre-wrap">{renderFieldValue(getModuleData(6).module_data.recursos_acessibilidade)}</p>
                        </div>
                        <div><strong>Mesmas atividades:</strong> {getModuleData(6).module_data.mesmas_atividades}</div>
                        <div>
                          <strong>Forma de comunicação:</strong>
                          <p className="whitespace-pre-wrap">{getModuleData(6).module_data.forma_comunicacao}</p>
                        </div>
                        <div><strong>Avaliações adaptadas:</strong> {getModuleData(6).module_data.avaliacoes_adaptadas}</div>
                        {getModuleData(6).module_data.avaliacoes_adaptadas === 'Sim' && (
                          <div><strong>Como:</strong> {getModuleData(6).module_data.como_adaptadas}</div>
                        )}
                        <div>
                          <strong>Envolvimento da família:</strong>
                          <p className="whitespace-pre-wrap">{getModuleData(6).module_data.envolvimento_familia}</p>
                        </div>
                      </div>
                    ) : (
                      <p className="text-muted-foreground p-4">Módulo não preenchido</p>
                    )}
                  </AccordionContent>
                </AccordionItem>
              </Accordion>

              {/* Comentários */}
              {paee_id && <CommentsSection type="paee" id={paee_id} />}
            </div>
            )}
          </TabsContent>

          {/* Aba PEIs */}
          <TabsContent value="peis">
            {loadingTab === 'peis' ? (
              <div className="space-y-4">
                <Skeleton className="h-[200px]" />
                <Skeleton className="h-[200px]" />
              </div>
            ) : (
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
                          {getStatusLabel(pei.status)}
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
            )}
          </TabsContent>

          {/* Aba PEAs */}
          <TabsContent value="peas">
            {loadingTab === 'peas' ? (
              <div className="space-y-4">
                <Skeleton className="h-[200px]" />
                <Skeleton className="h-[200px]" />
              </div>
            ) : (
              <div className="space-y-6">
                {peas && peas.length > 0 ? (
                  [...peas]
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
                          {getStatusLabel(pea.status)}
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
            )}
          </TabsContent>

          {/* Aba RAIs */}
          <TabsContent value="rais">
            {loadingTab === 'rais' ? (
              <div className="space-y-4">
                <Skeleton className="h-[200px]" />
                <Skeleton className="h-[200px]" />
              </div>
            ) : (
              <div className="space-y-6">
                {rais && rais.length > 0 ? (
                  [...rais]
                  .sort((a, b) => {
                    const nameA = a.pea?.pei_discipline?.discipline?.name || '';
                    const nameB = b.pea?.pei_discipline?.discipline?.name || '';
                    return nameA.localeCompare(nameB);
                  })
                  .map((rai) => {
                    const raiModule = raiModules?.[rai.id];
                    
                    return (
                      <Card key={rai.id}>
                        <CardHeader>
                          <div className="flex items-center justify-between">
                            <CardTitle className="flex items-center gap-2">
                              <ClipboardList className="h-5 w-5" />
                              {rai.pea?.pei_discipline?.discipline?.name || 'Disciplina não especificada'}
                            </CardTitle>
                            <Badge variant={getStatusVariant(rai.status)}>
                              {getStatusLabel(rai.status)}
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
            )}
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  );
}
