import React, { useState } from 'react';
import { Upload, X, FileText, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { ConfirmDeleteDialog } from '@/components/ui/confirm-delete-dialog';

interface FileUploadSectionProps {
  label: string;
  description?: string;
  existingFiles: Array<{ name: string; url: string; size: number }>;
  onFilesChange: (files: Array<{ name: string; url: string; size: number }>) => void;
  maxFiles?: number;
  peiId: string;
}

export const FileUploadSection: React.FC<FileUploadSectionProps> = ({
  label,
  description,
  existingFiles = [],
  onFilesChange,
  maxFiles = 10,
  peiId
}) => {
  const [uploading, setUploading] = useState(false);
  const [fileToRemove, setFileToRemove] = useState<number | null>(null);
  const { toast } = useToast();

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    if (existingFiles.length + files.length > maxFiles) {
      toast({
        variant: 'destructive',
        title: 'Limite excedido',
        description: `Você pode anexar no máximo ${maxFiles} arquivos.`
      });
      return;
    }

    setUploading(true);
    const newFiles: Array<{ name: string; url: string; size: number }> = [];

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];

        // Validar tipo de arquivo
        const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'image/jpeg', 'image/png'];
        if (!allowedTypes.includes(file.type)) {
          toast({
            variant: 'destructive',
            title: 'Tipo de arquivo não permitido',
            description: `${file.name}: apenas PDF, DOC, DOCX, JPG e PNG são permitidos.`
          });
          continue;
        }

        // Validar tamanho (10MB)
        if (file.size > 10 * 1024 * 1024) {
          toast({
            variant: 'destructive',
            title: 'Arquivo muito grande',
            description: `${file.name}: o tamanho máximo é 10MB.`
          });
          continue;
        }

        // Upload para Supabase Storage
        const timestamp = Date.now();
        const filePath = `${peiId}/${timestamp}-${file.name}`;
        
        const { data, error } = await supabase.storage
          .from('pei-attachments')
          .upload(filePath, file);

        if (error) throw error;

        // Obter URL pública
        const { data: urlData } = supabase.storage
          .from('pei-attachments')
          .getPublicUrl(filePath);

        newFiles.push({
          name: file.name,
          url: urlData.publicUrl,
          size: file.size
        });
      }

      onFilesChange([...existingFiles, ...newFiles]);
      
      toast({
        title: 'Upload concluído',
        description: `${newFiles.length} arquivo(s) anexado(s) com sucesso.`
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

  const handleRemoveFile = async (index: number) => {
    const fileToRemove = existingFiles[index];
    
    try {
      // Extrair path do URL
      const urlParts = fileToRemove.url.split('/');
      const filePath = urlParts.slice(-2).join('/'); // peiId/timestamp-filename

      // Deletar do storage
      await supabase.storage
        .from('pei-attachments')
        .remove([filePath]);

      const updatedFiles = existingFiles.filter((_, i) => i !== index);
      onFilesChange(updatedFiles);

      toast({
        title: 'Arquivo removido',
        description: 'O arquivo foi removido com sucesso.'
      });
    } catch (error: any) {
      console.error('Erro ao remover arquivo:', error);
      toast({
        variant: 'destructive',
        title: 'Erro ao remover arquivo',
        description: error.message
      });
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <div className="space-y-4">
      <div>
        <h4 className="text-sm font-medium mb-1">{label}</h4>
        {description && (
          <p className="text-sm text-muted-foreground">{description}</p>
        )}
      </div>

      {/* Upload Area */}
      <Card>
        <CardContent className="pt-6">
          <label className="flex flex-col items-center justify-center border-2 border-dashed rounded-lg p-6 cursor-pointer hover:border-primary transition-colors">
            <input
              type="file"
              multiple
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
              onChange={handleFileUpload}
              className="hidden"
              disabled={uploading}
            />
            {uploading ? (
              <>
                <Loader2 className="h-8 w-8 text-muted-foreground animate-spin mb-2" />
                <span className="text-sm text-muted-foreground">Enviando arquivos...</span>
              </>
            ) : (
              <>
                <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                <span className="text-sm font-medium">Clique para selecionar arquivos</span>
                <span className="text-xs text-muted-foreground mt-1">
                  PDF, DOC, DOCX, JPG, PNG (máx. 10MB cada)
                </span>
              </>
            )}
          </label>
        </CardContent>
      </Card>

      {/* Lista de arquivos */}
      {existingFiles.length > 0 && (
        <div className="space-y-2">
          <h5 className="text-sm font-medium">Arquivos anexados ({existingFiles.length})</h5>
          {existingFiles.map((file, index) => (
            <div key={index} className="flex items-center gap-3 p-3 border rounded-lg">
              <FileText className="h-5 w-5 text-muted-foreground flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{file.name}</p>
                <p className="text-xs text-muted-foreground">{formatFileSize(file.size)}</p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setFileToRemove(index)}
                className="flex-shrink-0"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      )}

      <ConfirmDeleteDialog
        open={fileToRemove !== null}
        onOpenChange={(open) => !open && setFileToRemove(null)}
        onConfirm={async () => {
          if (fileToRemove !== null) {
            await handleRemoveFile(fileToRemove);
            setFileToRemove(null);
          }
        }}
        title="Remover arquivo?"
        description="Esta ação removerá permanentemente este arquivo. Você não poderá recuperá-lo depois."
      />
    </div>
  );
};
