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
import * as pdfjsLib from 'pdfjs-dist';

// Configurar worker do PDF.js
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`;

interface PDFPreviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirmExport: () => void;
  generatePreview: () => jsPDF | Promise<jsPDF>;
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
  const [pdfDocument, setPdfDocument] = useState<any>(null);
  const [isChangingPage, setIsChangingPage] = useState(false);

  useEffect(() => {
    if (open && generatePreview) {
      renderPreview();
    }
  }, [open]);

  const renderPreview = async () => {
    setLoading(true);
    try {
      // Gerar PDF (pode ser sync ou async)
      const doc = await Promise.resolve(generatePreview());
      setPdfDoc(doc);
      
      // Converter para ArrayBuffer
      const pdfArrayBuffer = doc.output('arraybuffer');
      
      // Carregar com PDF.js
      const loadingTask = pdfjsLib.getDocument({ data: pdfArrayBuffer });
      const pdf = await loadingTask.promise;
      
      setPdfDocument(pdf);
      setTotalPages(pdf.numPages);
      setCurrentPage(1);
      
      // Duplo requestAnimationFrame garante que o canvas está 100% renderizado
      requestAnimationFrame(() => {
        requestAnimationFrame(async () => {
          if (canvasRef.current) {
            await renderPage(pdf, 1);
            setLoading(false);
          } else {
            setLoading(false);
          }
        });
      });
    } catch (error) {
      console.error('Erro ao gerar preview:', error);
      setLoading(false);
    }
  };

  const renderPage = async (pdf: any, pageNum: number) => {
    if (!canvasRef.current) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Obter página específica
    const page = await pdf.getPage(pageNum);
    
    // Calcular escala para caber no container
    const viewport = page.getViewport({ scale: 1.5 });
    
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    canvas.style.width = '100%';
    canvas.style.height = 'auto';

    // Renderizar página no canvas
    const renderContext = {
      canvasContext: ctx,
      viewport: viewport
    };
    
    await page.render(renderContext).promise;
  };

  const handlePageChange = async (direction: 'next' | 'prev') => {
    const newPage = direction === 'next' ? currentPage + 1 : currentPage - 1;
    if (newPage >= 1 && newPage <= totalPages && pdfDocument) {
      setCurrentPage(newPage);
      setIsChangingPage(true);
      await renderPage(pdfDocument, newPage);
      setIsChangingPage(false);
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
                    disabled={currentPage === 1 || isChangingPage}
                  >
                    {isChangingPage ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <ChevronLeft className="h-4 w-4" />
                    )}
                  </Button>
                  <span className="text-sm font-medium">
                    Página {currentPage} de {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange('next')}
                    disabled={currentPage === totalPages || isChangingPage}
                  >
                    {isChangingPage ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <ChevronRight className="h-4 w-4" />
                    )}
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
