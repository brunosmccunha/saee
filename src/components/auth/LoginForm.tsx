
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
import { logger } from '@/lib/logger';
import { SessionLock } from '@/utils/sessionLock';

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
      logger.debug('🔄 [LoginForm.tryAutoSync] Tentando sincronizar usuário órfão:', {
        email: userEmail,
        timestamp: new Date().toISOString()
      });
      
      // Verificar se usuário existe na tabela users mas não no auth
      const { data: userExists } = await supabase
        .from('users')
        .select('email')
        .eq('email', userEmail)
        .maybeSingle();

      if (!userExists) {
        logger.debug('❌ [LoginForm.tryAutoSync] Usuário não existe na tabela users');
        return null;
      }

      logger.debug('✅ [LoginForm.tryAutoSync] Usuário existe na tabela, tentando sincronizar...');

      // Chamar edge function para sincronizar este usuário específico
      const { data, error } = await supabase.functions.invoke('sync-users-auth', {
        body: { email: userEmail }
      });

      if (error) {
        logger.error('❌ [LoginForm.tryAutoSync] Erro ao sincronizar:', error);
        return null;
      }

      if (data?.synced_users?.length > 0) {
        logger.debug('✅ [LoginForm.tryAutoSync] Usuário sincronizado com sucesso!', {
          tempPassword: '[REDACTED]',
          timestamp: new Date().toISOString()
        });
        return data.synced_users[0].temp_password;
      }

      return null;
    } catch (error) {
      logger.error('❌ [LoginForm.tryAutoSync] Erro na sincronização automática:', error);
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

    logger.debug('🔐 [LoginForm.handleSubmit] Iniciando login', {
      email,
      timestamp: new Date().toISOString(),
      isOverridePassword: !!overridePassword
    });

    setIsLoading(true);
    setErrorMessage(null);
    
    try {
      logger.debug('🔐 [LoginForm.handleSubmit] Chamando signIn do contexto...');
      await signIn(email, currentPassword);
      logger.debug('✅ [LoginForm.handleSubmit] signIn completado com sucesso');
      
      // Verificar se precisa trocar senha
      logger.debug('🔍 [LoginForm.handleSubmit] Verificando force_password_change...');
      const { data: userData } = await supabase
        .from('users')
        .select('force_password_change')
        .eq('email', email)
        .single();

      if (userData?.force_password_change) {
        logger.debug('🔐 [LoginForm.handleSubmit] Usuário precisa trocar senha, redirecionando para /primeiro-acesso');
        navigate('/primeiro-acesso');
      } else {
        logger.debug('✅ [LoginForm.handleSubmit] Login completo, redirecionando para /dashboard');
        navigate('/dashboard');
      }
    } catch (error: any) {
      logger.error('❌ [LoginForm.handleSubmit] Erro no login:', {
        error: error.message,
        stack: error.stack,
        timestamp: new Date().toISOString()
      });
      
      // Se erro de credenciais inválidas e ainda não tentamos sincronizar
      if (error.message === 'Invalid login credentials' && !overridePassword) {
        logger.debug('🔍 [LoginForm.handleSubmit] Verificando se é usuário órfão...');
        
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
        <CardFooter className="flex flex-col space-y-2">
          <Button
            variant="link"
            className="px-0"
            onClick={() => navigate('/recuperar-senha')}
          >
            Esqueceu sua senha?
          </Button>
          <Button
            variant="link"
            className="px-0"
            onClick={() => navigate('/ativar-conta')}
          >
            Tenho um código de ativação
          </Button>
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
