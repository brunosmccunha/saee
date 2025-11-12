import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FileText, Upload, Loader2, X } from 'lucide-react';
import jsPDF from 'jspdf';
import { addFooter } from '@/utils/pdfStyles';
import { formatInTimeZone } from 'date-fns-tz';
import { ptBR } from 'date-fns/locale';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { ConfirmDeleteDialog } from '@/components/ui/confirm-delete-dialog';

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
  const [uploadedFile, setUploadedFile] = useState<{
    name: string;
    url: string;
    size: number;
  } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [showRemoveDialog, setShowRemoveDialog] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    // Carregar arquivo anexado, se existir
    const loadUploadedFile = async () => {
      try {
        const { data: paeeRecord, error } = await supabase
          .from('paees')
          .select('refusal_declaration_data')
          .eq('id', paeeId)
          .single();

        if (error) throw error;

        if (paeeRecord?.refusal_declaration_data) {
          const refusalDeclarationData = paeeRecord.refusal_declaration_data as any;
          if (refusalDeclarationData?.declaracao_assinada) {
            setUploadedFile(refusalDeclarationData.declaracao_assinada);
          }
        }
      } catch (error) {
        console.error('Erro ao carregar arquivo anexado:', error);
      }
    };

    loadUploadedFile();
  }, [paeeId]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validar tipo
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png'];
    if (!allowedTypes.includes(file.type)) {
      toast({
        variant: 'destructive',
        title: 'Tipo de arquivo não permitido',
        description: 'Apenas PDF, JPG e PNG são permitidos.'
      });
      return;
    }

    // Validar tamanho (10MB)
    if (file.size > 10 * 1024 * 1024) {
      toast({
        variant: 'destructive',
        title: 'Arquivo muito grande',
        description: 'O tamanho máximo é 10MB.'
      });
      return;
    }

    setUploading(true);
    try {
      const timestamp = Date.now();
      const filePath = `${paeeId}/${timestamp}-${file.name}`;
      
      // Upload para storage
      const { data, error } = await supabase.storage
        .from('paee-refusal-declarations')
        .upload(filePath, file);

      if (error) throw error;

      // Obter URL pública
      const { data: urlData } = supabase.storage
        .from('paee-refusal-declarations')
        .getPublicUrl(filePath);

      const fileData = {
        name: file.name,
        url: urlData.publicUrl,
        size: file.size
      };

      setUploadedFile(fileData);

      // Salvar no banco de dados
      const { error: updateError } = await supabase
        .from('paees')
        .update({
          refusal_declaration_data: {
            ...refusalData,
            declaracao_assinada: fileData
          }
        })
        .eq('id', paeeId);

      if (updateError) throw updateError;

      toast({
        title: 'Upload concluído',
        description: 'Declaração assinada anexada com sucesso.'
      });
    } catch (error: any) {
      console.error('Erro no upload:', error);
      toast({
        variant: 'destructive',
        title: 'Erro no upload',
        description: error.message
      });
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveFile = async () => {
    if (!uploadedFile) return;
    
    try {
      // Extrair path do URL
      const urlParts = uploadedFile.url.split('/');
      const filePath = urlParts.slice(-2).join('/');

      // Deletar do storage
      await supabase.storage
        .from('paee-refusal-declarations')
        .remove([filePath]);

      setUploadedFile(null);

      // Atualizar no banco
      const { error } = await supabase
        .from('paees')
        .update({
          refusal_declaration_data: {
            ...refusalData,
            declaracao_assinada: null
          }
        })
        .eq('id', paeeId);

      if (error) throw error;

      toast({
        title: 'Arquivo removido',
        description: 'Declaração assinada removida com sucesso.'
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Erro ao remover',
        description: error.message
      });
    }
  };

  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    const margin = 14;
    const maxWidth = 182;
    let yPosition = 20;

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

        <div className="mt-6 border-t pt-6">
          <h3 className="text-lg font-semibold mb-4">Anexar Declaração Assinada</h3>
          
          {!uploadedFile ? (
            <div className="border-2 border-dashed rounded-lg p-6">
              <label className="flex flex-col items-center justify-center cursor-pointer">
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleFileUpload}
                  className="hidden"
                  disabled={uploading}
                />
                {uploading ? (
                  <>
                    <Loader2 className="h-8 w-8 text-muted-foreground animate-spin mb-2" />
                    <span className="text-sm text-muted-foreground">Enviando arquivo...</span>
                  </>
                ) : (
                  <>
                    <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                    <span className="text-sm font-medium">Clique para selecionar arquivo</span>
                    <span className="text-xs text-muted-foreground mt-1">
                      PDF, JPG ou PNG (máx. 10MB)
                    </span>
                  </>
                )}
              </label>
            </div>
          ) : (
            <div className="flex items-center gap-3 p-4 border rounded-lg bg-muted/50">
              <FileText className="h-5 w-5 text-muted-foreground flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{uploadedFile.name}</p>
                <p className="text-xs text-muted-foreground">
                  {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowRemoveDialog(true)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>

        <DialogFooter className="print:hidden gap-2">
          <Button variant="outline" onClick={() => window.print()}>
            Imprimir
          </Button>
          <Button onClick={handleDownloadPDF}>Download PDF</Button>
        </DialogFooter>

        <ConfirmDeleteDialog
          open={showRemoveDialog}
          onOpenChange={setShowRemoveDialog}
          onConfirm={handleRemoveFile}
          title="Remover declaração de recusa?"
          description="Esta ação removerá permanentemente o arquivo da declaração de recusa. Esta ação não pode ser desfeita."
        />
      </DialogContent>
    </Dialog>
  );
};
