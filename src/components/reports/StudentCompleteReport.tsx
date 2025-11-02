import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { FileText, Download } from 'lucide-react';
import { usePAEEs } from '@/hooks/usePAEEs';
import { useReports } from '@/hooks/useReports';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { exportStudentCompleteReportToPDF } from '@/utils/pdfExport';

export function StudentCompleteReport() {
  const [selectedPaeeId, setSelectedPaeeId] = useState<string>('');
  const { paees } = usePAEEs();
  const { fetchStudentCompleteReport, loading } = useReports();
  const { toast } = useToast();

  const handleGenerateReport = async () => {
    if (!selectedPaeeId) {
      toast({
        variant: "destructive",
        title: "Selecione um estudante",
        description: "Por favor, selecione um estudante para gerar o relatório."
      });
      return;
    }

    const data = await fetchStudentCompleteReport(selectedPaeeId);
    if (data) {
      try {
        await exportStudentCompleteReportToPDF(data);
        toast({
          title: "PDF gerado com sucesso!",
          description: "O relatório completo do estudante foi baixado."
        });
      } catch (error: any) {
        toast({
          variant: "destructive",
          title: "Erro ao gerar PDF",
          description: error.message
        });
      }
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          Relatório Completo do Estudante
        </CardTitle>
        <CardDescription>
          Histórico completo de PAEEs, PEIs, PEAs e RAIs de um estudante
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Selecionar Estudante</label>
          <Select value={selectedPaeeId} onValueChange={setSelectedPaeeId}>
            <SelectTrigger>
              <SelectValue placeholder="Escolha um estudante..." />
            </SelectTrigger>
            <SelectContent>
              {paees.map((paee) => (
                <SelectItem key={paee.id} value={paee.id}>
                  {paee.student?.name || 'Nome não disponível'} - {paee.student?.identifier}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Button 
          onClick={handleGenerateReport} 
          disabled={loading || !selectedPaeeId}
          className="w-full"
        >
          <Download className="h-4 w-4 mr-2" />
          {loading ? 'Gerando...' : 'Gerar Relatório'}
        </Button>
      </CardContent>
    </Card>
  );
}
