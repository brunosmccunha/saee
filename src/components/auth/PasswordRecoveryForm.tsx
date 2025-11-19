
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
      // ✅ Chamar Edge Function em vez de inserir direto
      const { data, error } = await supabase.functions.invoke(
        'request-password-recovery',
        {
          body: { userIdentifier: identifier.trim() }
        }
      );
      
      setLoading(false);
      setSubmitted(true);
      
      // ✅ SEMPRE mostrar mensagem genérica (previne enumeração)
      toast({
        title: "Solicitação registrada",
        description: "Se o identificador for válido, um administrador será notificado em breve.",
      });
      
    } catch (error: any) {
      console.error('Password recovery error:', error);
      setLoading(false);
      setSubmitted(true);
      
      // ✅ SEMPRE mostrar mensagem genérica, mesmo em erro
      toast({
        title: "Solicitação registrada",
        description: "Se o identificador for válido, um administrador será notificado em breve.",
      });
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
                Por motivos de segurança, sempre retornamos a mesma mensagem independente do identificador existir.
                Se o CPF/matrícula for válido, um administrador será notificado.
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
                <p className="font-medium mb-2">Solicitação registrada!</p>
                <p className="text-sm">
                  Se o identificador for válido, um administrador foi notificado e entrará em contato em breve.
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
