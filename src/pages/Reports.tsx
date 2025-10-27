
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
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Label } from '@/components/ui/label';
import { FileDown, Download } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { usePAEEs } from '@/hooks/usePAEEs';
import { usePEIs } from '@/hooks/usePEIs';
import { usePEAs } from '@/hooks/usePEAs';
import { useRAIs } from '@/hooks/useRAIs';
import { supabase } from '@/integrations/supabase/client';
import { exportPAEEToPDF, exportPEIToPDF, exportPEAToPDF, exportRAIToPDF } from '@/utils/pdfExport';

const Reports: React.FC = () => {
  const [reportType, setReportType] = useState<'paees' | 'peis' | 'peas' | 'rais'>('paees');
  const [selectedId, setSelectedId] = useState<string>('');
  const [documentData, setDocumentData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  
  const { paees } = usePAEEs();
  const { peis } = usePEIs();
  const { peas } = usePEAs();
  const { rais } = useRAIs();

  useEffect(() => {
    setSelectedId('');
    setDocumentData(null);
  }, [reportType]);

  const fetchDocumentData = async () => {
    if (!selectedId) return;
    
    setLoading(true);
    try {
      let data;
      
      switch (reportType) {
        case 'paees':
          const { data: paeeData } = await supabase
            .from('paees')
            .select(`
              *,
              student:users!paees_student_id_fkey(id, name, identifier),
              modules:paee_modules(*)
            `)
            .eq('id', selectedId)
            .single();
          data = paeeData;
          break;
          
        case 'peis':
          const { data: peiData } = await supabase
            .from('peis')
            .select(`
              *,
              paee:paees(
                student:users!paees_student_id_fkey(id, name, identifier)
              ),
              course_period:course_periods(
                period_number,
                period_type,
                course:courses(name)
              ),
              modules:pei_modules(*),
              disciplines:pei_disciplines(
                *,
                discipline:disciplines(name)
              )
            `)
            .eq('id', selectedId)
            .single();
          data = peiData;
          break;
          
        case 'peas':
          const { data: peaData } = await supabase
            .from('peas')
            .select(`
              *,
              teacher:users!peas_teacher_id_fkey(id, name, email),
              pei_discipline:pei_disciplines(
                *,
                discipline:disciplines(name),
                pei:peis(
                  *,
                  paee:paees(
                    student:users!paees_student_id_fkey(id, name, identifier)
                  )
                )
              ),
              modules:pea_modules(*)
            `)
            .eq('id', selectedId)
            .single();
          data = peaData;
          break;
          
        case 'rais':
          const { data: raiData } = await supabase
            .from('rais')
            .select(`
              *,
              pea:peas(
                *,
                teacher:users!peas_teacher_id_fkey(id, name, email),
                pei_discipline:pei_disciplines(
                  *,
                  discipline:disciplines(name),
                  pei:peis(
                    *,
                    paee:paees(
                      student:users!paees_student_id_fkey(id, name, identifier)
                    )
                  )
                )
              ),
              modules:rai_modules(*)
            `)
            .eq('id', selectedId)
            .single();
          data = raiData;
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
      switch (reportType) {
        case 'paees':
          await exportPAEEToPDF(documentData);
          break;
        case 'peis':
          await exportPEIToPDF(documentData);
          break;
        case 'peas':
          await exportPEAToPDF(documentData);
          break;
        case 'rais':
          await exportRAIToPDF(documentData);
          break;
      }
      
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
        return rais;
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

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Relatórios e Exportações</h1>
            <p className="text-muted-foreground">
              Exporte documentos PAEE, PEI, PEA e RAI para PDF com todos os campos preenchidos.
            </p>
          </div>
          <Button
            onClick={handleExportPDF}
            disabled={!documentData || loading}
          >
            <Download className="mr-2 h-4 w-4" />
            Exportar para PDF
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Selecionar Documento</CardTitle>
            <CardDescription>
              Escolha o tipo de documento e selecione qual deseja exportar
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
                  <SelectItem value="rais">RAI - Relatório de Avaliação Individual</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="document-select">Selecionar Documento</Label>
              <Select value={selectedId} onValueChange={setSelectedId}>
                <SelectTrigger id="document-select">
                  <SelectValue placeholder="Selecione um documento" />
                </SelectTrigger>
                <SelectContent>
                  {getDocumentList().map((doc: any) => (
                    <SelectItem key={doc.id} value={doc.id}>
                      {getDocumentLabel(doc)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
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
                        <p><strong>Curso:</strong> {documentData.course_period?.course?.name}</p>
                        <p><strong>Período:</strong> {documentData.course_period?.period_number}º {documentData.course_period?.period_type === 'year' ? 'Ano' : 'Período'}</p>
                        <p><strong>Ano Letivo:</strong> {documentData.school_year}</p>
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
      </div>
    </MainLayout>
  );
};

export default Reports;
