import React, { useState } from 'react';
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
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, Copy, CheckCircle2, QrCode } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface GenerateActivationCodeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: string;
  userEmail: string;
  userName: string;
}

const GenerateActivationCodeDialog: React.FC<GenerateActivationCodeDialogProps> = ({
  open,
  onOpenChange,
  userId,
  userEmail,
  userName,
}) => {
  const [loading, setLoading] = useState(false);
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);
  const [activationUrl, setActivationUrl] = useState<string | null>(null);
  const [expiresInDays, setExpiresInDays] = useState(30);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('generate-activation-code', {
        body: { userId, expiresInDays },
      });

      if (error) throw error;

      if (data.error) {
        toast.error(data.error);
        return;
      }

      setGeneratedCode(data.code);
      setActivationUrl(data.activationUrl);
      toast.success('Código gerado com sucesso!');

    } catch (error: any) {
      console.error('Erro ao gerar código:', error);
      toast.error('Erro ao gerar código de ativação');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success('Copiado!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClose = () => {
    setGeneratedCode(null);
    setActivationUrl(null);
    setExpiresInDays(30);
    setCopied(false);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Gerar Código de Ativação</DialogTitle>
          <DialogDescription>
            Gere um código para que {userName} possa ativar sua conta e definir sua própria senha
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <Alert>
            <AlertDescription>
              <strong>Usuário:</strong> {userName} ({userEmail})
            </AlertDescription>
          </Alert>

          {!generatedCode ? (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="expiresInDays">Validade do código (dias)</Label>
                <Input
                  id="expiresInDays"
                  type="number"
                  min={1}
                  max={90}
                  value={expiresInDays}
                  onChange={(e) => setExpiresInDays(Number(e.target.value))}
                />
                <p className="text-xs text-muted-foreground">
                  O código expirará em {expiresInDays} dias
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <Alert className="bg-green-50 border-green-200">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                <AlertDescription>
                  <strong>Código gerado com sucesso!</strong>
                  <br />
                  Compartilhe este código com {userName}
                </AlertDescription>
              </Alert>

              <div className="space-y-2">
                <Label>Código de Ativação</Label>
                <div className="flex gap-2">
                  <Input
                    value={generatedCode}
                    readOnly
                    className="font-mono font-bold text-lg"
                  />
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => handleCopy(generatedCode)}
                  >
                    {copied ? <CheckCircle2 className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Link de Ativação</Label>
                <div className="flex gap-2">
                  <Input
                    value={activationUrl || ''}
                    readOnly
                    className="text-sm"
                  />
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => handleCopy(activationUrl || '')}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  O usuário pode acessar este link diretamente para ativar a conta
                </p>
              </div>

              <Alert>
                <AlertDescription className="text-sm">
                  <strong>Próximos passos:</strong>
                  <ol className="list-decimal list-inside mt-2 space-y-1">
                    <li>Compartilhe o código ou link com {userName}</li>
                    <li>O usuário deve acessar /ativar-conta ou usar o link</li>
                    <li>Inserir o código, email e criar uma senha</li>
                    <li>Pronto! A conta estará ativada</li>
                  </ol>
                </AlertDescription>
              </Alert>
            </div>
          )}
        </div>

        <DialogFooter>
          {!generatedCode ? (
            <>
              <Button variant="outline" onClick={handleClose}>
                Cancelar
              </Button>
              <Button onClick={handleGenerate} disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Gerar Código
              </Button>
            </>
          ) : (
            <Button onClick={handleClose} className="w-full">
              Concluir
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default GenerateActivationCodeDialog;
