import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Copy, Check, Eye, EyeOff } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface TempPasswordDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  email: string;
  tempPassword: string;
  onContinue: (password: string) => void;
}

export const TempPasswordDialog = ({
  open,
  onOpenChange,
  email,
  tempPassword,
  onContinue
}: TempPasswordDialogProps) => {
  const [copied, setCopied] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { toast } = useToast();

  const handleCopy = async () => {
    await navigator.clipboard.writeText(tempPassword);
    setCopied(true);
    toast({
      title: "Senha copiada!",
      description: "A senha temporária foi copiada para a área de transferência."
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleContinue = () => {
    onContinue(tempPassword);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Usuário Sincronizado com Sucesso!</DialogTitle>
          <DialogDescription>
            Sua conta foi encontrada e sincronizada. Use a senha temporária abaixo para fazer login.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">E-mail</Label>
            <Input
              id="email"
              value={email}
              readOnly
              className="bg-muted"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="temp-password">Senha Temporária</Label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Input
                  id="temp-password"
                  type={showPassword ? "text" : "password"}
                  value={tempPassword}
                  readOnly
                  className="pr-10 font-mono text-sm bg-muted"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </Button>
              </div>
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={handleCopy}
              >
                {copied ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>

          <div className="rounded-lg bg-muted p-4 space-y-2">
            <p className="text-sm font-medium">⚠️ Importante:</p>
            <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
              <li>Esta senha é temporária e deve ser alterada no primeiro acesso</li>
              <li>Copie ou anote esta senha antes de continuar</li>
              <li>Você será redirecionado para alterar a senha após o login</li>
            </ul>
          </div>
        </div>

        <DialogFooter>
          <Button onClick={handleContinue} className="w-full">
            Continuar para Login
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
