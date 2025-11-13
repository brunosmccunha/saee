import { useState } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useDialogActivity } from '@/hooks/useDialogActivity';

/**
 * COMPONENTE PADRÃO para confirmação de ações destrutivas.
 * 
 * Use este componente para TODAS as ações de:
 * - Excluir (DELETE)
 * - Desativar (UPDATE active = false)
 * - Reativar (UPDATE active = true)
 * - Remover vínculo
 * - Limpar dados
 * 
 * @example
 * ```tsx
 * <ConfirmActionDialog
 *   open={deleteDialogOpen}
 *   onOpenChange={setDeleteDialogOpen}
 *   title="Confirmar Exclusão de Usuário"
 *   description={`Deseja realmente excluir o usuário "${user.name}"?`}
 *   actionLabel="Excluir"
 *   variant="destructive"
 *   onConfirm={handleDeleteUser}
 *   loading={deleting}
 * />
 * ```
 * 
 * @example Com justificativa obrigatória
 * ```tsx
 * const [reason, setReason] = useState('');
 * 
 * <ConfirmActionDialog
 *   open={open}
 *   onOpenChange={setOpen}
 *   title="Remover Disciplina"
 *   description="Esta disciplina possui PEA/RAI vinculados."
 *   requireReason
 *   reason={reason}
 *   onReasonChange={setReason}
 *   minReasonLength={20}
 *   onConfirm={() => handleRemove(reason)}
 * />
 * ```
 */
interface ConfirmActionDialogProps {
  /** Controla visibilidade do dialog */
  open: boolean;
  /** Callback para alterar visibilidade */
  onOpenChange: (open: boolean) => void;
  /** Título do dialog (ex: "Confirmar Exclusão") */
  title: string;
  /** Descrição/mensagem de alerta */
  description: string;
  /** Texto do botão de ação (padrão: "Confirmar") */
  actionLabel?: string;
  /** Texto do botão de cancelar (padrão: "Cancelar") */
  cancelLabel?: string;
  /** Estilo do botão: destructive (vermelho) ou default */
  variant?: 'destructive' | 'default';
  /** Callback executado ao confirmar */
  onConfirm: () => void;
  /** Estado de loading durante a ação */
  loading?: boolean;
  /** Se deve exigir campo de justificativa */
  requireReason?: boolean;
  /** Valor atual da justificativa */
  reason?: string;
  /** Callback para alterar justificativa */
  onReasonChange?: (reason: string) => void;
  /** Tamanho mínimo da justificativa (padrão: 10) */
  minReasonLength?: number;
  /** Label do campo de justificativa */
  reasonLabel?: string;
  /** Placeholder do campo de justificativa */
  reasonPlaceholder?: string;
}

export const ConfirmActionDialog = ({
  open,
  onOpenChange,
  title,
  description,
  actionLabel = "Confirmar",
  cancelLabel = "Cancelar",
  variant = 'default',
  onConfirm,
  loading = false,
  requireReason = false,
  reason = '',
  onReasonChange,
  minReasonLength = 10,
  reasonLabel = "Justificativa",
  reasonPlaceholder = "Descreva o motivo desta ação..."
}: ConfirmActionDialogProps) => {
  useDialogActivity(open);

  const handleConfirm = () => {
    if (requireReason && reason.trim().length < minReasonLength) {
      return; // Não permite confirmar sem justificativa adequada
    }
    onConfirm();
  };

  const isReasonValid = !requireReason || reason.trim().length >= minReasonLength;

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription className="space-y-3">
            <span>{description}</span>
            
            {requireReason && (
              <div className="space-y-2 mt-4">
                <Label htmlFor="reason" className="text-foreground font-medium">
                  {reasonLabel} {minReasonLength > 0 && (
                    <span className="text-muted-foreground text-xs">
                      (mínimo {minReasonLength} caracteres)
                    </span>
                  )}
                </Label>
                <Textarea
                  id="reason"
                  value={reason}
                  onChange={(e) => onReasonChange?.(e.target.value)}
                  placeholder={reasonPlaceholder}
                  className="min-h-[100px]"
                  disabled={loading}
                />
                {reason.length > 0 && reason.length < minReasonLength && (
                  <p className="text-xs text-destructive">
                    Faltam {minReasonLength - reason.length} caracteres
                  </p>
                )}
              </div>
            )}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>
            {cancelLabel}
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={handleConfirm}
            disabled={loading || !isReasonValid}
            className={variant === 'destructive' ? 'bg-destructive hover:bg-destructive/90' : ''}
          >
            {loading ? 'Processando...' : actionLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
