
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { useAuth } from '@/context/AuthContext';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { TempPasswordDialog } from './TempPasswordDialog';

const LoginForm = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showTempPasswordDialog, setShowTempPasswordDialog] = useState(false);
  const [tempPassword, setTempPassword] = useState('');
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const tryAutoSync = async (userEmail: string): Promise<string | null> => {
    try {
      console.log('🔄 Tentando sincronizar usuário órfão:', userEmail);
      
      // Verificar se usuário existe na tabela users mas não no auth
      const { data: userExists } = await supabase
        .from('users')
        .select('email')
        .eq('email', userEmail)
        .maybeSingle();

      if (!userExists) {
        console.log('❌ Usuário não existe na tabela users');
        return null;
      }

      console.log('✅ Usuário existe na tabela, tentando sincronizar...');

      // Chamar edge function para sincronizar este usuário específico
      const { data, error } = await supabase.functions.invoke('sync-users-auth', {
        body: { email: userEmail }
      });

      if (error) {
        console.error('❌ Erro ao sincronizar:', error);
        return null;
      }

      if (data?.synced_users?.length > 0) {
        console.log('✅ Usuário sincronizado com sucesso!');
        return data.synced_users[0].temp_password;
      }

      return null;
    } catch (error) {
      console.error('❌ Erro na sincronização automática:', error);
      return null;
    }
  };

  const handleContinueWithTempPassword = async (tempPass: string) => {
    setPassword(tempPass);
    // Auto-submit após 100ms
    setTimeout(() => {
      handleSubmit(new Event('submit') as any, tempPass);
    }, 100);
  };

  const handleSubmit = async (e: React.FormEvent, overridePassword?: string) => {
    e.preventDefault();
    
    const currentPassword = overridePassword || password;
    
    if (!email || !currentPassword) {
      setErrorMessage("Preencha todos os campos");
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    
    try {
      await signIn(email, currentPassword);
      
      // Aguardar contexto atualizar (signIn já sincronizou o estado)
      // Agora forcePasswordChange está correto
      const { data: checkData } = await supabase
        .from('users')
        .select('force_password_change')
        .eq('email', email)
        .single();
      
      // Navegação inteligente baseada no force_password_change
      if (checkData?.force_password_change) {
        console.log('🔐 [LoginForm] Redirecionando para /primeiro-acesso');
        navigate('/primeiro-acesso');
      } else {
        console.log('✅ [LoginForm] Redirecionando para /dashboard');
        navigate('/dashboard');
      }
    } catch (error: any) {
      console.error('Erro no login:', error);
      
      // Se erro de credenciais inválidas e ainda não tentamos sincronizar
      if (error.message === 'Invalid login credentials' && !overridePassword) {
        console.log('🔍 Verificando se é usuário órfão...');
        
        const syncedPassword = await tryAutoSync(email);
        
        if (syncedPassword) {
          // Exibir dialog com senha temporária
          setTempPassword(syncedPassword);
          setShowTempPasswordDialog(true);
          setIsLoading(false);
          return;
        }
      }
      
      // Erro padrão
      if (error.message === 'Invalid login credentials') {
        setErrorMessage("Credenciais inválidas. Verifique seu e-mail e senha.");
      } else {
        setErrorMessage(error.message || "Erro ao fazer login");
      }
    } finally {
      if (!showTempPasswordDialog) {
        setIsLoading(false);
      }
    }
  };

  return (
    <>
      <Card className="w-full max-w-md mx-auto">
        <CardHeader>
          <CardTitle className="text-2xl">Login</CardTitle>
          <CardDescription>Entre com suas credenciais para acessar o sistema</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {errorMessage && (
              <Alert variant="destructive">
                <AlertDescription>{errorMessage}</AlertDescription>
              </Alert>
            )}
            
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <Input
                id="email"
                type="email"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <Input
                id="password"
                type="password"
                placeholder="********"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <Button
              type="submit"
              className="w-full bg-brasil-green hover:bg-brasil-green/90"
              disabled={isLoading}
            >
              {isLoading ? 'Verificando...' : 'Entrar'}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex justify-center">
          <p className="text-sm text-muted-foreground">
            Não tem uma conta? Fale com o administrador do sistema.
          </p>
        </CardFooter>
      </Card>

      <TempPasswordDialog
        open={showTempPasswordDialog}
        onOpenChange={setShowTempPasswordDialog}
        email={email}
        tempPassword={tempPassword}
        onContinue={handleContinueWithTempPassword}
      />
    </>
  );
};

export default LoginForm;
