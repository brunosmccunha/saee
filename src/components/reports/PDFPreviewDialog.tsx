import React, { useEffect, useRef, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Download, Eye, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import jsPDF from 'jspdf';

interface PDFPreviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirmExport: () => void;
  generatePreview: () => jsPDF;
  documentType: string;
}

export const PDFPreviewDialog: React.FC<PDFPreviewDialogProps> = ({
  open,
  onOpenChange,
  onConfirmExport,
  generatePreview,
  documentType
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [pdfDoc, setPdfDoc] = useState<jsPDF | null>(null);

  useEffect(() => {
    if (open && generatePreview) {
      renderPreview();
    }
  }, [open]);

  const renderPreview = async () => {
    setLoading(true);
    try {
      const doc = generatePreview();
      setPdfDoc(doc);
      
      const pages = (doc as any).internal.pages.length - 1;
      setTotalPages(pages);
      setCurrentPage(1);
      
      await renderPage(doc, 1);
    } catch (error) {
      console.error('Erro ao gerar preview:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderPage = async (doc: jsPDF, pageNum: number) => {
    if (!canvasRef.current) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const scale = 2;
    canvas.width = 210 * scale;
    canvas.height = 297 * scale;
    canvas.style.width = '100%';
    canvas.style.height = 'auto';

    const imgData = doc.output('dataurlstring');
    const img = new Image();
    
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    };
    
    img.src = imgData;
  };

  const handlePageChange = (direction: 'next' | 'prev') => {
    const newPage = direction === 'next' ? currentPage + 1 : currentPage - 1;
    if (newPage >= 1 && newPage <= totalPages && pdfDoc) {
      setCurrentPage(newPage);
      renderPage(pdfDoc, newPage);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Eye className="h-5 w-5" />
            Pré-visualização do PDF - {documentType}
          </DialogTitle>
          <DialogDescription>
            Visualize como o documento ficará antes de exportar
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-auto bg-muted/50 p-4 rounded-lg">
          {loading ? (
            <div className="flex items-center justify-center h-full min-h-[400px]">
              <div className="flex flex-col items-center gap-2">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <span className="text-sm text-muted-foreground">Gerando pré-visualização...</span>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-4">
              <canvas
                ref={canvasRef}
                className="shadow-lg border border-border rounded max-w-full"
              />
              
              {totalPages > 1 && (
                <div className="flex items-center gap-4 bg-background p-2 rounded-md border">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange('prev')}
                    disabled={currentPage === 1}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <span className="text-sm font-medium">
                    Página {currentPage} de {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange('next')}
                    disabled={currentPage === totalPages}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={onConfirmExport} disabled={loading}>
            <Download className="mr-2 h-4 w-4" />
            Confirmar e Exportar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
