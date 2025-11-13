import React from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle, FileText, ListChecks } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface DisciplineRemovalInfo {
  disciplineName: string;
  hasPEA: boolean;
  peaStatus?: string;
  peaTeacherName?: string;
  hasRAI: boolean;
  raiStatus?: string;
}

interface ConfirmDisciplineRemovalDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  disciplines: DisciplineRemovalInfo[];
  removalReason: string;
  onRemovalReasonChange: (reason: string) => void;
  onConfirm: () => void;
  loading?: boolean;
}

export const ConfirmDisciplineRemovalDialog: React.FC<
  ConfirmDisciplineRemovalDialogProps
> = ({
  open,
  onOpenChange,
  disciplines,
  removalReason,
  onRemovalReasonChange,
  onConfirm,
  loading = false
}) => {
  const disciplinesWithPEARAI = disciplines.filter(d => d.hasPEA || d.hasRAI);
  const hasAnyPEARAI = disciplinesWithPEARAI.length > 0;

  const getStatusBadge = (status?: string) => {
    if (!status) return null;
    
    const colors: Record<string, string> = {
      'Em elaboração': 'bg-yellow-500',
      'Finalizado': 'bg-green-500',
      'Pendente': 'bg-orange-500'
    };

    return (
      <Badge className={`${colors[status] || 'bg-muted'} text-white`}>
        {status}
      </Badge>
    );
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2 text-destructive">
            <AlertTriangle className="h-5 w-5" />
            Confirmar Remoção de Disciplinas
          </AlertDialogTitle>
          <AlertDialogDescription>
            Você está prestes a remover {disciplines.length} disciplina(s) do Módulo 8.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="space-y-4">
          {hasAnyPEARAI && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription className="font-semibold">
                ATENÇÃO: {disciplinesWithPEARAI.length} disciplina(s) possuem PEA e/ou RAI vinculados que serão PERMANENTEMENTE APAGADOS!
              </AlertDescription>
            </Alert>
          )}

          <div className="space-y-3">
            <Label className="font-semibold flex items-center gap-2">
              <ListChecks className="h-4 w-4" />
              Disciplinas que serão removidas:
            </Label>
            
            {disciplines.map((disc, idx) => (
              <div 
                key={idx}
                className={`p-3 border rounded-lg ${
                  disc.hasPEA || disc.hasRAI 
                    ? 'border-destructive bg-destructive/5' 
                    : 'border-border'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="font-medium text-foreground">{disc.disciplineName}</p>
                    
                    {disc.hasPEA && (
                      <div className="mt-2 flex items-center gap-2 text-sm">
                        <FileText className="h-4 w-4 text-blue-600" />
                        <span>PEA:</span>
                        {getStatusBadge(disc.peaStatus)}
                        <span className="text-muted-foreground">
                          ({disc.peaTeacherName})
                        </span>
                      </div>
                    )}
                    
                    {disc.hasRAI && (
                      <div className="mt-2 flex items-center gap-2 text-sm">
                        <FileText className="h-4 w-4 text-purple-600" />
                        <span>RAI:</span>
                        {getStatusBadge(disc.raiStatus)}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-2">
            <Label htmlFor="removal-reason" className="text-destructive font-semibold">
              Motivo da Remoção * (obrigatório)
            </Label>
            <Textarea
              id="removal-reason"
              placeholder="Descreva o motivo pelo qual estas disciplinas estão sendo removidas..."
              value={removalReason}
              onChange={(e) => onRemovalReasonChange(e.target.value)}
              className="min-h-[100px]"
            />
            {removalReason.trim().length < 10 && (
              <p className="text-sm text-muted-foreground">
                Mínimo de 10 caracteres
              </p>
            )}
          </div>

          {hasAnyPEARAI && (
            <Alert>
              <AlertDescription>
                Esta ação ficará registrada no histórico de auditoria do sistema e poderá ser consultada posteriormente.
              </AlertDescription>
            </Alert>
          )}
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>
            Cancelar
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            disabled={loading || removalReason.trim().length < 10}
            className="bg-destructive hover:bg-destructive/90"
          >
            {loading ? 'Removendo...' : 'Confirmar Remoção'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
