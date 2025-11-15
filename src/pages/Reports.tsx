
import React, { useState, useEffect } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { FileDown, Download, BarChart3, History, Eye, Info } from 'lucide-react';
import { StudentDocumentSelector } from '@/components/reports/StudentDocumentSelector';
import { useToast } from '@/hooks/use-toast';
import { usePAEEs } from '@/hooks/usePAEEs';
import { usePEIs } from '@/hooks/usePEIs';
import { usePEAs } from '@/hooks/usePEAs';
import { supabase } from '@/integrations/supabase/client';
import { exportPAEEToPDF, exportPEIToPDF, exportPEAToPDF, exportRAIToPDF } from '@/utils/pdfExport';
import { StatisticsOverview } from '@/components/reports/StatisticsOverview';
import { AuditLogViewer } from '@/components/audit/AuditLogViewer';
import { PDFPreviewDialog } from '@/components/reports/PDFPreviewDialog';
import { DisciplineRemovalHistory } from '@/components/peis/DisciplineRemovalHistory';
import jsPDF from 'jspdf';
import { useSearchParams } from 'react-router-dom';
import { LoadingWithProgress } from '@/components/ui/loading-with-progress';

const Reports: React.FC = () => {
  const [searchParams] = useSearchParams();
  const defaultTab = searchParams.get('tab') || 'export';
  
  const [reportType, setReportType] = useState<'paees' | 'peis' | 'peas' | 'rais'>('paees');
  const [selectedId, setSelectedId] = useState<string>('');
  const [documentData, setDocumentData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [raisData, setRaisData] = useState<any[]>([]);
  const [loadingRais, setLoadingRais] = useState(false);
  const [userType, setUserType] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const { toast } = useToast();
  
  const { paees } = usePAEEs();
  const { peis } = usePEIs();
  const { peas } = usePEAs();

  // Buscar tipo do usuário
  useEffect(() => {
    const fetchUserType = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user?.email) return;
      
      const { data } = await supabase
        .from('users')
        .select('type')
        .eq('email', user.email)
        .single();
      
      setUserType(data?.type || null);
    };
    
    fetchUserType();
  }, []);

  useEffect(() => {
    setSelectedId('');
    setDocumentData(null);
  }, [reportType]);

  useEffect(() => {
    if (reportType === 'rais' && raisData.length === 0 && !loadingRais) {
      loadRais();
    }
  }, [reportType]);

  const loadRais = async () => {
    if (raisData.length > 0) {
      console.log('📦 RAIs já carregados no Reports');
      return;
    }
    
    console.log('🔄 Carregando RAIs para Reports via RPC otimizada...');
    setLoadingRais(true);
    
    try {
      // Usar RPC otimizada - bypassa RLS e evita timeouts
      const { data, error } = await supabase.rpc('get_all_rais_for_export');
      
      if (error) throw error;
      
      // Mapear para formato esperado pelo componente
      const mappedData = data?.map((row: any) => ({
        id: row.rai_id,
        status: row.rai_status,
        pea: {
          id: row.pea_id,
          pei_discipline: {
            discipline: { name: row.discipline_name },
            pei: {
              paee: {
                id: row.student_id,
                student_id: row.student_id,
                student: {
                  id: row.student_id,
                  name: row.student_name,
                  identifier: row.student_identifier
                }
              }
            }
          }
        }
      })) || [];
      
      console.log(`✅ ${mappedData.length} RAIs carregados para Reports`);
      setRaisData(mappedData);
    } catch (error: any) {
      console.error('❌ Erro ao carregar RAIs:', error);
      toast({
        variant: "destructive",
        title: "Erro ao carregar RAIs",
        description: error.message
      });
      setRaisData([]);
    } finally {
      setLoadingRais(false);
    }
  };

  if (loadingRais) {
    return <LoadingWithProgress message="Carregando relatórios" />;
  }

  const fetchDocumentData = async () => {
    if (!selectedId) return;
    
    setLoading(true);
    try {
      let data;
      
      switch (reportType) {
        case 'paees':
          // OTIMIZADO: SELECT específico ao invés de *
          const { data: paeeData } = await supabase
            .from('paees')
            .select(`
              id, group_id, student_id, status, created_at, updated_at, created_by,
              student:users!paees_student_id_fkey(id, name, identifier),
              creator:users!paees_created_by_fkey(id, name, email),
              modules:paee_modules(id, module_number, module_data, completed)
            `)
            .eq('id', selectedId)
            .single();
          data = paeeData;
          break;
          
        case 'peis':
          // OTIMIZADO: SELECT específico ao invés de *
          const { data: peiData, error: peiError } = await supabase
            .from('peis')
            .select(`
              id, paee_id, coordinator_id, school_year, school_semester, course_id, status, turno, created_at, updated_at, created_by,
              creator:users!peis_created_by_fkey(id, name, email),
              paee:paees(
                id, student_id,
                student:users!paees_student_id_fkey(id, name)
              ),
              course:courses(id, name),
              course_period:course_periods!peis_course_period_id_fkey(
                id, period_number, period_type
              ),
              modules:pei_modules(id, module_number, module_data, completed),
              disciplines:pei_disciplines(
                id, needs_adaptation, justification,
                discipline:disciplines(id, name)
              )
            `)
            .eq('id', selectedId)
            .maybeSingle();
          
          if (peiError) throw peiError;
          if (!peiData) {
            toast({
              variant: 'destructive',
              title: 'PEI não encontrado',
              description: 'O PEI selecionado não foi encontrado'
            });
            setLoading(false);
            return;
          }
          
          // Buscar identifier do estudante de user_bonds
          if (peiData && peiData.paee?.student_id) {
            const { data: bondData } = await supabase
              .from('user_bonds')
              .select('identifier')
              .eq('user_id', peiData.paee.student_id)
              .eq('type', 'Estudante')
              .eq('active', true)
              .maybeSingle();
            
            if (bondData && peiData.paee.student) {
              (peiData.paee.student as any).identifier = bondData.identifier;
            }
          }
          
          data = peiData;
          break;
          
        case 'peas':
          // OTIMIZADO: SELECT específico ao invés de *
          const { data: peaData, error: peaError } = await supabase
            .from('peas')
            .select(`
              id, pei_discipline_id, teacher_id, status, prazo_conclusao, created_at, updated_at, created_by,
              creator:users!peas_created_by_fkey(id, name, email),
              teacher:users!peas_teacher_id_fkey(id, name, email),
              pei_discipline:pei_disciplines(
                id, needs_adaptation,
                discipline:disciplines(id, name),
                pei:peis!pei_disciplines_pei_id_fkey(
                  id, school_year, school_semester,
                  paee:paees(
                    id, student_id,
                    student:users!paees_student_id_fkey(id, name)
                  )
                )
              ),
              modules:pea_modules(id, module_number, module_data, completed)
            `)
            .eq('id', selectedId)
            .maybeSingle();
          
          if (peaError) throw peaError;
          if (!peaData) {
            toast({
              variant: 'destructive',
              title: 'PEA não encontrado',
              description: 'O PEA selecionado não foi encontrado'
            });
            setLoading(false);
            return;
          }
          
          // Buscar identifier do estudante de user_bonds
          if (peaData && peaData.pei_discipline?.pei?.paee?.student_id) {
            const { data: bondData } = await supabase
              .from('user_bonds')
              .select('identifier')
              .eq('user_id', peaData.pei_discipline.pei.paee.student_id)
              .eq('type', 'Estudante')
              .eq('active', true)
              .maybeSingle();
            
            if (bondData && peaData.pei_discipline.pei.paee.student) {
              (peaData.pei_discipline.pei.paee.student as any).identifier = bondData.identifier;
            }
          }
          
          data = peaData;
          break;
          
        case 'rais':
          // Usar RPC otimizada para buscar RAI - evita timeout
          console.log('🔍 [DEBUG] Buscando RAI via RPC:', selectedId);
          
          const { data: rpcData, error: rpcError } = await supabase
            .rpc('get_rai_for_export', { p_rai_id: selectedId });
          
          console.log('📦 [DEBUG] RPC Response:', { rpcData, rpcError });
          
          if (rpcError) {
            console.error('❌ [DEBUG] RPC Error:', rpcError);
            throw rpcError;
          }
          
          if (!rpcData || rpcData.length === 0) {
            console.warn('⚠️ [DEBUG] RAI não encontrado ou sem permissão');
            toast({
              variant: 'destructive',
              title: 'Acesso negado',
              description: 'Você não tem permissão para visualizar este RAI ou ele não existe.'
            });
            setLoading(false);
            return;
          }
          
          console.log('✅ [DEBUG] RAI carregado com sucesso');
          
          // Buscar módulos do RAI separadamente
          const { data: modulesData, error: modulesError } = await supabase
            .from('rai_modules')
            .select('id, module_number, module_data, completed')
            .eq('rai_id', selectedId)
            .order('module_number');
          
          if (modulesError) throw modulesError;
          
          // Mapear dados do RPC para formato esperado pelo exportRAIToPDF
        const row = rpcData[0];
        data = {
          id: row.rai_id,
          status: row.rai_status,
          prazo_conclusao: row.rai_prazo_conclusao,
          created_at: row.rai_created_at,
          pea: {
              id: row.pea_id,
              teacher_id: row.teacher_id,
              teacher: {
                id: row.teacher_id,
                name: row.teacher_name,
                email: row.teacher_email
              },
              pei_discipline: {
                id: row.discipline_id,
                discipline: {
                  id: row.discipline_id,
                  name: row.discipline_name
                },
                pei: {
                  id: row.pei_id,
                  school_year: row.school_year,
                  school_semester: row.school_semester,
                  paee: {
                    id: row.student_id,
                    student: {
                      id: row.student_id,
                      name: row.student_name,
                      identifier: row.student_identifier
                    }
                  }
                }
              }
            },
            modules: modulesData || []
          };
          break;
      }
      
      setDocumentData(data);
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Erro ao carregar dados',
        description: error.message
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedId) {
      fetchDocumentData();
    }
  }, [selectedId]);

  const generatePDFPreview = async (): Promise<jsPDF> => {
    if (!documentData) {
      throw new Error('Nenhum documento selecionado');
    }
    
    let doc: jsPDF;
    
    switch (reportType) {
      case 'paees':
        doc = exportPAEEToPDF(documentData, true);
        break;
      case 'peis':
        doc = await exportPEIToPDF(documentData, true);
        break;
      case 'peas':
        doc = exportPEAToPDF(documentData, true);
        break;
      case 'rais':
        doc = exportRAIToPDF(documentData, true);
        break;
      default:
        throw new Error('Tipo de documento inválido');
    }
    
    return doc;
  };

  const handleExportPDF = async () => {
    if (!documentData) {
      toast({
        variant: 'destructive',
        title: 'Nenhum documento selecionado',
        description: 'Selecione um documento para exportar'
      });
      return;
    }
    
    try {
      const doc = await generatePDFPreview();
      
      const filename = `${reportType.toUpperCase()}_${
        documentData.student?.name || 
        documentData.paee?.student?.name || 
        documentData.pea?.pei_discipline?.pei?.paee?.student?.name || 
        'documento'
      }_${Date.now()}.pdf`;
      
      doc.save(filename);
      
      setShowPreview(false);
      
      toast({
        title: 'PDF exportado',
        description: 'O documento foi exportado com sucesso'
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Erro ao exportar',
        description: error.message
      });
    }
  };

  const getDocumentList = () => {
    switch (reportType) {
      case 'paees':
        return paees;
      case 'peis':
        return peis;
      case 'peas':
        return peas;
      case 'rais':
        return raisData;
      default:
        return [];
    }
  };

  const getDocumentLabel = (doc: any) => {
    switch (reportType) {
      case 'paees':
        return `${doc.student?.name || 'N/A'} - ${doc.status}`;
      case 'peis':
        return `${doc.paee?.student?.name || 'N/A'} - ${doc.school_semester}`;
      case 'peas':
        return `${doc.pei_discipline?.discipline?.name || 'N/A'} - ${doc.teacher?.name || 'N/A'}`;
      case 'rais':
        return `${doc.pea?.pei_discipline?.discipline?.name || 'N/A'} - ${doc.status}`;
      default:
        return 'N/A';
    }
  };

  // Verificar se pode ver estatísticas
  const canViewStats = userType && !['Estudante', 'Responsável'].includes(userType);

  return (
    <MainLayout>
      <div className="space-y-6 py-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Relatórios</h1>
          <p className="text-muted-foreground">
            Exporte documentos, visualize estatísticas e acesse o histórico de auditoria
          </p>
        </div>

        <Tabs defaultValue={defaultTab} className="space-y-6">
          <TabsList className={`grid w-full ${canViewStats ? 'grid-cols-4' : 'grid-cols-3'}`}>
            <TabsTrigger value="export">
              <FileDown className="h-4 w-4 mr-2" />
              Exportar Documentos
            </TabsTrigger>
            
            {canViewStats && (
              <TabsTrigger value="stats">
                <BarChart3 className="h-4 w-4 mr-2" />
                Relatórios Estatísticos
              </TabsTrigger>
            )}
            
            <TabsTrigger value="audit">
              <History className="h-4 w-4 mr-2" />
              Auditoria
            </TabsTrigger>

            {canViewStats && (
              <TabsTrigger value="historico">
                <History className="h-4 w-4 mr-2" />
                Histórico de Remoções
              </TabsTrigger>
            )}
          </TabsList>

          <TabsContent value="export" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Exportar PDF</CardTitle>
                <CardDescription>
                  Visualize o PDF antes de exportar ou exporte diretamente
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {getDocumentList().length === 0 && !loading && (
                  <div className="bg-muted/50 border border-border rounded-lg p-6 text-center">
                    <Info className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">
                      Nenhum documento encontrado. Verifique se você tem permissão para acessar {reportType.toUpperCase()} ou entre em contato com o administrador.
                    </p>
                  </div>
                )}
                
                <div className="flex justify-end gap-2">
                  <Button
                    onClick={() => setShowPreview(true)}
                    disabled={!documentData || loading}
                    variant="outline"
                  >
                    <Eye className="mr-2 h-4 w-4" />
                    Visualizar PDF
                  </Button>
                  
                  <Button
                    onClick={handleExportPDF}
                    disabled={!documentData || loading}
                  >
                    <Download className="mr-2 h-4 w-4" />
                    Exportar PDF
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Selecionar Estudante</CardTitle>
                <CardDescription>
                  Escolha o tipo de documento do estudante que deseja exportar
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="document-type">Tipo de Documento</Label>
                  <Select value={reportType} onValueChange={(value: any) => setReportType(value)}>
                    <SelectTrigger id="document-type">
                      <SelectValue placeholder="Selecione o tipo" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="paees">PAEE - Plano de Atendimento Educacional Especializado</SelectItem>
                      <SelectItem value="peis">PEI - Plano Educacional Individualizado</SelectItem>
                      <SelectItem value="peas">PEA - Plano de Ensino Adaptado</SelectItem>
                      <SelectItem value="rais">RAI - Relatório de Acompanhamento Individualizado</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="document-select">Selecionar Estudante</Label>
                  <StudentDocumentSelector
                    documents={getDocumentList()}
                    reportType={reportType}
                    selectedId={selectedId}
                    onSelect={setSelectedId}
                    getDocumentLabel={getDocumentLabel}
                  />
                </div>
              </CardContent>
            </Card>

            {documentData && (
              <Card>
                <CardHeader>
                  <CardTitle>Pré-visualização do Documento</CardTitle>
                  <CardDescription>
                    Dados que serão incluídos na exportação
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="border rounded-md p-4">
                      <h3 className="font-semibold mb-2">Informações Básicas</h3>
                      <div className="space-y-1 text-sm">
                        {reportType === 'paees' && (
                          <>
                            <p><strong>Estudante:</strong> {documentData.student?.name}</p>
                            <p><strong>Identificador:</strong> {documentData.student?.identifier}</p>
                            <p><strong>Status:</strong> {documentData.status}</p>
                            <p><strong>Módulos preenchidos:</strong> {documentData.modules?.length || 0}</p>
                          </>
                        )}
                        
                        {reportType === 'peis' && (
                          <>
                            <p><strong>Estudante:</strong> {documentData.paee?.student?.name}</p>
                            <p><strong>Curso:</strong> {documentData.course?.name || 'N/A'}</p>
                            <p><strong>Período:</strong> {documentData.course_period 
                              ? `${documentData.course_period.period_number}º ${documentData.course_period.period_type === 'year' ? 'Ano' : 'Período'}` 
                              : documentData.school_semester || 'N/A'}</p>
                            <p><strong>Ano Letivo:</strong> {documentData.school_year}</p>
                            <p><strong>Turno:</strong> {documentData.turno || 'N/A'}</p>
                            <p><strong>Status:</strong> {documentData.status}</p>
                            <p><strong>Módulos preenchidos:</strong> {documentData.modules?.length || 0}</p>
                            <p><strong>Disciplinas:</strong> {documentData.disciplines?.length || 0}</p>
                          </>
                        )}
                        
                        {reportType === 'peas' && (
                          <>
                            <p><strong>Disciplina:</strong> {documentData.pei_discipline?.discipline?.name}</p>
                            <p><strong>Docente:</strong> {documentData.teacher?.name}</p>
                            <p><strong>Estudante:</strong> {documentData.pei_discipline?.pei?.paee?.student?.name}</p>
                            <p><strong>Status:</strong> {documentData.status}</p>
                            <p><strong>Módulos preenchidos:</strong> {documentData.modules?.length || 0}</p>
                          </>
                        )}
                        
                        {reportType === 'rais' && (
                          <>
                            <p><strong>Disciplina:</strong> {documentData.pea?.pei_discipline?.discipline?.name}</p>
                            <p><strong>Docente:</strong> {documentData.pea?.teacher?.name}</p>
                            <p><strong>Estudante:</strong> {documentData.pea?.pei_discipline?.pei?.paee?.student?.name}</p>
                            <p><strong>Status:</strong> {documentData.status}</p>
                            <p><strong>Módulos preenchidos:</strong> {documentData.modules?.length || 0}</p>
                          </>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between p-4 bg-muted rounded-md">
                      <div>
                        <p className="font-medium">Pronto para exportar</p>
                        <p className="text-sm text-muted-foreground">
                          Clique no botão "Exportar para PDF" para gerar o documento
                        </p>
                      </div>
                      <FileDown className="h-8 w-8 text-muted-foreground" />
                    </div>
                  </div>
                </CardContent>
            </Card>
          )}
        </TabsContent>

        {canViewStats && (
          <TabsContent value="stats" className="space-y-6">
            <StatisticsOverview />
          </TabsContent>
        )}

        <TabsContent value="audit">
          <AuditLogViewer />
        </TabsContent>

        {canViewStats && (
          <TabsContent value="historico">
            <DisciplineRemovalHistory />
          </TabsContent>
        )}
        </Tabs>
      </div>

      {documentData && (
        <PDFPreviewDialog
          open={showPreview}
          onOpenChange={setShowPreview}
          onConfirmExport={handleExportPDF}
          generatePreview={generatePDFPreview}
          documentType={reportType.toUpperCase()}
        />
      )}
    </MainLayout>
  );
};

export default Reports;
