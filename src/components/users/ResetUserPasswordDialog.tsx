import React, { useState } from 'react';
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Info } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { checkPasswordLeak } from '@/lib/passwordLeakCheck';

interface User {
  id: string;
  name: string;
  email: string;
}

interface ResetUserPasswordDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: User | null;
  onReset: (userId: string, tempPassword: string) => Promise<boolean>;
}

export const ResetUserPasswordDialog: React.FC<ResetUserPasswordDialogProps> = ({
  open,
  onOpenChange,
  user,
  onReset
}) => {
  const [isResetting, setIsResetting] = useState(false);
  const [tempPassword, setTempPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [successDialogOpen, setSuccessDialogOpen] = useState(false);
  const { toast } = useToast();

  const handleReset = async () => {
    if (!user) return;

    setIsResetting(true);

    try {
      const { generateTemporaryPassword } = await import('@/utils/passwordGenerator');
      const generatedPassword = generateTemporaryPassword();

      // Verificar se senha gerada está em vazamentos (improvável mas possível)
      const leakCheck = await checkPasswordLeak(generatedPassword);
      
      if (leakCheck.isLeaked) {
        // Se a senha gerada estiver vazada, gerar outra
        toast({
          title: "Gerando nova senha",
          description: "A senha gerada estava comprometida. Gerando uma nova senha segura...",
        });
        // Recursivamente tentar novamente
        handleReset();
        return;
      }

      const success = await onReset(user.id, generatedPassword);
      setIsResetting(false);

      if (success) {
        setTempPassword(generatedPassword);
        setShowPassword(true);
        onOpenChange(false); // Fecha o AlertDialog de confirmação
        setSuccessDialogOpen(true); // Abre o Dialog de sucesso
      }
    } catch (error) {
      console.error('Erro ao resetar senha:', error);
      setIsResetting(false);
    }
  };

  const handleClose = () => {
    setShowPassword(false);
    setTempPassword('');
    setIsResetting(false);
    setSuccessDialogOpen(false);
  };

  if (showPassword) {
    return (
      <Dialog open={successDialogOpen} onOpenChange={setSuccessDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>✅ Senha Redefinida com Sucesso</DialogTitle>
            <DialogDescription>
              A senha de <strong>{user?.name}</strong> foi redefinida.
            </DialogDescription>
          </DialogHeader>

          <Alert className="bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800">
            <Info className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            <AlertDescription>
              <p className="font-semibold mb-2">Senha Temporária Gerada:</p>
              <div className="flex items-center gap-2 bg-background p-3 rounded border">
                <code className="text-lg font-mono flex-1">{tempPassword}</code>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    navigator.clipboard.writeText(tempPassword);
                    toast({ title: "Senha copiada!" });
                  }}
                >
                  📋 Copiar
                </Button>
              </div>
              <p className="text-sm mt-3 text-amber-700 dark:text-amber-400">
                ⚠️ <strong>IMPORTANTE:</strong> Anote ou copie esta senha e repasse ao usuário.
                Esta é a única vez que ela será exibida.
              </p>
              <p className="text-sm mt-2">
                O usuário será <strong>obrigado</strong> a criar uma nova senha no próximo acesso.
              </p>
            </AlertDescription>
          </Alert>

          <DialogFooter>
            <Button onClick={handleClose}>
              Entendi, fechar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>🔐 Redefinir Senha do Usuário</AlertDialogTitle>
          <AlertDialogDescription>
            Você está prestes a redefinir a senha de <strong>{user?.name}</strong>.
            Uma senha temporária será gerada e o usuário será obrigado a criar uma nova senha no próximo login.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <Alert className="bg-amber-50 dark:bg-amber-950 border-amber-200 dark:border-amber-800">
          <Info className="h-4 w-4 text-amber-600 dark:text-amber-400" />
          <AlertDescription className="text-sm">
            ⚠️ Esta ação não pode ser desfeita. O usuário não conseguirá fazer login com a senha anterior.
          </AlertDescription>
        </Alert>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isResetting}>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleReset}
            disabled={isResetting}
          >
            {isResetting ? "Redefinindo..." : "Redefinir Senha"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
