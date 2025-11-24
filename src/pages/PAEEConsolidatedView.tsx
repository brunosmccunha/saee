import { useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useLazyPAEEData } from '@/hooks/useLazyPAEEData';
import { useLazyModuleData } from '@/hooks/useLazyModuleData';
import { useLazyTabData } from '@/hooks/useLazyTabData';
import { useAuth } from '@/context/AuthContext';
import { useUnifiedPermissions } from '@/hooks/useUnifiedPermissions';
import MainLayout from '@/components/layout/MainLayout';
import { ConsolidatedHeader } from '@/components/consolidated/ConsolidatedHeader';
import { ConsolidatedSection } from '@/components/consolidated/ConsolidatedSection';
import { TableOfContents } from '@/components/consolidated/TableOfContents';
import { SignatureSection } from '@/components/consolidated/SignatureSection';
import { CommentsSection } from '@/components/peis/modules/CommentsSection';
import { PaginatedSearchableList } from '@/components/consolidated/PaginatedSearchableList';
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
import { LoadingWithProgress } from '@/components/ui/loading-with-progress';

export default function PAEEConsolidatedView() {
  const { paee_id } = useParams();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const { user } = useAuth();
  const { isSystemAdmin, isAdministracaoGeral } = useUnifiedPermissions();
  const [activeTab, setActiveTab] = useState('paee');
  const [paeeModulesLoading, setPaeeModulesLoading] = useState(false);
  const [paeeModulesData, setPaeeModulesData] = useState<Record<number, any>>({});
  
  // Novos hooks lazy
  const { paee, loading, counts } = useLazyPAEEData(paee_id);
  const { loadModule, moduleCache, loadingModules } = useLazyModuleData();
  const { peis, peas, rais, raiModules, loadingTab, loadPEIs, loadPEAs, loadRAIs } = useLazyTabData();
  
  
  // Pré-carregar PEIs, PEAs e RAIs automaticamente ao abrir a página
  useEffect(() => {
    if (!paee_id) return;
    
    console.log('🚀 [PAEEConsolidatedView] Pré-carregando PEIs, PEAs e RAIs...');
    Promise.all([
      loadPEIs(paee_id),
      loadPEAs(paee_id),
      loadRAIs(paee_id)
    ]).then(() => {
      console.log('✅ [PAEEConsolidatedView] PEIs, PEAs e RAIs pré-carregados');
    });
  }, [paee_id]);

  // Carregar dados quando trocar de aba (apenas PAEE e PEIs)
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
    
    // PEIs agora são pré-carregados no useEffect de paee_id
  }, [activeTab, paee_id]);

  if (loading) {
    console.log('⏳ [PAEEConsolidatedView] Aguardando carregamento inicial...');
    return <LoadingWithProgress message="Carregando PAEE" />;
  }
  
  // ✅ Loading específico da aba PAEE (módulos)
  if (activeTab === 'paee' && paeeModulesLoading) {
    return <LoadingWithProgress message="Carregando módulos PAEE" />;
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

  const formatCPF = (cpf: string) => {
    if (!cpf) return "Não informado";
    const cleaned = cpf.replace(/\D/g, '');
    if (cleaned.length !== 11) return cpf;
    return cleaned.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
  };

  const formatDate = (date: string) => {
    if (!date) return "Não informado";
    // Separa a data e cria objeto com valores locais para evitar mudança de fuso horário
    const [year, month, day] = date.split('T')[0].split('-');
    const localDate = new Date(Number(year), Number(month) - 1, Number(day));
    return localDate.toLocaleDateString('pt-BR');
  };

  // ✅ Função auxiliar do Dialog para renderizar campos
  const renderField = (label: string, value: any) => {
    if (value === null || value === undefined || value === '' || value === false) return null;
    
    return (
      <div className="space-y-1">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <p className="text-sm">{typeof value === 'boolean' ? 'Sim' : value}</p>
      </div>
    );
  };

  // ✅ Função auxiliar do Dialog para formatArray
  const formatArray = (arr: any) => {
    if (!arr) return "Não informado";
    if (typeof arr === 'string') return arr;
    if (Array.isArray(arr)) {
      if (arr.length === 0) return "Não informado";
      return arr.join(", ");
    }
    return String(arr);
  };

  // ✅ Função auxiliar do Dialog para getSectionBadge
  const getSectionBadge = (data: any, fields: string[]) => {
    const filled = fields.filter(field => {
      const value = data?.[field];
      return value !== null && value !== undefined && value !== '' && value !== false;
    }).length;
    
    if (filled === 0) return null;
    if (filled === fields.length) {
      return <Badge className="ml-2 bg-green-50 text-green-700 border-green-200 hover:bg-green-50 hover:text-green-700">{filled}/{fields.length}</Badge>;
    }
    return <Badge className="ml-2 bg-yellow-50 text-yellow-700 border-yellow-200 hover:bg-yellow-50 hover:text-yellow-700">{filled}/{fields.length}</Badge>;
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

  const formatDateFull = (dateString: string | null | undefined): string => {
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
              PEIs {peis ? `(${peis.length})` : loadingTab === 'peis' ? '' : '...'}
              {!peis && <Loader2 className="h-3 w-3 animate-spin ml-2" />}
            </TabsTrigger>
            <TabsTrigger value="peas">
              PEAs {peas ? `(${peas.length})` : loadingTab === 'peas' ? '' : '...'}
              {!peas && <Loader2 className="h-3 w-3 animate-spin ml-2" />}
            </TabsTrigger>
            <TabsTrigger value="rais">
              RAIs {rais ? `(${rais.length})` : loadingTab === 'rais' ? '' : '...'}
              {!rais && <Loader2 className="h-3 w-3 animate-spin ml-2" />}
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
                      <div className="space-y-4">
                        {/* PARTE 1: Dados fixos do PAEE/Estudante */}
                        <div className="grid gap-4 p-4 bg-muted/30 rounded-lg">
                          <div><strong>Instituição:</strong> IFPB</div>
                          <div><strong>Nome:</strong> {paee.student?.name || 'Não informado'}</div>
                          <div><strong>CPF:</strong> {formatCPF(paee.student?.identifier || '')}</div>
                          <div><strong>Data de Nascimento:</strong> {formatDate(paee.student?.birth_date || '')}</div>
                          <div><strong>Status PAEE:</strong> <Badge variant={getStatusVariant(paee.status)}>{paee.status}</Badge></div>
                        </div>
                        
                        {/* PARTE 2: Dados do module_data */}
                        {(() => {
                          const data = getModuleData(1)?.module_data;
                          if (data && Object.keys(data).length > 0) {
                            return (
                              <div className="border-t pt-4 px-4">
                                <h4 className="font-semibold mb-3 text-sm text-muted-foreground">Informações Adicionais do Módulo</h4>
                                <div className="grid grid-cols-2 gap-4">
                                  {renderField("Ano de Ingresso", data.ano_ingresso)}
                                  {renderField("Escolaridade Atual", data.escolaridade_atual)}
                                  {renderField("Motivo do Encaminhamento", formatArray(data.motivo_encaminhamento))}
                                  {renderField("Situação Acadêmica", data.situacao_academica)}
                                </div>
                              </div>
                            );
                          } else {
                            return (
                              <div className="px-4 pb-4">
                                <p className="text-sm text-muted-foreground italic">Campos adicionais do módulo ainda não preenchidos</p>
                              </div>
                            );
                          }
                        })()}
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
                          <Accordion type="multiple" className="w-full border rounded-md">
                            {/* Responsáveis */}
                            {moduleData.responsaveis && moduleData.responsaveis.length > 0 && (
                              <AccordionItem value="responsaveis">
                                <AccordionTrigger className="px-4">Responsáveis</AccordionTrigger>
                                <AccordionContent className="px-4">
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
                                </AccordionContent>
                              </AccordionItem>
                            )}

                            {/* Informações sobre Irmãos */}
                            <AccordionItem value="irmaos">
                              <AccordionTrigger className="px-4">Informações sobre Irmãos</AccordionTrigger>
                              <AccordionContent className="px-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Possui Irmãos</p>
                                    <p className="text-base">{formatYesNo(moduleData.possui_irmaos)}</p>
                                  </div>
                                  {moduleData.possui_irmaos === 'sim' && (
                                    <>
                                      <div>
                                        <p className="text-sm font-medium text-muted-foreground mb-1">Quantidade de Irmãos</p>
                                        <p className="text-base">{renderFieldValue(moduleData.quantidade_irmaos)}</p>
                                      </div>
                                      <div>
                                        <p className="text-sm font-medium text-muted-foreground mb-1">Irmãos Mais Velhos</p>
                                        <p className="text-base">{renderFieldValue(moduleData.irmaos_mais_velhos)}</p>
                                      </div>
                                      <div>
                                        <p className="text-sm font-medium text-muted-foreground mb-1">Irmãos Mais Novos</p>
                                        <p className="text-base">{renderFieldValue(moduleData.irmaos_mais_novos)}</p>
                                      </div>
                                      <div className="md:col-span-2">
                                        <p className="text-sm font-medium text-muted-foreground mb-1">Nome do Irmão com Maior Afinidade</p>
                                        <p className="text-base">{renderFieldValue(moduleData.irmao_afinidade_nome)}</p>
                                      </div>
                                      <div>
                                        <p className="text-sm font-medium text-muted-foreground mb-1">Data de Nascimento do Irmão</p>
                                        <p className="text-base">{formatDate(moduleData.irmao_afinidade_data_nascimento)}</p>
                                      </div>
                                      <div>
                                        <p className="text-sm font-medium text-muted-foreground mb-1">Gênero do Irmão</p>
                                        <p className="text-base">{renderFieldValue(moduleData.irmao_afinidade_genero)}</p>
                                        {moduleData.irmao_afinidade_genero_outro && (
                                          <p className="text-sm text-muted-foreground mt-1">Outro: {moduleData.irmao_afinidade_genero_outro}</p>
                                        )}
                                      </div>
                                      <div>
                                        <p className="text-sm font-medium text-muted-foreground mb-1">Relacionamento entre Irmãos</p>
                                        <p className="text-base">{formatText(moduleData.relacionamento_irmaos)}</p>
                                      </div>
                                    </>
                                  )}
                                </div>
                              </AccordionContent>
                            </AccordionItem>

                            {/* Membros que Convivem */}
                            <AccordionItem value="membros">
                              <AccordionTrigger className="px-4">Membros que Convivem</AccordionTrigger>
                              <AccordionContent className="px-4">
                                <div className="flex flex-wrap gap-2">
                                  {formatArrayField(moduleData.membros_convivem, "Não informado").split(", ").map((membro: string, idx: number) => (
                                    <Badge key={idx} variant="secondary">{membro}</Badge>
                                  ))}
                                </div>
                              </AccordionContent>
                            </AccordionItem>

                            {/* Dinâmica Familiar e Psicológica */}
                            <AccordionItem value="dinamica">
                              <AccordionTrigger className="px-4">Dinâmica Familiar e Psicológica</AccordionTrigger>
                              <AccordionContent className="px-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Identificação Familiar Positiva</p>
                                    <p className="text-base">{formatYesNo(moduleData.identificacao_familiar)}</p>
                                  </div>
                                  {moduleData.identificacao_familiar === 'sim' && (
                                    <div>
                                      <p className="text-sm font-medium text-muted-foreground mb-1">Quem?</p>
                                      <p className="text-base">{renderFieldValue(moduleData.identificacao_quem)}</p>
                                    </div>
                                  )}
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Relação Negativa</p>
                                    <p className="text-base">{formatYesNo(moduleData.relacao_negativa)}</p>
                                  </div>
                                  {moduleData.relacao_negativa === 'sim' && (
                                    <div>
                                      <p className="text-sm font-medium text-muted-foreground mb-1">Com Quem?</p>
                                      <p className="text-base">{renderFieldValue(moduleData.relacao_negativa_quem)}</p>
                                    </div>
                                  )}
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Convivência com os Pais</p>
                                    <p className="text-base">{renderFieldValue(moduleData.convivencia_pais)}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Acompanhamento Psicológico</p>
                                    <p className="text-base">{formatYesNo(moduleData.acompanhamento_psicologico)}</p>
                                  </div>
                                  {moduleData.acompanhamento_psicologico === 'sim' && (
                                    <>
                                      <div>
                                        <p className="text-sm font-medium text-muted-foreground mb-1">Grau de Parentesco</p>
                                        <p className="text-base">{renderFieldValue(moduleData.acompanhamento_grau_parentesco)}</p>
                                      </div>
                                      <div>
                                        <p className="text-sm font-medium text-muted-foreground mb-1">Acompanhamento Concluído</p>
                                        <p className="text-base">{formatYesNo(moduleData.acompanhamento_concluido)}</p>
                                      </div>
                                    </>
                                  )}
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Outras Deficiências na Família</p>
                                    <p className="text-base">{formatYesNo(moduleData.outras_deficiencias)}</p>
                                  </div>
                                  {moduleData.outras_deficiencias === 'sim' && (
                                    <>
                                      <div>
                                        <p className="text-sm font-medium text-muted-foreground mb-1">Qual Deficiência?</p>
                                        <p className="text-base">{renderFieldValue(moduleData.outras_deficiencias_qual)}</p>
                                      </div>
                                      <div>
                                        <p className="text-sm font-medium text-muted-foreground mb-1">Grau de Parentesco</p>
                                        <p className="text-base">{renderFieldValue(moduleData.outras_deficiencias_grau_parentesco)}</p>
                                      </div>
                                    </>
                                  )}
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Falecimento Recente na Família</p>
                                    <p className="text-base">{formatYesNo(moduleData.falecimento_recente)}</p>
                                  </div>
                                  {moduleData.falecimento_recente === 'sim' && (
                                    <>
                                      <div>
                                        <p className="text-sm font-medium text-muted-foreground mb-1">Causa do Falecimento</p>
                                        <p className="text-base">{renderFieldValue(moduleData.falecimento_causa)}</p>
                                      </div>
                                      <div>
                                        <p className="text-sm font-medium text-muted-foreground mb-1">Grau de Parentesco</p>
                                        <p className="text-base">{renderFieldValue(moduleData.falecimento_grau_parentesco)}</p>
                                      </div>
                                    </>
                                  )}
                                </div>
                              </AccordionContent>
                            </AccordionItem>

                            {/* Expectativas e Desenvolvimento */}
                            <AccordionItem value="expectativas">
                              <AccordionTrigger className="px-4">Expectativas e Desenvolvimento</AccordionTrigger>
                              <AccordionContent className="px-4">
                                <div className="space-y-4">
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Expectativas de Realizações</p>
                                    <p className="text-base whitespace-pre-wrap">{formatText(moduleData.expectativa_realizacoes, 300)}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Postura Diante dos Desafios</p>
                                    <p className="text-base whitespace-pre-wrap">{formatText(moduleData.postura_desafios, 300)}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Atenção à Autonomia</p>
                                    <p className="text-base whitespace-pre-wrap">{formatText(moduleData.atencao_autonomia, 300)}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Expectativas de Desenvolvimento</p>
                                    <p className="text-base whitespace-pre-wrap">{formatText(moduleData.expectativas_desenvolvimento, 300)}</p>
                                  </div>
                                </div>
                              </AccordionContent>
                            </AccordionItem>

                            {/* Recursos em Casa */}
                            <AccordionItem value="recursos">
                              <AccordionTrigger className="px-4">Recursos em Casa</AccordionTrigger>
                              <AccordionContent className="px-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Renda Familiar</p>
                                    <p className="text-base">{renderFieldValue(moduleData.renda_familiar)}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Acesso a Livros</p>
                                    <p className="text-base">{formatYesNo(moduleData.acesso_livros)}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Acesso à Internet</p>
                                    <p className="text-base">{formatYesNo(moduleData.acesso_internet)}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Acesso à Televisão</p>
                                    <p className="text-base">{formatYesNo(moduleData.acesso_televisao)}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Outras Fontes de Informação</p>
                                    <p className="text-base">{formatYesNo(moduleData.acesso_outras_fontes)}</p>
                                  </div>
                                  {moduleData.acesso_outras_fontes === 'sim' && (
                                    <div>
                                      <p className="text-sm font-medium text-muted-foreground mb-1">Quais?</p>
                                      <p className="text-base">{renderFieldValue(moduleData.acesso_outras_qual)}</p>
                                    </div>
                                  )}
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Saneamento Básico</p>
                                    <p className="text-base">{formatYesNo(moduleData.saneamento_basico)}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Banheiro</p>
                                    <p className="text-base">{renderFieldValue(moduleData.banheiro)}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Quantidade de Computadores</p>
                                    <p className="text-base">{renderFieldValue(moduleData.computadores)}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Quantidade de Celulares</p>
                                    <p className="text-base">{renderFieldValue(moduleData.celulares)}</p>
                                  </div>
                                </div>
                              </AccordionContent>
                            </AccordionItem>

                            {/* Desenvolvimento e Cuidados Diários */}
                            <AccordionItem value="cuidados">
                              <AccordionTrigger className="px-4">Desenvolvimento e Cuidados Diários</AccordionTrigger>
                              <AccordionContent className="px-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Alteração no Desenvolvimento</p>
                                    <p className="text-base">{formatYesNo(moduleData.alteracao_desenvolvimento)}</p>
                                  </div>
                                  {moduleData.alteracao_desenvolvimento === 'sim' && (
                                    <>
                                      <div>
                                        <p className="text-sm font-medium text-muted-foreground mb-1">Com Que Idade?</p>
                                        <p className="text-base">{renderFieldValue(moduleData.alteracao_idade)}</p>
                                      </div>
                                      <div className="md:col-span-2">
                                        <p className="text-sm font-medium text-muted-foreground mb-1">Qual Alteração?</p>
                                        <p className="text-base">{formatText(moduleData.alteracao_qual)}</p>
                                      </div>
                                    </>
                                  )}
                                  <div className="md:col-span-2">
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Acompanhamento do Desenvolvimento</p>
                                    <p className="text-base">{formatText(moduleData.acompanhamento_desenvolvimento)}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Responsável pela Higiene</p>
                                    <p className="text-base">{renderFieldValue(moduleData.responsavel_higiene)}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Responsável pela Alimentação</p>
                                    <p className="text-base">{renderFieldValue(moduleData.responsavel_alimentacao)}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Responsável pela Saúde</p>
                                    <p className="text-base">{renderFieldValue(moduleData.responsavel_saude)}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Responsável pelos Estudos</p>
                                    <p className="text-base">{renderFieldValue(moduleData.responsavel_estudos)}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Responsável pela Locomoção</p>
                                    <p className="text-base">{renderFieldValue(moduleData.responsavel_locomocao)}</p>
                                  </div>
                                </div>
                              </AccordionContent>
                            </AccordionItem>

                            {/* Diagnóstico Expandido */}
                            <AccordionItem value="diagnostico">
                              <AccordionTrigger className="px-4">Diagnóstico e Saúde</AccordionTrigger>
                              <AccordionContent className="px-4">
                                <div className="space-y-4">
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-2">Diagnóstico de Deficiência/TEA</p>
                                    <p className="text-base">{renderFieldValue(moduleData.diagnostico_deficiencia_tea)}</p>
                                  </div>
                                  {moduleData.tipo_deficiencia && moduleData.tipo_deficiencia.length > 0 && (
                                    <div>
                                      <p className="text-sm font-medium text-muted-foreground mb-2">Tipo de Deficiência</p>
                                      <div className="flex flex-wrap gap-2">
                                        {moduleData.tipo_deficiencia.map((tipo: string, idx: number) => (
                                          <Badge key={idx} variant="secondary">{tipo}</Badge>
                                        ))}
                                      </div>
                                    </div>
                                  )}
                                  {moduleData.profissional_atestou && moduleData.profissional_atestou.length > 0 && (
                                    <div>
                                      <p className="text-sm font-medium text-muted-foreground mb-2">Profissional que Atestou</p>
                                      <div className="flex flex-wrap gap-2">
                                        {moduleData.profissional_atestou.map((prof: string, idx: number) => (
                                          <Badge key={idx} variant="outline">{prof}</Badge>
                                        ))}
                                      </div>
                                    </div>
                                  )}
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Outra Hipótese Diagnóstica</p>
                                    <p className="text-base">{formatYesNo(moduleData.outra_hipotese_diagnostica)}</p>
                                  </div>
                                  {moduleData.outra_hipotese_diagnostica === 'sim' && (
                                    <div>
                                      <p className="text-sm font-medium text-muted-foreground mb-1">Qual?</p>
                                      <p className="text-base">{formatText(moduleData.outra_hipotese_qual)}</p>
                                    </div>
                                  )}
                                </div>
                              </AccordionContent>
                            </AccordionItem>

                            {/* Medicamentos Detalhados */}
                            <AccordionItem value="medicamentos">
                              <AccordionTrigger className="px-4">Medicamentos</AccordionTrigger>
                              <AccordionContent className="px-4">
                                <div className="space-y-4">
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Usa Medicamento</p>
                                    <p className="text-base">{formatYesNo(moduleData.usa_medicamento)}</p>
                                  </div>
                                  {moduleData.usa_medicamento === 'sim' && (
                                    <>
                                      <div>
                                        <p className="text-sm font-medium text-muted-foreground mb-1">Quais Medicamentos?</p>
                                        <p className="text-base">{formatText(moduleData.medicamentos_quais)}</p>
                                      </div>
                                      <div>
                                        <p className="text-sm font-medium text-muted-foreground mb-1">Necessidade de Medicamento (Observação)</p>
                                        <p className="text-base">{formatText(moduleData.necessidade_medicamento_observacao)}</p>
                                      </div>
                                      <div>
                                        <p className="text-sm font-medium text-muted-foreground mb-1">Efeitos na Conduta</p>
                                        <p className="text-base">{formatText(moduleData.medicamento_efeitos_conduta)}</p>
                                      </div>
                                      <div>
                                        <p className="text-sm font-medium text-muted-foreground mb-1">Efeitos na Concentração</p>
                                        <p className="text-base">{formatText(moduleData.medicamento_efeitos_concentracao)}</p>
                                      </div>
                                    </>
                                  )}
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Cuidados Especiais na Instituição</p>
                                    <p className="text-base">{formatYesNo(moduleData.cuidados_instituicao)}</p>
                                  </div>
                                  {moduleData.cuidados_instituicao === 'sim' && (
                                    <div>
                                      <p className="text-sm font-medium text-muted-foreground mb-1">Quais Cuidados?</p>
                                      <p className="text-base">{formatText(moduleData.cuidados_quais)}</p>
                                    </div>
                                  )}
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Possui Alergias</p>
                                    <p className="text-base">{formatYesNo(moduleData.alergias)}</p>
                                  </div>
                                  {moduleData.alergias === 'sim' && (
                                    <div>
                                      <p className="text-sm font-medium text-muted-foreground mb-1">Quais Alergias?</p>
                                      <p className="text-base">{formatText(moduleData.alergias_quais)}</p>
                                    </div>
                                  )}
                                </div>
                              </AccordionContent>
                            </AccordionItem>

                            {/* Acompanhamentos Terapêuticos */}
                            <AccordionItem value="acompanhamentos">
                              <AccordionTrigger className="px-4">Acompanhamentos Terapêuticos</AccordionTrigger>
                              <AccordionContent className="px-4">
                                <div className="space-y-4">
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Faz Acompanhamento</p>
                                    <p className="text-base">{formatYesNo(moduleData.faz_acompanhamento)}</p>
                                  </div>
                                  {moduleData.faz_acompanhamento === 'sim' && (
                                    <>
                                      <div>
                                        <p className="text-sm font-medium text-muted-foreground mb-1">Quais Acompanhamentos?</p>
                                        <p className="text-base">{formatText(moduleData.acompanhamento_quais)}</p>
                                      </div>
                                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                          <p className="text-sm font-medium text-muted-foreground mb-1">Profissional</p>
                                          <p className="text-base">{renderFieldValue(moduleData.acompanhamento_profissional)}</p>
                                        </div>
                                        <div>
                                          <p className="text-sm font-medium text-muted-foreground mb-1">Especificidade</p>
                                          <p className="text-base">{renderFieldValue(moduleData.acompanhamento_especificidade)}</p>
                                        </div>
                                        <div>
                                          <p className="text-sm font-medium text-muted-foreground mb-1">Local</p>
                                          <p className="text-base">{renderFieldValue(moduleData.acompanhamento_local)}</p>
                                        </div>
                                        <div>
                                          <p className="text-sm font-medium text-muted-foreground mb-1">Contato</p>
                                          <p className="text-base">{renderFieldValue(moduleData.acompanhamento_contato)}</p>
                                        </div>
                                        <div>
                                          <p className="text-sm font-medium text-muted-foreground mb-1">Data de Início</p>
                                          <p className="text-base">{formatDate(moduleData.acompanhamento_inicio)}</p>
                                        </div>
                                        <div>
                                          <p className="text-sm font-medium text-muted-foreground mb-1">Data de Término</p>
                                          <p className="text-base">{formatDate(moduleData.acompanhamento_termino)}</p>
                                        </div>
                                      </div>
                                    </>
                                  )}
                                </div>
                              </AccordionContent>
                            </AccordionItem>

                            {/* Participação e Envolvimento Familiar */}
                            <AccordionItem value="participacao">
                              <AccordionTrigger className="px-4">Participação e Envolvimento Familiar</AccordionTrigger>
                              <AccordionContent className="px-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Nível de Participação</p>
                                    <p className="text-base">{renderFieldValue(moduleData.nivel_participacao)}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Envolvimento em Projetos</p>
                                    <p className="text-base">{formatYesNo(moduleData.envolvimento_projetos)}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Participa de Reuniões</p>
                                    <p className="text-base">{formatYesNo(moduleData.participa_reunioes)}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Participa de Comemorações</p>
                                    <p className="text-base">{formatYesNo(moduleData.participa_comemorações)}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Faz Visitas</p>
                                    <p className="text-base">{formatYesNo(moduleData.faz_visitas)}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Consciência dos Direitos</p>
                                    <p className="text-base">{formatYesNo(moduleData.consciencia_direitos)}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Exige Garantia dos Direitos</p>
                                    <p className="text-base">{formatYesNo(moduleData.exige_garantia)}</p>
                                  </div>
                                </div>
                              </AccordionContent>
                            </AccordionItem>

                            {/* Interesses e Atividades */}
                            <AccordionItem value="interesses">
                              <AccordionTrigger className="px-4">Interesses e Atividades</AccordionTrigger>
                              <AccordionContent className="px-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Interesse Artístico</p>
                                    <p className="text-base">{formatYesNo(moduleData.interesse_artistico)}</p>
                                  </div>
                                  {moduleData.interesse_artistico === 'sim' && (
                                    <div>
                                      <p className="text-sm font-medium text-muted-foreground mb-1">Qual?</p>
                                      <p className="text-base">{renderFieldValue(moduleData.interesse_artistico_qual)}</p>
                                    </div>
                                  )}
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Sai Sozinho</p>
                                    <p className="text-base">{formatYesNo(moduleData.sair_sozinho)}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Pratica Atividade Física</p>
                                    <p className="text-base">{formatYesNo(moduleData.atividade_fisica)}</p>
                                  </div>
                                  {moduleData.atividade_fisica === 'sim' && (
                                    <div>
                                      <p className="text-sm font-medium text-muted-foreground mb-1">Qual?</p>
                                      <p className="text-base">{renderFieldValue(moduleData.atividade_fisica_qual)}</p>
                                    </div>
                                  )}
                                  <div className="md:col-span-2">
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Maior Desejo</p>
                                    <p className="text-base">{formatText(moduleData.maior_desejo)}</p>
                                  </div>
                                </div>
                              </AccordionContent>
                            </AccordionItem>

                            {/* Objetivos Educacionais e Recursos */}
                            <AccordionItem value="objetivos">
                              <AccordionTrigger className="px-4">Objetivos Educacionais e Recursos</AccordionTrigger>
                              <AccordionContent className="px-4">
                                <div className="space-y-4">
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Objetivos Educacionais</p>
                                    <p className="text-base whitespace-pre-wrap">{formatText(moduleData.objetivos_educacionais, 300)}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Dificuldades e Facilidades</p>
                                    <p className="text-base whitespace-pre-wrap">{formatText(moduleData.dificuldades_facilidades, 300)}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Recursos de Apoio</p>
                                    <p className="text-base whitespace-pre-wrap">{formatText(moduleData.recursos_apoio, 300)}</p>
                                  </div>
                                </div>
                              </AccordionContent>
                            </AccordionItem>
                          </Accordion>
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
                          {/* Creche */}
                          <div>
                            <h4 className="font-semibold mb-3">Creche</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Frequentou Creche</p>
                                <p className="text-base">{formatYesNo(moduleData.frequentou_creche)}</p>
                              </div>
                              {moduleData.frequentou_creche === 'sim' && (
                                <>
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Instituição</p>
                                    <p className="text-base">{renderFieldValue(moduleData.creche_instituicao)}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Período Início</p>
                                    <p className="text-base">{formatDate(moduleData.creche_periodo_inicio)}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Período Fim</p>
                                    <p className="text-base">{formatDate(moduleData.creche_periodo_fim)}</p>
                                  </div>
                                </>
                              )}
                            </div>
                          </div>

                          {/* Pré-escola */}
                          <div>
                            <h4 className="font-semibold mb-3">Pré-escola</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Frequentou Pré-escola</p>
                                <p className="text-base">{formatYesNo(moduleData.frequentou_preescola)}</p>
                              </div>
                              {moduleData.frequentou_preescola === 'sim' && (
                                <>
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Instituição</p>
                                    <p className="text-base">{renderFieldValue(moduleData.preescola_instituicao)}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Período Início</p>
                                    <p className="text-base">{formatDate(moduleData.preescola_periodo_inicio)}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Período Fim</p>
                                    <p className="text-base">{formatDate(moduleData.preescola_periodo_fim)}</p>
                                  </div>
                                </>
                              )}
                            </div>
                          </div>

                          {/* Alfabetização */}
                          <div>
                            <h4 className="font-semibold mb-3">Alfabetização</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Está Alfabetizado</p>
                                <p className="text-base">{formatYesNo(moduleData.alfabetizado)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Onde foi Alfabetizado</p>
                                <p className="text-base">{renderFieldValue(moduleData.alfabetizado_onde)}</p>
                              </div>
                            </div>
                          </div>

                          {/* Trajetória Escolar Detalhada */}
                          <div>
                            <h4 className="font-semibold mb-3">Trajetória Escolar</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Quantas Escolas</p>
                                <p className="text-base">{renderFieldValue(moduleData.quantas_escolas)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Escolas Frequentadas</p>
                                <p className="text-base">{formatText(moduleData.escolas_frequentadas)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Anos Estudados</p>
                                <p className="text-base">{renderFieldValue(moduleData.anos_estudados)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Mudanças de Escola</p>
                                <p className="text-base">{formatText(moduleData.mudancas_escola)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Última Escola - Nome</p>
                                <p className="text-base">{renderFieldValue(moduleData.ultima_escola_nome)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Última Escola - Localização</p>
                                <p className="text-base">{renderFieldValue(moduleData.ultima_escola_localizacao)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Última Escola - Turma</p>
                                <p className="text-base">{renderFieldValue(moduleData.ultima_escola_turma)}</p>
                              </div>
                            </div>
                          </div>

                          {/* Reprovações e Retenções */}
                          <div>
                            <h4 className="font-semibold mb-3">Reprovações e Retenções</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Já Reprovou</p>
                                <p className="text-base">{formatYesNo(moduleData.ja_reprovou)}</p>
                              </div>
                              {moduleData.ja_reprovou === 'sim' && (
                                <>
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Série em que Reprovou</p>
                                    <p className="text-base">{renderFieldValue(moduleData.ja_reprovou_serie)}</p>
                                  </div>
                                  <div className="md:col-span-2">
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Motivo da Reprovação</p>
                                    <p className="text-base">{formatText(moduleData.motivo_reprovacao)}</p>
                                  </div>
                                </>
                              )}
                            </div>
                          </div>

                          {/* AEE Detalhado */}
                          <div>
                            <h4 className="font-semibold mb-3">Atendimento Educacional Especializado (AEE)</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Recebeu AEE</p>
                                <p className="text-base">{formatYesNo(moduleData.recebeu_aee)}</p>
                              </div>
                              {moduleData.recebeu_aee === 'sim' && (
                                <>
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Local do AEE</p>
                                    <p className="text-base">{renderFieldValue(moduleData.recebeu_aee_local)}</p>
                                  </div>
                                  <div className="md:col-span-2">
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Observações sobre o AEE</p>
                                    <p className="text-base">{formatText(moduleData.recebeu_aee_observacao)}</p>
                                  </div>
                                </>
                              )}
                            </div>
                          </div>

                          {/* Sala de Recursos Multifuncionais */}
                          <div>
                            <h4 className="font-semibold mb-3">Sala de Recursos Multifuncionais (SRM)</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Frequenta SRM</p>
                                <p className="text-base">{formatYesNo(moduleData.frequenta_srm)}</p>
                              </div>
                              {moduleData.frequenta_srm === 'sim' && (
                                <>
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Frequência</p>
                                    <p className="text-base">{renderFieldValue(moduleData.srm_frequencia)}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Local</p>
                                    <p className="text-base">{renderFieldValue(moduleData.srm_local)}</p>
                                  </div>
                                  <div className="md:col-span-2">
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Observações SRM</p>
                                    <p className="text-base">{formatText(moduleData.srm_observacoes)}</p>
                                  </div>
                                </>
                              )}
                            </div>
                          </div>

                          {/* Acompanhamento em Casa */}
                          <div>
                            <h4 className="font-semibold mb-3">Acompanhamento em Casa</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Estuda em Casa</p>
                                <p className="text-base">{formatYesNo(moduleData.estuda_casa)}</p>
                              </div>
                              {moduleData.estuda_casa === 'sim' && (
                                <>
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Quem Ajuda</p>
                                    <p className="text-base">{renderFieldValue(moduleData.quem_ajuda)}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Tempo de Estudo</p>
                                    <p className="text-base">{renderFieldValue(moduleData.tempo_estudo)}</p>
                                  </div>
                                  <div className="md:col-span-2">
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Recursos Utilizados em Casa</p>
                                    <p className="text-base">{formatText(moduleData.recursos_casa)}</p>
                                  </div>
                                </>
                              )}
                            </div>
                          </div>

                          {/* Observações da Família */}
                          {moduleData.observacoes_familia && (
                            <div>
                              <h4 className="font-semibold mb-3">Observações da Família</h4>
                              <div className="p-4 bg-muted/50 rounded-lg">
                                <p className="text-base whitespace-pre-wrap">{formatText(moduleData.observacoes_familia, 400)}</p>
                              </div>
                            </div>
                          )}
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
                                <p className="text-base whitespace-pre-wrap">{formatText(moduleData.historico_escolar, 300)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Disciplinas com Dificuldade</p>
                                <p className="text-base">{formatText(moduleData.disciplinas_dificuldade)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Disciplinas com Bom Desempenho</p>
                                <p className="text-base">{formatText(moduleData.disciplinas_desempenho)}</p>
                              </div>
                            </div>
                          </div>

                          {/* Desenvolvimento e Avanços */}
                          <div>
                            <h4 className="font-semibold mb-3">Desenvolvimento e Avanços</h4>
                            <div className="space-y-3">
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Registrou Desenvolvimento</p>
                                <p className="text-base whitespace-pre-wrap">{formatText(moduleData.registrou_desenvolvimento, 300)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Dificuldades e Facilidades (Professores)</p>
                                <p className="text-base whitespace-pre-wrap">{formatText(moduleData.dificuldades_facilidades_professores, 300)}</p>
                              </div>
                            </div>
                          </div>

                          {/* Recursos de Acessibilidade */}
                          <div>
                            <h4 className="font-semibold mb-3">Recursos de Acessibilidade</h4>
                            {moduleData.recursos_acessibilidade && moduleData.recursos_acessibilidade.length > 0 ? (
                              <>
                                <div className="flex flex-wrap gap-2 mb-3">
                                  {moduleData.recursos_acessibilidade.map((recurso: string, idx: number) => (
                                    <Badge key={idx} variant="secondary">{recurso}</Badge>
                                  ))}
                                </div>
                                {moduleData.recurso_outro && (
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Outro Recurso</p>
                                    <p className="text-base">{renderFieldValue(moduleData.recurso_outro)}</p>
                                  </div>
                                )}
                                {moduleData.tecnologia_assistiva_especificar && (
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground mb-1">Tecnologia Assistiva Especificar</p>
                                    <p className="text-base">{formatText(moduleData.tecnologia_assistiva_especificar)}</p>
                                  </div>
                                )}
                              </>
                            ) : (
                              <p className="text-muted-foreground">Nenhum recurso informado</p>
                            )}
                          </div>

                          {/* Tecnologia Assistiva */}
                          <div>
                            <h4 className="font-semibold mb-3">Tecnologia Assistiva</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Escola Dispunha de TA</p>
                                <p className="text-base">{formatYesNo(moduleData.escola_dispunha_ta)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Teve Apoio de TA</p>
                                <p className="text-base">{formatYesNo(moduleData.teve_apoio_ta)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Recurso Não Adaptado</p>
                                <p className="text-base">{formatYesNo(moduleData.recurso_nao_adaptado)}</p>
                              </div>
                              {moduleData.recurso_nao_adaptado === 'sim' && (
                                <div>
                                  <p className="text-sm font-medium text-muted-foreground mb-1">Qual Recurso?</p>
                                  <p className="text-base">{renderFieldValue(moduleData.recurso_nao_adaptado_qual)}</p>
                                </div>
                              )}
                              <div className="md:col-span-2">
                                <p className="text-sm font-medium text-muted-foreground mb-1">Tecnologias Assistivas Relevantes</p>
                                <p className="text-base">{formatText(moduleData.ta_relevantes)}</p>
                              </div>
                            </div>
                          </div>

                          {/* Atividades em Sala */}
                          <div>
                            <h4 className="font-semibold mb-3">Atividades em Sala</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Mesmas Atividades que os Colegas</p>
                                <p className="text-base">{formatYesNo(moduleData.mesmas_atividades)}</p>
                              </div>
                              {moduleData.mesmas_atividades === 'nao' && (
                                <div>
                                  <p className="text-sm font-medium text-muted-foreground mb-1">Motivo</p>
                                  <p className="text-base">{formatText(moduleData.motivo_diferente)}</p>
                                </div>
                              )}
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Onde Realizava</p>
                                <p className="text-base">{renderFieldValue(moduleData.onde_realizava)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Atividades Adaptadas</p>
                                <p className="text-base">{formatYesNo(moduleData.atividades_adaptadas)}</p>
                              </div>
                            </div>
                          </div>

                          {/* Comportamento e Interesses */}
                          <div>
                            <h4 className="font-semibold mb-3">Comportamento e Interesses</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Demonstrava Interesse</p>
                                <p className="text-base">{formatYesNo(moduleData.demonstrava_interesse)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Bom Relacionamento</p>
                                <p className="text-base">{formatYesNo(moduleData.bom_relacionamento)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Participava de Eventos</p>
                                <p className="text-base">{formatYesNo(moduleData.participava_eventos)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Compartilhava Espaços</p>
                                <p className="text-base">{formatYesNo(moduleData.compartilhava_espacos)}</p>
                              </div>
                              <div className="md:col-span-2">
                                <p className="text-sm font-medium text-muted-foreground mb-1">Interesses e Comportamento</p>
                                <p className="text-base">{formatText(moduleData.interesses_comportamento)}</p>
                              </div>
                            </div>
                          </div>

                          {/* Comunicação Detalhada */}
                          <div>
                            <h4 className="font-semibold mb-3">Comunicação</h4>
                            {moduleData.forma_comunicacao && moduleData.forma_comunicacao.length > 0 && (
                              <div className="mb-4">
                                <p className="text-sm font-medium text-muted-foreground mb-2">Formas de Comunicação</p>
                                <div className="flex flex-wrap gap-2">
                                  {moduleData.forma_comunicacao.map((forma: string, idx: number) => (
                                    <Badge key={idx} variant="secondary">{forma}</Badge>
                                  ))}
                                </div>
                              </div>
                            )}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Linguagem Receptiva</p>
                                <p className="text-base">{formatText(moduleData.linguagem_receptiva)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Linguagem Expressiva</p>
                                <p className="text-base">{formatText(moduleData.linguagem_expressiva)}</p>
                              </div>
                            </div>
                          </div>

                          {/* Adaptações em Avaliações */}
                          <div>
                            <h4 className="font-semibold mb-3">Avaliações</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Precisava de Prova Adaptada</p>
                                <p className="text-base">{formatYesNo(moduleData.precisava_prova_adaptada)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Adaptações Foram Feitas</p>
                                <p className="text-base">{formatYesNo(moduleData.adaptacoes_feitas)}</p>
                              </div>
                              {moduleData.adaptacoes_feitas === 'sim' && (
                                <div className="md:col-span-2">
                                  <p className="text-sm font-medium text-muted-foreground mb-1">Quais Adaptações?</p>
                                  <p className="text-base">{formatText(moduleData.adaptacoes_feitas_quais)}</p>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Relatórios e Envolvimento Familiar */}
                          <div>
                            <h4 className="font-semibold mb-3">Relatórios e Família</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Há Relatórios Anteriores</p>
                                <p className="text-base">{formatYesNo(moduleData.ha_relatorios_anteriores)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Envolvimento da Família</p>
                                <p className="text-base">{formatText(moduleData.envolvimento_familia)}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Informação Relevante</p>
                                <p className="text-base">{formatYesNo(moduleData.informacao_relevante)}</p>
                              </div>
                              {moduleData.informacao_relevante === 'sim' && (
                                <div>
                                  <p className="text-sm font-medium text-muted-foreground mb-1">Qual?</p>
                                  <p className="text-base">{formatText(moduleData.informacao_relevante_qual)}</p>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Observações Pedagógicas */}
                          <div>
                            <h4 className="font-semibold mb-3">Observações Pedagógicas</h4>
                            <div className="space-y-3">
                              <div>
                                <p className="text-sm font-medium text-muted-foreground mb-1">Observações Pedagógicas</p>
                                <p className="text-base whitespace-pre-wrap">{formatText(moduleData.observacoes_pedagogicas, 300)}</p>
                              </div>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                  <p className="text-sm font-medium text-muted-foreground mb-1">Data de Preenchimento</p>
                                  <p className="text-base">{formatDate(moduleData.data_preenchimento)}</p>
                                </div>
                                <div>
                                  <p className="text-sm font-medium text-muted-foreground mb-1">Responsável pelo Preenchimento</p>
                                  <p className="text-base">{renderFieldValue(moduleData.responsavel_preenchimento)}</p>
                                </div>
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
                      const data = getModuleData(6)?.module_data;
                      if (!data || Object.keys(data).length === 0) {
                        return <p className="text-sm text-muted-foreground p-4">Módulo não preenchido</p>;
                      }
                      
                      return (
                        <Accordion type="single" collapsible className="w-full">
                          {/* Desenvolvimento e Avanços */}
                          {(data.registrou_desenvolvimento || data.dificuldades_facilidades_professores) && (
                            <AccordionItem value="desenvolvimento">
                              <AccordionTrigger>
                                <div className="flex items-center">
                                  <TrendingUp className="h-4 w-4 mr-2" />
                                  Desenvolvimento e Avanços
                                </div>
                              </AccordionTrigger>
                              <AccordionContent>
                                <div className="space-y-3">
                                  {renderField("Registrou desenvolvimento", data.registrou_desenvolvimento)}
                                  {data.dificuldades_facilidades_professores && (
                                    <div className="space-y-1">
                                      <p className="text-sm font-medium text-muted-foreground">Dificuldades e facilidades observadas pelos professores</p>
                                      <p className="text-sm whitespace-pre-wrap">{data.dificuldades_facilidades_professores}</p>
                                    </div>
                                  )}
                                </div>
                              </AccordionContent>
                            </AccordionItem>
                          )}

                          {/* Tecnologia Assistiva */}
                          {(data.escola_dispunha_ta || data.teve_apoio_ta) && (
                            <AccordionItem value="tecnologia">
                              <AccordionTrigger>
                                <div className="flex items-center">
                                  <Accessibility className="h-4 w-4 mr-2" />
                                  Tecnologia Assistiva
                                  {getSectionBadge(data, ['escola_dispunha_ta', 'teve_apoio_ta', 'recurso_nao_adaptado'])}
                                </div>
                              </AccordionTrigger>
                              <AccordionContent>
                                <div className="grid grid-cols-2 gap-4">
                                  {renderField("Escola dispunha de TA", data.escola_dispunha_ta)}
                                  {renderField("Teve apoio de TA", data.teve_apoio_ta)}
                                  {renderField("Recurso não adaptado", data.recurso_nao_adaptado)}
                                  {renderField("Qual recurso não adaptado", data.recurso_nao_adaptado_qual)}
                                  {renderField("Tecnologias assistivas relevantes", data.ta_relevantes)}
                                </div>
                              </AccordionContent>
                            </AccordionItem>
                          )}

                          {/* Atividades em Sala */}
                          {(data.mesmas_atividades || data.atividades_adaptadas) && (
                            <AccordionItem value="atividades">
                              <AccordionTrigger>
                                <div className="flex items-center">
                                  <ClipboardList className="h-4 w-4 mr-2" />
                                  Atividades em Sala
                                  {getSectionBadge(data, ['mesmas_atividades', 'atividades_adaptadas'])}
                                </div>
                              </AccordionTrigger>
                              <AccordionContent>
                                <div className="grid grid-cols-2 gap-4">
                                  {renderField("Mesmas atividades que colegas", data.mesmas_atividades)}
                                  {renderField("Motivo diferente", data.motivo_diferente)}
                                  {renderField("Onde realizava", data.onde_realizava)}
                                  {renderField("Atividades adaptadas", data.atividades_adaptadas)}
                                </div>
                              </AccordionContent>
                            </AccordionItem>
                          )}

                          {/* Comportamento */}
                          {(data.demonstrava_interesse || data.bom_relacionamento) && (
                            <AccordionItem value="comportamento">
                              <AccordionTrigger>
                                <div className="flex items-center">
                                  <Heart className="h-4 w-4 mr-2" />
                                  Comportamento
                                  {getSectionBadge(data, ['demonstrava_interesse', 'bom_relacionamento', 'participava_eventos'])}
                                </div>
                              </AccordionTrigger>
                              <AccordionContent>
                                <div className="grid grid-cols-2 gap-4">
                                  {renderField("Demonstrava interesse", data.demonstrava_interesse)}
                                  {renderField("Bom relacionamento com colegas", data.bom_relacionamento)}
                                  {renderField("Participava de eventos", data.participava_eventos)}
                                  {renderField("Compartilhava espaços", data.compartilhava_espacos)}
                                  {renderField("Interesses e comportamento", data.interesses_comportamento)}
                                </div>
                              </AccordionContent>
                            </AccordionItem>
                          )}

                          {/* Comunicação */}
                          {(data.forma_comunicacao || data.linguagem_receptiva) && (
                            <AccordionItem value="comunicacao">
                              <AccordionTrigger>
                                <div className="flex items-center">
                                  <User className="h-4 w-4 mr-2" />
                                  Comunicação
                                  {getSectionBadge(data, ['forma_comunicacao', 'linguagem_receptiva', 'linguagem_expressiva'])}
                                </div>
                              </AccordionTrigger>
                              <AccordionContent>
                                <div className="grid grid-cols-2 gap-4">
                                  {renderField("Forma de comunicação", formatArray(data.forma_comunicacao))}
                                  {renderField("Linguagem receptiva", data.linguagem_receptiva)}
                                  {renderField("Linguagem expressiva", data.linguagem_expressiva)}
                                </div>
                              </AccordionContent>
                            </AccordionItem>
                          )}

                          {/* Avaliações */}
                          {(data.precisava_prova_adaptada || data.adaptacoes_feitas) && (
                            <AccordionItem value="avaliacoes">
                              <AccordionTrigger>
                                <div className="flex items-center">
                                  <FileText className="h-4 w-4 mr-2" />
                                  Avaliações
                                  {getSectionBadge(data, ['precisava_prova_adaptada', 'adaptacoes_feitas'])}
                                </div>
                              </AccordionTrigger>
                              <AccordionContent>
                                <div className="grid grid-cols-2 gap-4">
                                  {renderField("Precisava prova adaptada", data.precisava_prova_adaptada)}
                                  {renderField("Adaptações feitas", data.adaptacoes_feitas)}
                                  {renderField("Quais adaptações", data.adaptacoes_feitas_quais)}
                                </div>
                              </AccordionContent>
                            </AccordionItem>
                          )}

                          {/* Desempenho Acadêmico */}
                          {(data.disciplinas_desempenho || data.disciplinas_dificuldade) && (
                            <AccordionItem value="desempenho">
                              <AccordionTrigger>
                                <div className="flex items-center">
                                  <GraduationCap className="h-4 w-4 mr-2" />
                                  Desempenho Acadêmico
                                </div>
                              </AccordionTrigger>
                              <AccordionContent>
                                <div className="space-y-3">
                                  {data.disciplinas_desempenho && (
                                    <div className="space-y-1">
                                      <p className="text-sm font-medium text-muted-foreground">Disciplinas com melhor desempenho</p>
                                      <p className="text-sm whitespace-pre-wrap">{data.disciplinas_desempenho}</p>
                                    </div>
                                  )}
                                  {data.disciplinas_dificuldade && (
                                    <div className="space-y-1">
                                      <p className="text-sm font-medium text-muted-foreground">Disciplinas com dificuldade</p>
                                      <p className="text-sm whitespace-pre-wrap">{data.disciplinas_dificuldade}</p>
                                    </div>
                                  )}
                                </div>
                              </AccordionContent>
                            </AccordionItem>
                          )}

                          {/* Histórico Escolar */}
                          {data.historico_escolar && (
                            <AccordionItem value="historico">
                              <AccordionTrigger>
                                <div className="flex items-center">
                                  <FileText className="h-4 w-4 mr-2" />
                                  Histórico Escolar Detalhado
                                </div>
                              </AccordionTrigger>
                              <AccordionContent>
                                <div className="space-y-1">
                                  <p className="text-sm whitespace-pre-wrap">{data.historico_escolar}</p>
                                </div>
                              </AccordionContent>
                            </AccordionItem>
                          )}

                          {/* Relatórios e Família */}
                          {(data.ha_relatorios_anteriores || data.envolvimento_familia) && (
                            <AccordionItem value="relatorios">
                              <AccordionTrigger>
                                <div className="flex items-center">
                                  <FileText className="h-4 w-4 mr-2" />
                                  Relatórios e Família
                                </div>
                              </AccordionTrigger>
                              <AccordionContent>
                                <div className="space-y-3">
                                  <div className="grid grid-cols-2 gap-4">
                                    {renderField("Há relatórios anteriores", data.ha_relatorios_anteriores)}
                                    {renderField("Informação relevante", data.informacao_relevante)}
                                    {renderField("Responsável pelo preenchimento", data.responsavel_preenchimento)}
                                  </div>
                                  {data.envolvimento_familia && (
                                    <div className="space-y-1">
                                      <p className="text-sm font-medium text-muted-foreground">Envolvimento da família</p>
                                      <p className="text-sm whitespace-pre-wrap">{data.envolvimento_familia}</p>
                                    </div>
                                  )}
                                  {data.informacao_relevante_qual && (
                                    <div className="space-y-1">
                                      <p className="text-sm font-medium text-muted-foreground">Qual informação relevante</p>
                                      <p className="text-sm whitespace-pre-wrap">{data.informacao_relevante_qual}</p>
                                    </div>
                                  )}
                                </div>
                              </AccordionContent>
                            </AccordionItem>
                          )}
                        </Accordion>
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
                          {/* ✅ Só mostrar "Editar Módulos" para coordenadores ou admins */}
                          {(pei.coordinator_id === user?.id || isAdministracaoGeral || isSystemAdmin) && (
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => navigate(`/pei-modules/${pei.id}`)}
                            >
                              <Pencil className="h-4 w-4 mr-2" />
                              Editar Módulos
                            </Button>
                          )}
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
                  <PaginatedSearchableList
                    items={peas}
                    searchFields={(pea) => [
                      pea.pei_discipline?.discipline?.name || '',
                      pea.teacher?.name || '',
                      pea.pei_discipline?.pei?.course?.name || ''
                    ]}
                    renderItem={(pea) => (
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
                            <div>
                              <strong>Ano Letivo:</strong> {pea.pei_discipline?.pei?.school_year || 'N/A'} - {pea.pei_discipline?.pei?.school_semester || 'N/A'}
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
                              {(isAdministracaoGeral || pea.teacher_id === user?.id) && (
                                <Button 
                                  variant="outline" 
                                  size="sm"
                                  onClick={() => navigate(`/pea-modules/${pea.id}`)}
                                >
                                  <Pencil className="h-4 w-4 mr-2" />
                                  Editar
                                </Button>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )}
                    sortOptions={[
                      {
                        label: 'Disciplina (A-Z)',
                        value: 'discipline-asc',
                        sortFn: (a, b) => (a.pei_discipline?.discipline?.name || '').localeCompare(b.pei_discipline?.discipline?.name || '')
                      },
                      {
                        label: 'Professor (A-Z)',
                        value: 'teacher-asc',
                        sortFn: (a, b) => (a.teacher?.name || '').localeCompare(b.teacher?.name || '')
                      },
                      {
                        label: 'Status',
                        value: 'status',
                        sortFn: (a, b) => a.status.localeCompare(b.status)
                      }
                    ]}
                    itemsPerPage={10}
                    searchPlaceholder="Buscar por disciplina, professor ou curso..."
                    emptyMessage="Nenhum PEA encontrado para este PAEE"
                  />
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
                  <PaginatedSearchableList
                    items={rais}
                    searchFields={(rai) => [
                      rai.pea?.pei_discipline?.discipline?.name || '',
                      rai.pea?.teacher?.name || '',
                      rai.pea?.pei_discipline?.pei?.course?.name || ''
                    ]}
                    renderItem={(rai) => (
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
                          <div className="space-y-3">
                            <div>
                              <strong>Professor:</strong> {rai.pea?.teacher?.name || 'Não atribuído'}
                            </div>
                            <div>
                              <strong>Curso:</strong> {rai.pea?.pei_discipline?.pei?.course?.name || 'N/A'}
                            </div>
                            <div>
                              <strong>Ano Letivo:</strong> {rai.pea?.pei_discipline?.pei?.school_year || 'N/A'} - {rai.pea?.pei_discipline?.pei?.school_semester || 'N/A'}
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
                              {(isAdministracaoGeral || rai.pea?.teacher_id === user?.id) && (
                                <Button 
                                  variant="outline" 
                                  size="sm"
                                  onClick={() => navigate(`/rai-modules/${rai.id}`)}
                                >
                                  <Pencil className="h-4 w-4 mr-2" />
                                  Editar
                                </Button>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )}
                    sortOptions={[
                      {
                        label: 'Disciplina (A-Z)',
                        value: 'discipline-asc',
                        sortFn: (a, b) => (a.pea?.pei_discipline?.discipline?.name || '').localeCompare(b.pea?.pei_discipline?.discipline?.name || '')
                      },
                      {
                        label: 'Professor (A-Z)',
                        value: 'teacher-asc',
                        sortFn: (a, b) => (a.pea?.teacher?.name || '').localeCompare(b.pea?.teacher?.name || '')
                      },
                      {
                        label: 'Status',
                        value: 'status',
                        sortFn: (a, b) => a.status.localeCompare(b.status)
                      }
                    ]}
                    itemsPerPage={10}
                    searchPlaceholder="Buscar por disciplina, professor ou curso..."
                    emptyMessage="Nenhum RAI encontrado para este PAEE"
                  />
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
