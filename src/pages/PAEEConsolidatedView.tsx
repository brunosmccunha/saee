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
  const [paeeModulesLoading, setPaeeModulesLoading] = useState(false);
  const [paeeModulesData, setPaeeModulesData] = useState<Record<number, any>>({});
  
  // Novos hooks lazy
  const { paee, loading, counts } = useLazyPAEEData(paee_id);
  const { loadModule, moduleCache, loadingModules } = useLazyModuleData();
  const { peis, peas, rais, raiModules, loadingTab, loadPEIs, loadPEAs, loadRAIs } = useLazyTabData();
  
  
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
      // ✅ Carregar todos os 6 módulos PAEE e salvar no estado local
      console.log('🔄 [PAEEConsolidatedView] Pré-carregando módulos PAEE...');
      setPaeeModulesLoading(true);
      
      Promise.all(
        [1, 2, 3, 4, 5, 6].map(async (moduleNumber) => {
          const data = await loadModule(paee_id, moduleNumber);
          return { moduleNumber, data };
        })
      ).then((results) => {
        // Criar objeto com os dados de todos os módulos
        const modulesData: Record<number, any> = {};
        results.forEach(({ moduleNumber, data }) => {
          if (data) {
            modulesData[moduleNumber] = data;
          }
        });
        
        console.log('✅ [PAEEConsolidatedView] Módulos PAEE carregados no estado local:', {
          modulosCarregados: Object.keys(modulesData).length,
          modulos: modulesData
        });
        setPaeeModulesData(modulesData);
        setPaeeModulesLoading(false);
      });
    } else {
      // Limpar estado local quando não está na aba PAEE
      setPaeeModulesData({});
    }
    
    if (activeTab === 'peis' && !peis) {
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

  // ✅ SIMPLIFICADO: Usar apenas moduleCache
  const getModuleData = (moduleNumber: number) => {
    // Prioridade 1: Estado local (mais confiável)
    const fromLocal = paeeModulesData[moduleNumber];
    // Prioridade 2: Cache (fallback)
    const fromCache = moduleCache[`${paee_id}-${moduleNumber}`];
    
    const data = fromLocal || fromCache;
    
    console.log(`📊 [getModuleData] Módulo ${moduleNumber}:`, {
      source: fromLocal ? 'estado-local' : (fromCache ? 'cache' : 'nenhum'),
      hasLocal: !!fromLocal,
      hasCache: !!fromCache,
      hasData: !!data,
      dataKeys: data ? Object.keys(data) : [],
      moduleDataKeys: data?.module_data ? Object.keys(data.module_data) : []
    });
    
    return data;
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'Autorizado': return 'default';
      case 'Não autorizado': return 'destructive';
      case 'Em análise': return 'secondary';
      default: return 'outline';
    }
  };

  // Funções de formatação de dados
  const formatArrayField = (arr: any[], defaultText = "Nenhum") => {
    if (!arr || !Array.isArray(arr) || arr.length === 0) return defaultText;
    return arr.filter(Boolean).join(", ");
  };

  const formatYesNo = (value: string) => {
    if (!value) return "Não informado";
    const map: Record<string, string> = { 
      sim: "Sim", 
      nao: "Não", 
      não: "Não", 
      as_vezes: "Às vezes",
      parcialmente: "Parcialmente",
      totalmente: "Totalmente",
      nao_tem: "Não tem"
    };
    return map[value.toLowerCase()] || value;
  };

  const formatText = (text: string, maxLength = 200) => {
    if (!text) return "Não informado";
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + "...";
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
                  <AccordionTrigger className="hover:no-underline">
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

                {/* Módulo 2 - Informações Pessoais e Autonomia */}
                <AccordionItem value="module-2">
                  <AccordionTrigger className="hover:no-underline">
                    <div className="flex items-center gap-2">
                      <User className="h-5 w-5" />
                      <span>Módulo 2 - Informações Pessoais e Autonomia</span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    {(() => {
                      const moduleData = getModuleData(2)?.module_data;
                      if (!moduleData) return <p className="text-muted-foreground p-4">Módulo não preenchido</p>;
                      
                      return (
                        <div className="space-y-6 pt-4">
                          {/* Seção 1: Informações Pessoais Básicas */}
                          <div>
                            <h4 className="font-semibold mb-3">Informações Pessoais</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Nome Completo</p>
                                <p className="text-base">{renderFieldValue(moduleData.nome_completo)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Data de Nascimento</p>
                                <p className="text-base">{formatDate(moduleData.data_nascimento)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Gênero</p>
                                <p className="text-base">{renderFieldValue(moduleData.genero)}</p>
                                {moduleData.genero_outro && (
                                  <p className="text-sm text-muted-foreground mt-1">Outro: {moduleData.genero_outro}</p>
                                )}
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Telefone de Contato</p>
                                <p className="text-base">{renderFieldValue(moduleData.telefone_contato)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Email</p>
                                <p className="text-base">{renderFieldValue(moduleData.email)}</p>
                              </div>
                            </div>
                          </div>

                          {/* Seção 2: Situação Familiar e Social */}
                          <div>
                            <h4 className="font-semibold mb-3">Situação Familiar e Social</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Possui Filhos?</p>
                                <p className="text-base">{formatYesNo(moduleData.possui_filhos)}</p>
                              </div>
                              {moduleData.possui_filhos === 'sim' && (
                                <div>
                                  <p className="text-sm font-medium text-muted-foreground mb-1">Quantidade de Filhos</p>
                                  <p className="text-base">{renderFieldValue(moduleData.quantidade_filhos)}</p>
                                </div>
                              )}
                              <div className="md:col-span-2">
                                <p className="text-sm font-medium text-muted-foreground mb-1">Benefícios Sociais</p>
                                <p className="text-base">{formatArrayField(moduleData.beneficiario_programa_social, "Nenhum benefício")}</p>
                                {moduleData.beneficiario_outro && (
                                  <p className="text-sm text-muted-foreground mt-1">Outro: {moduleData.beneficiario_outro}</p>
                                )}
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Trabalha?</p>
                                <p className="text-base">{formatYesNo(moduleData.trabalha)}</p>
                              </div>
                              {moduleData.trabalha === 'sim' && (
                                <>
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Horário de Trabalho</p>
                                    <p className="text-base">{renderFieldValue(moduleData.horario_trabalho)}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Jornada de Trabalho</p>
                                    <p className="text-base">{renderFieldValue(moduleData.jornada_trabalho)}</p>
                                  </div>
                                  <div className="md:col-span-2">
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Dias de Trabalho</p>
                                    <p className="text-base">{formatArrayField(moduleData.dias_trabalho, "Não especificado")}</p>
                                  </div>
                                </>
                              )}
                            </div>
                          </div>

                          {/* Seção 3: Mapa de Interesses e Autoconhecimento */}
                          <div>
                            <h4 className="font-semibold mb-3">Mapa de Interesses e Autoconhecimento</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Eu sou...</p>
                                <p className="text-base">{formatText(moduleData.eu_sou)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Me sinto melhor quando...</p>
                                <p className="text-base">{formatText(moduleData.me_sinto_melhor_quando)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Me preocupa atualmente...</p>
                                <p className="text-base">{formatText(moduleData.me_preocupa_atualmente)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Perco a calma quando...</p>
                                <p className="text-base">{formatText(moduleData.perco_calma_quando)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Fico feliz quando...</p>
                                <p className="text-base">{formatText(moduleData.fico_feliz_quando)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Tenho medo de...</p>
                                <p className="text-base">{formatText(moduleData.tenho_medo_de)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Sinto orgulho quando...</p>
                                <p className="text-base">{formatText(moduleData.sinto_orgulho_quando)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Três palavras que me definem</p>
                                <p className="text-base">{formatText(moduleData.tres_palavras)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Gostaria de aprender...</p>
                                <p className="text-base">{formatText(moduleData.gostaria_aprender)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Às vezes fico preocupado com...</p>
                                <p className="text-base">{formatText(moduleData.as_vezes_preocupado)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Gostaria de ser...</p>
                                <p className="text-base">{formatText(moduleData.gostaria_de_ser)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Fora da escola gosto de...</p>
                                <p className="text-base">{formatText(moduleData.fora_escola_gosto)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Faço melhor...</p>
                                <p className="text-base">{formatText(moduleData.faco_melhor)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Me divirto quando...</p>
                                <p className="text-base">{formatText(moduleData.me_divirto_quando)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Penso muito em...</p>
                                <p className="text-base">{formatText(moduleData.penso_muito_em)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Aprendo melhor quando...</p>
                                <p className="text-base">{formatText(moduleData.aprendo_melhor_quando)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Não gosto de...</p>
                                <p className="text-base">{formatText(moduleData.nao_gosto_de)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Me sinto desafiado quando...</p>
                                <p className="text-base">{formatText(moduleData.me_sinto_desafiado)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Objetivos na escola</p>
                                <p className="text-base">{formatText(moduleData.objetivos_escola)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Meu sonho</p>
                                <p className="text-base">{formatText(moduleData.meu_sonho)}</p>
                              </div>
                              <div className="md:col-span-2">
                                <p className="text-sm font-medium text-muted-foreground mb-1">Objetivo Profissional</p>
                                <p className="text-base">{formatText(moduleData.objetivo_profissional)}</p>
                              </div>
                            </div>
                          </div>

                          {/* Seção 4: Comportamento e Relacionamento */}
                          <div>
                            <h4 className="font-semibold mb-3">Comportamento e Relacionamento</h4>
                            <div className="space-y-4">
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Comportamento em Casa</p>
                                <p className="text-base">{formatArrayField(moduleData.comportamento_casa, "Não especificado")}</p>
                                {moduleData.comportamento_casa_outro && (
                                  <p className="text-sm text-muted-foreground mt-1">Outro: {moduleData.comportamento_casa_outro}</p>
                                )}
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Comportamento com Responsáveis</p>
                                <p className="text-base">{formatArrayField(moduleData.comportamento_responsaveis, "Não especificado")}</p>
                                {moduleData.comportamento_responsaveis_outro && (
                                  <p className="text-sm text-muted-foreground mt-1">Outro: {moduleData.comportamento_responsaveis_outro}</p>
                                )}
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Comportamento com Irmãos</p>
                                <p className="text-base">{formatArrayField(moduleData.comportamento_irmaos, "Não especificado")}</p>
                                {moduleData.comportamento_irmaos_outro && (
                                  <p className="text-sm text-muted-foreground mt-1">Outro: {moduleData.comportamento_irmaos_outro}</p>
                                )}
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Comportamento com Outras Pessoas</p>
                                <p className="text-base">{formatArrayField(moduleData.comportamento_outras_pessoas, "Não especificado")}</p>
                                {moduleData.comportamento_outras_pessoas_outro && (
                                  <p className="text-sm text-muted-foreground mt-1">Outro: {moduleData.comportamento_outras_pessoas_outro}</p>
                                )}
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Comportamento na Escola</p>
                                <p className="text-base">{formatArrayField(moduleData.comportamento_escola, "Não especificado")}</p>
                                {moduleData.comportamento_escola_outro && (
                                  <p className="text-sm text-muted-foreground mt-1">Outro: {moduleData.comportamento_escola_outro}</p>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Seção 5: Lazer e Qualidade de Sono */}
                          <div>
                            <h4 className="font-semibold mb-3">Lazer e Qualidade de Sono</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Preferência de Lazer</p>
                                <p className="text-base">{formatYesNo(moduleData.preferencia_lazer)}</p>
                              </div>
                              {moduleData.preferencia_lazer === 'sim' && (
                                <div>
                                  <p className="text-sm font-medium text-muted-foreground mb-1">Qual lazer prefere?</p>
                                  <p className="text-base">{formatText(moduleData.qual_lazer)}</p>
                                </div>
                              )}
                              <div className="md:col-span-2">
                                <p className="text-sm font-medium text-muted-foreground mb-1">Qualidade do Sono</p>
                                <p className="text-base">{renderFieldValue(moduleData.qualidade_sono)}</p>
                              </div>
                            </div>
                          </div>

                          {/* Seção 6: Independência nas AVDs (16 campos) */}
                          <div>
                            <h4 className="font-semibold mb-3">Independência nas Atividades de Vida Diária</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Alimentar-se</p>
                                <p className="text-base">{formatYesNo(moduleData.alimentar_se)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Dormir</p>
                                <p className="text-base">{formatYesNo(moduleData.dormir)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Acordar</p>
                                <p className="text-base">{formatYesNo(moduleData.acordar)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Locomover-se em Casa</p>
                                <p className="text-base">{formatYesNo(moduleData.locomover_casa)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Utilizar Banheiro</p>
                                <p className="text-base">{formatYesNo(moduleData.utilizar_banheiro)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Escovar Dentes</p>
                                <p className="text-base">{formatYesNo(moduleData.escovar_dentes)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Tomar Banho</p>
                                <p className="text-base">{formatYesNo(moduleData.tomar_banho)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Vestir-se</p>
                                <p className="text-base">{formatYesNo(moduleData.vestir_se)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Estudar</p>
                                <p className="text-base">{formatYesNo(moduleData.estudar)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Organizar/Limpar Lar</p>
                                <p className="text-base">{formatYesNo(moduleData.organizar_limpar_lar)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Organizar Material Escolar</p>
                                <p className="text-base">{formatYesNo(moduleData.organizar_material_escolar)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Sair de Casa Sozinho</p>
                                <p className="text-base">{formatYesNo(moduleData.sair_casa_sozinho)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Ir à Casa de Parentes</p>
                                <p className="text-base">{formatYesNo(moduleData.ir_casa_parentes)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Ir a Passeios</p>
                                <p className="text-base">{formatYesNo(moduleData.ir_passeios)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Ir à Escola</p>
                                <p className="text-base">{formatYesNo(moduleData.ir_escola)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Interagir com Pares</p>
                                <p className="text-base">{formatYesNo(moduleData.interagir_pares)}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                  </AccordionContent>
                </AccordionItem>

                {/* Módulo 3 - Responsáveis/Familiares e Saúde */}
                <AccordionItem value="module-3">
                  <AccordionTrigger className="hover:no-underline">
                    <div className="flex items-center gap-2">
                      <Heart className="h-5 w-5" />
                      <span>Módulo 3 - Responsáveis/Familiares e Saúde</span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    {(() => {
                      const moduleData = getModuleData(3)?.module_data;
                      if (!moduleData) return <p className="text-muted-foreground p-4">Módulo não preenchido</p>;
                      
                      return (
                        <div className="space-y-6 pt-4">
                          {/* Responsáveis */}
                          {moduleData.responsaveis && moduleData.responsaveis.length > 0 && (
                            <div>
                              <h4 className="font-semibold mb-3">Responsáveis</h4>
                              {moduleData.responsaveis.map((resp: any, idx: number) => (
                                <div key={idx} className="p-4 bg-muted/50 rounded-lg mb-3">
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    <div>
                                      <p className="text-sm font-medium text-muted-foreground">Nome</p>
                                      <p className="text-base">{renderFieldValue(resp.nome)}</p>
                                    </div>
                                    <div>
                                      <p className="text-sm font-medium text-muted-foreground">Grau de Parentesco</p>
                                      <p className="text-base">{renderFieldValue(resp.grau_parentesco)}</p>
                                    </div>
                                    <div>
                                      <p className="text-sm font-medium text-muted-foreground">Telefone</p>
                                      <p className="text-base">{renderFieldValue(resp.telefone)}</p>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Diagnóstico e Deficiências */}
                          <div>
                            <h4 className="font-semibold mb-3">Diagnóstico e Deficiências</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Diagnóstico de Deficiência/TEA</p>
                                <p className="text-base">{renderFieldValue(moduleData.diagnostico_deficiencia_tea)}</p>
                              </div>
                              {moduleData.tipo_deficiencia && moduleData.tipo_deficiencia.length > 0 && (
                                <div>
                                  <p className="text-sm font-medium text-muted-foreground mb-1">Tipo de Deficiência</p>
                                  <p className="text-base">{moduleData.tipo_deficiencia.join(', ')}</p>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Medicamentos e Cuidados */}
                          <div>
                            <h4 className="font-semibold mb-3">Medicamentos e Cuidados</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Usa Medicamento</p>
                                <p className="text-base">{renderFieldValue(moduleData.usa_medicamento)}</p>
                              </div>
                              {moduleData.usa_medicamento === 'sim' && (
                                <div className="md:col-span-2">
                                  <p className="text-sm font-medium text-muted-foreground mb-1">Quais Medicamentos</p>
                                  <p className="text-base">{renderFieldValue(moduleData.medicamentos_quais)}</p>
                                </div>
                              )}
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Possui Alergias</p>
                                <p className="text-base">{renderFieldValue(moduleData.alergias)}</p>
                              </div>
                            </div>
                          </div>

                          {/* Acompanhamentos Terapêuticos */}
                          <div>
                            <h4 className="font-semibold mb-3">Acompanhamentos Terapêuticos</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Faz Acompanhamento</p>
                                <p className="text-base">{renderFieldValue(moduleData.faz_acompanhamento)}</p>
                              </div>
                              {moduleData.faz_acompanhamento === 'sim' && (
                                <div>
                                  <p className="text-sm font-medium text-muted-foreground mb-1">Quais Acompanhamentos</p>
                                  <p className="text-base">{renderFieldValue(moduleData.acompanhamento_quais)}</p>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                  </AccordionContent>
                </AccordionItem>

                {/* Módulo 4 - Trajetória Escolar */}
                <AccordionItem value="module-4">
                  <AccordionTrigger className="hover:no-underline">
                    <div className="flex items-center gap-2">
                      <GraduationCap className="h-5 w-5" />
                      <span>Módulo 4 - Trajetória Escolar</span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    {(() => {
                      const moduleData = getModuleData(4)?.module_data;
                      if (!moduleData) return <p className="text-muted-foreground p-4">Módulo não preenchido</p>;
                      
                      return (
                        <div className="space-y-6 pt-4">
                          {/* Creche e Pré-escola */}
                          <div>
                            <h4 className="font-semibold mb-3">Creche e Pré-escola</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Frequentou Creche</p>
                                <p className="text-base">{renderFieldValue(moduleData.frequentou_creche)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Frequentou Pré-escola</p>
                                <p className="text-base">{renderFieldValue(moduleData.frequentou_preescola)}</p>
                              </div>
                            </div>
                          </div>

                          {/* Alfabetização */}
                          <div>
                            <h4 className="font-semibold mb-3">Alfabetização</h4>
                            <div>
                              <p className="text-sm font-medium text-muted-foreground mb-1">Onde foi Alfabetizado</p>
                              <p className="text-base">{renderFieldValue(moduleData.alfabetizado_onde)}</p>
                            </div>
                          </div>

                          {/* Escolas Anteriores */}
                          <div>
                            <h4 className="font-semibold mb-3">Escolas Anteriores</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Quantas Escolas</p>
                                <p className="text-base">{renderFieldValue(moduleData.quantas_escolas)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Última Escola</p>
                                <p className="text-base">{renderFieldValue(moduleData.ultima_escola_nome)}</p>
                              </div>
                            </div>
                          </div>

                          {/* Reprovações e AEE */}
                          <div>
                            <h4 className="font-semibold mb-3">Reprovações e AEE</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Já Reprovou</p>
                                <p className="text-base">{renderFieldValue(moduleData.ja_reprovou)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Recebeu AEE</p>
                                <p className="text-base">{renderFieldValue(moduleData.recebeu_aee)}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                  </AccordionContent>
                </AccordionItem>

                {/* Módulo 5 - Desenvolvimento Escolar */}
                <AccordionItem value="module-5">
                  <AccordionTrigger className="hover:no-underline">
                    <div className="flex items-center gap-2">
                      <BookOpen className="h-5 w-5" />
                      <span>Módulo 5 - Desenvolvimento Escolar</span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    {(() => {
                      const moduleData = getModuleData(5)?.module_data;
                      if (!moduleData) return <p className="text-muted-foreground p-4">Módulo não preenchido</p>;
                      
                      return (
                        <div className="space-y-6 pt-4">
                          {/* Histórico e Desempenho */}
                          <div>
                            <h4 className="font-semibold mb-3">Histórico e Desempenho Escolar</h4>
                            <div className="space-y-3">
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Histórico Escolar</p>
                                <p className="text-base whitespace-pre-wrap">{renderFieldValue(moduleData.historico_escolar)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Disciplinas com Dificuldade</p>
                                <p className="text-base">{renderFieldValue(moduleData.disciplinas_dificuldade)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Disciplinas com Bom Desempenho</p>
                                <p className="text-base">{renderFieldValue(moduleData.disciplinas_desempenho)}</p>
                              </div>
                            </div>
                          </div>

                          {/* Recursos de Acessibilidade */}
                          {moduleData.recursos_acessibilidade && moduleData.recursos_acessibilidade.length > 0 && (
                            <div>
                              <h4 className="font-semibold mb-3">Recursos de Acessibilidade</h4>
                              <div className="flex flex-wrap gap-2">
                                {moduleData.recursos_acessibilidade.map((recurso: string, idx: number) => (
                                  <Badge key={idx} variant="secondary">{recurso}</Badge>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Tecnologia Assistiva */}
                          <div>
                            <h4 className="font-semibold mb-3">Tecnologia Assistiva</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Escola Dispunha de TA</p>
                                <p className="text-base">{renderFieldValue(moduleData.escola_dispunha_ta)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Teve Apoio de TA</p>
                                <p className="text-base">{renderFieldValue(moduleData.teve_apoio_ta)}</p>
                              </div>
                            </div>
                          </div>

                          {/* Comunicação */}
                          {moduleData.forma_comunicacao && moduleData.forma_comunicacao.length > 0 && (
                            <div>
                              <h4 className="font-semibold mb-3">Formas de Comunicação</h4>
                              <div className="flex flex-wrap gap-2">
                                {moduleData.forma_comunicacao.map((forma: string, idx: number) => (
                                  <Badge key={idx} variant="outline">{forma}</Badge>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Avaliações */}
                          <div>
                            <h4 className="font-semibold mb-3">Adaptações em Avaliações</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Precisava de Prova Adaptada</p>
                                <p className="text-base">{renderFieldValue(moduleData.precisava_prova_adaptada)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Adaptações Feitas</p>
                                <p className="text-base">{renderFieldValue(moduleData.adaptacoes_feitas)}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                  </AccordionContent>
                </AccordionItem>

                {/* Módulo 6 - Autorização */}
                <AccordionItem value="module-6">
                  <AccordionTrigger className="hover:no-underline">
                    <div className="flex items-center gap-2">
                      <FileText className="h-5 w-5" />
                      <span>Módulo 6 - Autorização</span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    {(() => {
                      const moduleData = getModuleData(6)?.module_data;
                      if (!moduleData) return <p className="text-muted-foreground p-4">Módulo não preenchido</p>;
                      
                      return (
                        <div className="space-y-6 pt-4">
                          {/* Status da Autorização */}
                          <div>
                            <h4 className="font-semibold mb-3">Status da Autorização</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Status</p>
                                <Badge variant={getStatusVariant(paee?.authorization_status || 'pendente')}>
                                  {getStatusLabel(paee?.authorization_status || 'pendente')}
                                </Badge>
                              </div>
                              {paee?.last_authorization_change && (
                                <div>
                                  <p className="text-sm font-medium text-muted-foreground mb-1">Última Alteração</p>
                                  <p className="text-base">{formatDate(paee.last_authorization_change)}</p>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Dados do Autorizador (se autorizado) */}
                          {paee?.authorization_status === 'autorizado' && moduleData.nome_autorizador && (
                            <div>
                              <h4 className="font-semibold mb-3">Dados do Autorizador</h4>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                  <p className="text-sm font-medium text-muted-foreground mb-1">Nome</p>
                                  <p className="text-base">{renderFieldValue(moduleData.nome_autorizador)}</p>
                                </div>
                                <div>
                                  <p className="text-sm font-medium text-muted-foreground mb-1">CPF</p>
                                  <p className="text-base">{renderFieldValue(moduleData.cpf_autorizador)}</p>
                                </div>
                                {moduleData.data_autorizacao && (
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Data de Autorização</p>
                                    <p className="text-base">{formatDate(moduleData.data_autorizacao)}</p>
                                  </div>
                                )}
                              </div>
                            </div>
                          )}

                          {/* Observações */}
                          {moduleData.observacoes && (
                            <div>
                              <h4 className="font-semibold mb-3">Observações</h4>
                              <div className="p-4 bg-muted/50 rounded-lg">
                                <p className="text-base whitespace-pre-wrap">{moduleData.observacoes}</p>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })()}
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
