import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle2, AlertCircle, Loader2, KeyRound, ArrowLeft } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { FunctionsHttpError } from '@supabase/supabase-js';
import { toast } from 'sonner';
import AppLogo from '@/components/AppLogo';

const ActivateAccount: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [step, setStep] = useState<'validate' | 'password'>('validate');
  const [code, setCode] = useState(searchParams.get('code') || '');
  const [email, setEmail] = useState('');
  const [userName, setUserName] = useState('');
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Se já está autenticado, redirecionar
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        navigate('/dashboard');
      }
    });

    // Se código veio na URL, validar automaticamente
    if (searchParams.get('code')) {
      handleValidateCode();
    }
  }, [navigate]);

  const handleValidateCode = async () => {
    setError('');
    
    if (!code.trim()) {
      setError('Digite o código de ativação');
      return;
    }

    setLoading(true);

    try {
      // Gerar hash SHA-256 do código
      const encoder = new TextEncoder();
      const data = encoder.encode(code.trim());
      const hashBuffer = await crypto.subtle.digest('SHA-256', data);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const codeHash = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

      // Validar código usando hash
      const { data: validation, error: validationError } = await supabase
        .rpc('validate_activation_code', { p_code_hash: codeHash });

      if (validationError) {
        console.error('Erro ao validar código:', validationError);
        setError('Erro ao validar código. Tente novamente.');
        return;
      }

      // TypeScript fix: garantir tipo correto da resposta RPC
      // A função retorna array de objetos com várias assinaturas possíveis
      const validationResult = Array.isArray(validation) && validation.length > 0 
        ? validation[0] 
        : null;

      if (!validationResult || !('is_valid' in validationResult) || !validationResult.is_valid) {
        // Mensagens de erro mais claras
        const errorMessage: string = validationResult && 'error_message' in validationResult
          ? String(validationResult.error_message)
          : 'Código inválido';
        
        if (errorMessage.includes('já foi utilizado')) {
          // Código já usado = conta já foi ativada, redirecionar para login
          toast.info('Esta conta já foi ativada anteriormente!', {
            description: 'Redirecionando para a página de login...'
          });
          setTimeout(() => {
            navigate('/login');
          }, 2000);
          return;
        } else if (errorMessage.includes('expirado')) {
          setError('⏰ Este código expirou. Solicite um novo código ao administrador.');
        } else if (errorMessage.includes('não encontrado')) {
          setError('🔍 Código inválido. Verifique se digitou corretamente ou solicite um novo código.');
        } else {
          setError(errorMessage);
        }
        
        return;
      }

      // Buscar informações do usuário - user_identifier contém o email
      const userEmail = 'user_identifier' in validationResult 
        ? String(validationResult.user_identifier) 
        : '';
      
      const { data: userData } = await supabase
        .from('users')
        .select('name')
        .eq('id', validationResult.user_id)
        .single();

      // Código válido! Armazenar dados e ir para próxima etapa
      setEmail(userEmail);
      setUserName(userData?.name || validationResult.user_name || 'Usuário');
      setUserId(validationResult.user_id);
      setStep('password');
      toast.success('Código validado! Agora defina sua senha.');

    } catch (err: any) {
      console.error('Erro ao validar código:', err);
      setError('Erro ao validar código. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const validatePassword = (pwd: string): string | null => {
    if (pwd.length < 8) return 'A senha deve ter pelo menos 8 caracteres';
    if (!/[A-Z]/.test(pwd)) return 'A senha deve conter pelo menos uma letra maiúscula';
    if (!/[a-z]/.test(pwd)) return 'A senha deve conter pelo menos uma letra minúscula';
    if (!/[0-9]/.test(pwd)) return 'A senha deve conter pelo menos um número';
    if (!/[!@#$%^&*]/.test(pwd)) return 'A senha deve conter pelo menos um caractere especial (!@#$%^&*)';
    return null;
  };

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('As senhas não coincidem');
      return;
    }

    const passwordError = validatePassword(password);
    if (passwordError) {
      setError(passwordError);
      return;
    }

    setLoading(true);

    try {
      // Chamar Edge Function para ativar conta
      const { data, error: functionError } = await supabase.functions.invoke('activate-account', {
        body: { 
          code: code.trim(),
          email: email,
          password: password 
        }
      });

      // Se houver erro HTTP (status não-2xx)
      if (functionError) {
        console.error('Erro ao chamar função de ativação:', functionError);
        
        // Acessar o corpo da resposta de erro
        if (functionError instanceof FunctionsHttpError) {
          try {
            const errorBody = await functionError.context.json();
            console.log('Corpo do erro:', errorBody);
            
            // Verificar se é caso de conta já ativada
            if (errorBody?.already_activated) {
              toast.info('Esta conta já foi ativada!', {
                description: 'Redirecionando para login...'
              });
              setTimeout(() => {
                navigate('/login');
              }, 2000);
              setLoading(false);
              return;
            }
            
            // Outro tipo de erro com corpo válido
            setError(errorBody?.error || 'Erro ao ativar conta. Tente novamente.');
            setLoading(false);
            return;
          } catch (e) {
            console.error('Erro ao parsear resposta:', e);
          }
        }
        
        // Se não conseguiu parsear, erro genérico
        setError('Erro ao ativar conta. Tente novamente.');
        setLoading(false);
        return;
      }

      // Verificar resposta de sucesso
      if (!data || data.error) {
        const errorMessage = data?.error || 'Erro ao ativar conta';
        setError(errorMessage);
        setLoading(false);
        return;
      }

      // Sucesso!
      setSuccess(true);
      toast.success('Conta ativada com sucesso!');
      
      // Redirecionar para login após 3 segundos
      setTimeout(() => {
        navigate('/login');
      }, 3000);

    } catch (err: any) {
      console.error('Erro ao ativar conta:', err);
      setError('Erro ao ativar conta. Tente novamente.');
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background to-muted flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <CheckCircle2 className="h-16 w-16 text-green-500" />
            </div>
            <CardTitle>Conta Ativada!</CardTitle>
            <CardDescription>
              Sua conta foi ativada com sucesso. Você será redirecionado para a página de login.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-4">
          <div className="flex justify-center">
            <AppLogo />
          </div>
          <div className="text-center">
            <CardTitle className="text-2xl">
              {step === 'validate' ? 'Ativar Conta' : 'Definir Senha'}
            </CardTitle>
            <CardDescription>
              {step === 'validate' 
                ? 'Insira o código de ativação que você recebeu'
                : `Olá, ${userName}! Escolha uma senha segura para sua conta`
              }
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent>
          {step === 'validate' ? (
            <form onSubmit={(e) => { e.preventDefault(); handleValidateCode(); }} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="code">Código de Ativação</Label>
                <div className="relative">
                  <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input
                    id="code"
                    type="text"
                    placeholder="Ex: CONV123456"
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    className="pl-10"
                    disabled={loading}
                    maxLength={20}
                  />
                </div>
              </div>

              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription className="whitespace-pre-line">{error}</AlertDescription>
                </Alert>
              )}

              <Button type="submit" className="w-full" disabled={loading || !code.trim()}>
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Validando...
                  </>
                ) : (
                  'Validar Código'
                )}
              </Button>

              <Button
                type="button"
                variant="ghost"
                className="w-full"
                onClick={() => navigate('/login')}
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Voltar para Login
              </Button>

              <Alert>
                <AlertDescription className="text-sm">
                  <strong>ℹ️ Primeira vez aqui?</strong>
                  <ol className="list-decimal list-inside mt-2 space-y-1">
                    <li>Digite o código que você recebeu</li>
                    <li>Clique em "Validar Código"</li>
                    <li>Defina sua senha de acesso</li>
                    <li>Pronto! Você poderá fazer login</li>
                  </ol>
                </AlertDescription>
              </Alert>
            </form>
          ) : (
            <form onSubmit={handleActivate} className="space-y-4">
              <Alert>
                <AlertDescription>
                  <strong>Email:</strong> {email}
                </AlertDescription>
              </Alert>

              <div className="space-y-2">
                <Label htmlFor="password">Nova Senha</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  placeholder="Mínimo 8 caracteres"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirmar Senha</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={loading}
                  placeholder="Digite a senha novamente"
                />
              </div>

              <Alert>
                <AlertDescription className="text-sm">
                  <strong>Requisitos da senha:</strong>
                  <ul className="list-disc list-inside mt-1 space-y-1">
                    <li>Mínimo 8 caracteres</li>
                    <li>Uma letra maiúscula</li>
                    <li>Uma letra minúscula</li>
                    <li>Um número</li>
                    <li>Um caractere especial (!@#$%^&*)</li>
                  </ul>
                </AlertDescription>
              </Alert>

              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <Button type="submit" className="w-full" disabled={loading || !password || !confirmPassword}>
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Ativando...
                  </>
                ) : (
                  'Ativar Conta'
                )}
              </Button>

              <Button
                type="button"
                variant="ghost"
                className="w-full"
                onClick={() => {
                  setStep('validate');
                  setPassword('');
                  setConfirmPassword('');
                  setError('');
                }}
                disabled={loading}
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Voltar
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ActivateAccount;
