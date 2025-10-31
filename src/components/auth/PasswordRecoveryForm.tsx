
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ArrowLeft, AlertCircle, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import AppLogo from '../AppLogo';
import { supabase } from '@/integrations/supabase/client';

const PasswordRecoveryForm: React.FC = () => {
  const [identifier, setIdentifier] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!identifier.trim()) {
      toast({
        variant: "destructive",
        title: "Campo obrigatório",
        description: "Por favor, informe seu CPF ou matrícula."
      });
      return;
    }
    
    setLoading(true);
    
    try {
      // Inserir solicitação no banco de dados
      const { error } = await supabase
        .from('password_recovery_requests')
        .insert({
          user_identifier: identifier.trim(),
          status: 'pending'
        });
      
      setLoading(false);
      
      if (error) {
        toast({
          variant: "destructive",
          title: "Erro ao enviar solicitação",
          description: error.message
        });
        return;
      }
      
      setSubmitted(true);
      toast({
        title: "Solicitação registrada",
        description: "Um administrador foi notificado e entrará em contato com você em breve para fornecer uma senha temporária.",
      });
    } catch (error: any) {
      console.error('Password recovery error:', error);
      toast({
        variant: "destructive",
        title: "Erro ao solicitar recuperação",
        description: error.message || "Não foi possível processar sua solicitação. Tente novamente mais tarde.",
      });
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="space-y-2 text-center">
        <div className="flex justify-center mb-6">
          <AppLogo />
        </div>
        <div className="flex items-center gap-2">
          <Mail className="h-5 w-5" />
          <CardTitle className="text-2xl font-bold">Recuperar Senha</CardTitle>
        </div>
        <CardDescription>
          {!submitted 
            ? "Solicite redefinição de senha através do administrador" 
            : "Solicitação enviada com sucesso"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {!submitted ? (
          <>
            <Alert className="mb-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="text-sm">
                <strong>Atenção:</strong> Este sistema não possui recuperação automática por e-mail.
                Ao solicitar, um administrador será notificado e entrará em contato para fornecer
                uma senha temporária. Você também pode entrar em contato diretamente com o suporte.
              </AlertDescription>
            </Alert>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="identifier">CPF ou Matrícula</Label>
                <Input
                  id="identifier"
                  type="text"
                  placeholder="000.000.000-00 ou matrícula"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  required
                />
              </div>
              <Button 
                type="submit" 
                className="w-full bg-brasil-green hover:bg-brasil-green/90" 
                disabled={loading}
              >
                {loading ? "Enviando..." : "Solicitar Nova Senha"}
              </Button>
            </form>
          </>
        ) : (
          <div className="text-center space-y-4">
            <Alert>
              <AlertDescription>
                <p className="font-medium mb-2">Solicitação registrada com sucesso!</p>
                <p className="text-sm">
                  Um administrador foi notificado e entrará em contato com você em breve para fornecer uma senha temporária.
                </p>
              </AlertDescription>
            </Alert>
            <div className="pt-4 border-t text-sm">
              <p className="text-muted-foreground">Precisa de ajuda imediata?</p>
              <p className="font-medium">Entre em contato com o suporte do sistema</p>
            </div>
          </div>
        )}
      </CardContent>
      <CardFooter className="flex justify-center border-t p-4">
        <Link to="/login" className="text-brasil-green hover:underline flex items-center gap-2">
          <ArrowLeft size={16} />
          <span>Voltar para o login</span>
        </Link>
      </CardFooter>
    </Card>
  );
};

export default PasswordRecoveryForm;
