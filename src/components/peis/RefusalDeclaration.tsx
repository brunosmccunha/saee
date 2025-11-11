import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { FileText } from 'lucide-react';
import jsPDF from 'jspdf';

interface RefusalDeclarationProps {
  paeeId: string;
  studentName: string;
  refusalData: {
    nome_autorizador: string;
    cpf_autorizador: string;
    grupo_cidade: string;
    data_recusa: string;
    assinatura: string;
  };
}

export const RefusalDeclaration: React.FC<RefusalDeclarationProps> = ({
  paeeId,
  studentName,
  refusalData,
}) => {
  const formatDateBR = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  };

  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 20;
    const maxWidth = pageWidth - 2 * margin;
    let yPosition = 30;

    // Título
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    const title = 'DECLARAÇÃO DE RECUSA DE ADAPTAÇÕES CURRICULARES E ELABORAÇÃO DO PLANO EDUCACIONAL INDIVIDUALIZADO';
    const titleLines = doc.splitTextToSize(title, maxWidth);
    doc.text(titleLines, pageWidth / 2, yPosition, { align: 'center' });
    yPosition += titleLines.length * 7 + 10;

    // Corpo do texto
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');

    const paragraph1 = `Eu, ${refusalData.nome_autorizador}, portador(a) do CPF ${refusalData.cpf_autorizador}, declaro que NÃO AUTORIZO a realização de adaptações curriculares e a elaboração do Plano Educacional Individualizado (PEI) para o(a) estudante ${studentName}.`;
    const lines1 = doc.splitTextToSize(paragraph1, maxWidth);
    doc.text(lines1, margin, yPosition, { align: 'justify' });
    yPosition += lines1.length * 7 + 10;

    const paragraph2 = 'Estou ciente de que esta decisão pode impactar o acompanhamento pedagógico individualizado do(a) estudante.';
    const lines2 = doc.splitTextToSize(paragraph2, maxWidth);
    doc.text(lines2, margin, yPosition, { align: 'justify' });
    yPosition += lines2.length * 7 + 20;

    // Local e data
    doc.text(`${refusalData.grupo_cidade}, ${formatDateBR(refusalData.data_recusa)}`, margin, yPosition);
    yPosition += 30;

    // Assinatura
    doc.text('_________________________________________', margin, yPosition);
    yPosition += 7;
    doc.text(refusalData.nome_autorizador, margin, yPosition);
    yPosition += 7;
    doc.text(`CPF: ${refusalData.cpf_autorizador}`, margin, yPosition);
    yPosition += 7;
    doc.text(`Assinatura: ${refusalData.assinatura}`, margin, yPosition);

    // Salvar PDF
    doc.save(`Declaracao_Recusa_PEI_${studentName.replace(/\s+/g, '_')}.pdf`);
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <FileText className="h-4 w-4" />
          Visualizar Declaração de Recusa
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Declaração de Recusa</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 p-6 print:p-0" id="declaration-content">
          <h1 className="text-xl font-bold text-center">
            DECLARAÇÃO DE RECUSA DE ADAPTAÇÕES CURRICULARES E ELABORAÇÃO DO
            PLANO EDUCACIONAL INDIVIDUALIZADO
          </h1>

          <div className="space-y-4 text-justify">
            <p>
              Eu, <strong>{refusalData.nome_autorizador}</strong>, portador(a) do CPF{' '}
              <strong>{refusalData.cpf_autorizador}</strong>, declaro que{' '}
              <strong>NÃO AUTORIZO</strong> a realização de adaptações curriculares e a
              elaboração do Plano Educacional Individualizado (PEI) para o(a) estudante{' '}
              <strong>{studentName}</strong>.
            </p>

            <p>
              Estou ciente de que esta decisão pode impactar o acompanhamento pedagógico
              individualizado do(a) estudante.
            </p>

            <p className="mt-6">
              {refusalData.grupo_cidade}, {formatDateBR(refusalData.data_recusa)}
            </p>

            <div className="mt-8 border-t pt-4">
              <p className="mb-1">_________________________________________</p>
              <p className="text-sm font-medium">{refusalData.nome_autorizador}</p>
              <p className="text-sm text-muted-foreground">CPF: {refusalData.cpf_autorizador}</p>
              <p className="text-sm text-muted-foreground">
                Assinatura: {refusalData.assinatura}
              </p>
            </div>
          </div>
        </div>

        <DialogFooter className="print:hidden gap-2">
          <Button variant="outline" onClick={() => window.print()}>
            Imprimir
          </Button>
          <Button onClick={handleDownloadPDF}>Download PDF</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
