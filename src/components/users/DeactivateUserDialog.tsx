import React, { useState, useEffect } from 'react';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { AlertTriangle, UserMinus, Trash2, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useIsMobile } from '@/hooks/use-mobile';

interface DeactivateUserDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  userId?: string;
  userName?: string;
  onDeactivate: () => Promise<void>;
  onDelete: () => Promise<void>;
}

export const DeactivateUserDialog: React.FC<DeactivateUserDialogProps> = ({
  isOpen,
  onOpenChange,
  userId,
  userName,
  onDeactivate,
  onDelete,
}) => {
  const isMobile = useIsMobile();
  const [checkingDependencies, setCheckingDependencies] = useState(false);
  const [dependencies, setDependencies] = useState<{
    has_dependencies: boolean;
    paee_count: number;
    pei_count: number;
    pea_count: number;
    rai_count: number;
    discipline_count: number;
    bond_count: number;
  } | null>(null);
  const [action, setAction] = useState<'deactivate' | 'delete'>('deactivate');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen && userId) {
      checkDependencies();
    } else {
      setDependencies(null);
      setAction('deactivate');
    }
  }, [isOpen, userId]);

  const checkDependencies = async () => {
    if (!userId) return;
    
    setCheckingDependencies(true);
    try {
      const { data, error } = await supabase.rpc('user_has_dependencies', {
        user_uuid: userId
      });
      
      if (error) {
        console.error('Erro ao verificar dependências:', error);
        setDependencies({ has_dependencies: true, paee_count: 0, pei_count: 0, pea_count: 0, rai_count: 0, discipline_count: 0, bond_count: 0 });
      } else {
        const result = data as {
          has_dependencies: boolean;
          paee_count: number;
          pei_count: number;
          pea_count: number;
          rai_count: number;
          discipline_count: number;
          bond_count: number;
        } | null;
        setDependencies(result || { has_dependencies: false, paee_count: 0, pei_count: 0, pea_count: 0, rai_count: 0, discipline_count: 0, bond_count: 0 });
      }
    } catch (error) {
      console.error('Erro ao verificar dependências:', error);
      setDependencies({ has_dependencies: true, paee_count: 0, pei_count: 0, pea_count: 0, rai_count: 0, discipline_count: 0, bond_count: 0 });
    } finally {
      setCheckingDependencies(false);
    }
  };

  const hasDependencies = dependencies?.has_dependencies ?? false;

  const handleConfirm = async () => {
    setIsSubmitting(true);
    try {
      if (action === 'deactivate' || hasDependencies) {
        await onDeactivate();
      } else {
        await onDelete();
      }
      onOpenChange(false);
    } catch (error) {
      console.error('Erro ao processar ação:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (checkingDependencies) {
    return (
      <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
        <AlertDialogContent className={isMobile ? "max-w-[95vw]" : ""}>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Loader2 className="h-5 w-5 animate-spin" />
              Verificando...
            </AlertDialogTitle>
            <AlertDialogDescription>
              Verificando dependências do usuário...
            </AlertDialogDescription>
          </AlertDialogHeader>
        </AlertDialogContent>
      </AlertDialog>
    );
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogContent className={isMobile ? "max-w-[95vw]" : "max-w-md"}>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-warning" />
            Remover Usuário
          </AlertDialogTitle>
          <AlertDialogDescription className="text-left space-y-3">
            <p>
              Você está prestes a remover o usuário <strong>{userName}</strong>.
            </p>
            
            {hasDependencies ? (
              <div className="bg-warning/10 border border-warning/30 rounded-md p-3 space-y-2">
                <p className="text-sm text-warning-foreground">
                  <strong>Este usuário possui registros em documentos do sistema</strong> e só pode ser <strong>desativado</strong>. 
                  Os dados serão preservados para histórico.
                </p>
                {dependencies && (
                  <ul className="text-sm text-muted-foreground space-y-1 pl-2">
                    {dependencies.paee_count > 0 && (
                      <li className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/50" />
                        {dependencies.paee_count} PAEE{dependencies.paee_count > 1 ? 's' : ''}
                      </li>
                    )}
                    {dependencies.pei_count > 0 && (
                      <li className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/50" />
                        {dependencies.pei_count} PEI{dependencies.pei_count > 1 ? 's' : ''}
                      </li>
                    )}
                    {dependencies.pea_count > 0 && (
                      <li className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/50" />
                        {dependencies.pea_count} PEA{dependencies.pea_count > 1 ? 's' : ''}
                      </li>
                    )}
                    {dependencies.rai_count > 0 && (
                      <li className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/50" />
                        {dependencies.rai_count} RAI{dependencies.rai_count > 1 ? 's' : ''}
                      </li>
                    )}
                  </ul>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  Este usuário não possui registros em documentos do sistema. Escolha uma ação:
                </p>
                
                <RadioGroup value={action} onValueChange={(v) => setAction(v as 'deactivate' | 'delete')}>
                  <div className="flex items-start space-x-3 p-3 rounded-md border hover:bg-accent/50 cursor-pointer">
                    <RadioGroupItem value="deactivate" id="deactivate" className="mt-1" />
                    <Label htmlFor="deactivate" className="cursor-pointer flex-1">
                      <div className="flex items-center gap-2 font-medium">
                        <UserMinus className="h-4 w-4 text-warning" />
                        Desativar
                      </div>
                      <p className="text-sm text-muted-foreground font-normal mt-1">
                        O usuário não poderá mais acessar o sistema, mas os dados serão mantidos.
                        Pode ser reativado depois.
                      </p>
                    </Label>
                  </div>
                  
                  <div className="flex items-start space-x-3 p-3 rounded-md border hover:bg-accent/50 cursor-pointer">
                    <RadioGroupItem value="delete" id="delete" className="mt-1" />
                    <Label htmlFor="delete" className="cursor-pointer flex-1">
                      <div className="flex items-center gap-2 font-medium">
                        <Trash2 className="h-4 w-4 text-destructive" />
                        Excluir permanentemente
                      </div>
                      <p className="text-sm text-muted-foreground font-normal mt-1">
                        Remove completamente o usuário do sistema. Esta ação é irreversível.
                      </p>
                    </Label>
                  </div>
                </RadioGroup>
              </div>
            )}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter className={isMobile ? "flex-col gap-2" : ""}>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
          >
            Cancelar
          </Button>
          <Button
            variant={action === 'delete' && !hasDependencies ? 'destructive' : 'default'}
            onClick={handleConfirm}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Processando...
              </>
            ) : hasDependencies || action === 'deactivate' ? (
              <>
                <UserMinus className="mr-2 h-4 w-4" />
                Desativar
              </>
            ) : (
              <>
                <Trash2 className="mr-2 h-4 w-4" />
                Excluir
              </>
            )}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
