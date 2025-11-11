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
import { addProfessionalHeader, addFooter } from '@/utils/pdfStyles';
import { formatInTimeZone } from 'date-fns-tz';
import { ptBR } from 'date-fns/locale';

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

const BRAZIL_TIMEZONE = 'America/Sao_Paulo';

const formatRefusalDate = (dateString: string) => {
  // Adiciona horário meio-dia para evitar problemas de timezone
  const dateWithTime = dateString.includes('T') ? dateString : `${dateString}T12:00:00`;
  const date = new Date(dateWithTime);
  
  return {
    day: formatInTimeZone(date, BRAZIL_TIMEZONE, 'd', { locale: ptBR }),
    month: formatInTimeZone(date, BRAZIL_TIMEZONE, 'MMMM', { locale: ptBR }),
    year: formatInTimeZone(date, BRAZIL_TIMEZONE, 'yyyy', { locale: ptBR })
  };
};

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
    const margin = 14;
    const maxWidth = 182;
    let yPosition = 40;

    // Header profissional
    addProfessionalHeader(
      doc,
      'DOCUMENTO OFICIAL',
      'DECLARAÇÃO DE RECUSA DE ADAPTAÇÕES CURRICULARES',
      'E ELABORAÇÃO DO PLANO EDUCACIONAL INDIVIDUALIZADO'
    );

    // Espaçamento após header
    yPosition = 45;

    // Título completo centralizado
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    const titleText = 'DECLARAÇÃO DE RECUSA DE ADAPTAÇÕES CURRICULARES E ELABORAÇÃO DO PLANO EDUCACIONAL INDIVIDUALIZADO';
    const titleLines = doc.splitTextToSize(titleText, maxWidth);
    titleLines.forEach((line: string) => {
      doc.text(line, 105, yPosition, { align: 'center' });
      yPosition += 6;
    });
    
    yPosition += 10;

    // Corpo da declaração
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    const declarationText = `Declaro, para os devidos fins, que eu, ${refusalData.nome_autorizador}, CPF nº ${refusalData.cpf_autorizador}, na condição de pessoa com necessidades específicas ou responsável legal, estou ciente do direito ao apoio, às adaptações curriculares, à elaboração de um Plano Educacional Individualizado (PEI) e demais procedimentos previstos no Regulamento da CLAI e na Resolução AR 57/2023. Declaro, outrossim, que me recuso a receber as adaptações curriculares e um Plano Educacional Individualizado.`;
    
    const bodyLines = doc.splitTextToSize(declarationText, maxWidth);
    doc.text(bodyLines, margin, yPosition);
    yPosition += bodyLines.length * 5.5 + 15;

    // Data e local
    const { day, month: monthName, year } = formatRefusalDate(refusalData.data_recusa);
    doc.text(`${refusalData.grupo_cidade}, ${day} de ${monthName} de ${year}.`, margin, yPosition);
    yPosition += 30;

    // Assinatura
    doc.setLineWidth(0.5);
    doc.setDrawColor(0, 0, 0);
    doc.line(margin, yPosition, 110, yPosition);
    yPosition += 6;
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text(refusalData.nome_autorizador, margin, yPosition);
    yPosition += 5;
    
    doc.setFont('helvetica', 'normal');
    doc.text(`CPF: ${refusalData.cpf_autorizador}`, margin, yPosition);

    // Rodapé
    addFooter(doc, 1);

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
              {(() => {
                const { day, month, year } = formatRefusalDate(refusalData.data_recusa);
                return `${refusalData.grupo_cidade}, ${day} de ${month} de ${year}.`;
              })()}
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
