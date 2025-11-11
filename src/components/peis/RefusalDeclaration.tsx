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

    const declarationText = `Declaro, para os devidos fins, que eu, ${refusalData.nome_autorizador}, CPF nº ${refusalData.cpf_autorizador}, na condição de pessoa com necessidades específicas ou responsável legal, estou ciente do direito ao apoio, às adaptações curriculares, à elaboração de um Plano Educacional Individualizado (PEI) e demais procedimentos previstos no Regulamento da CLAI e na Resolução AR 57/2023. Declaro, outrossim, que me recuso a receber as adaptações curriculares e um Plano Educacional Individualizado.`;
    const lines1 = doc.splitTextToSize(declarationText, maxWidth);
    doc.text(lines1, margin, yPosition, { align: 'justify' });
    yPosition += lines1.length * 7 + 20;

    // Local e data
    const date = new Date(refusalData.data_recusa);
    const day = date.getDate();
    const monthName = date.toLocaleDateString('pt-BR', { month: 'long' });
    const year = date.getFullYear();
    doc.text(`${refusalData.grupo_cidade}, ${day} de ${monthName} de ${year}.`, margin, yPosition);
    yPosition += 30;

    // Assinatura
    doc.text('_________________________________________', margin, yPosition);
    yPosition += 7;
    doc.text(refusalData.nome_autorizador, margin, yPosition);
    yPosition += 7;
    doc.text(`CPF: ${refusalData.cpf_autorizador}`, margin, yPosition);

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
              Declaro, para os devidos fins, que eu, <strong>{refusalData.nome_autorizador}</strong>, 
              CPF nº <strong>{refusalData.cpf_autorizador}</strong>, na condição de pessoa com necessidades 
              específicas ou responsável legal, estou ciente do direito ao apoio, às adaptações curriculares, 
              à elaboração de um Plano Educacional Individualizado (PEI) e demais procedimentos previstos no 
              Regulamento da CLAI e na Resolução AR 57/2023. Declaro, outrossim, que me recuso a receber as 
              adaptações curriculares e um Plano Educacional Individualizado.
            </p>

            <p className="mt-6">
              {refusalData.grupo_cidade}, {new Date(refusalData.data_recusa).getDate()} de{' '}
              {new Date(refusalData.data_recusa).toLocaleDateString('pt-BR', { month: 'long' })} de{' '}
              {new Date(refusalData.data_recusa).getFullYear()}.
            </p>

            <div className="mt-8 border-t pt-4">
              <p className="mb-1">_________________________________________</p>
              <p className="text-sm font-medium">{refusalData.nome_autorizador}</p>
              <p className="text-sm text-muted-foreground">CPF: {refusalData.cpf_autorizador}</p>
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
