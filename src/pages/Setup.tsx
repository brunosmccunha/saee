import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Shield, CheckCircle2, XCircle, Eye, EyeOff, AlertTriangle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

const Setup: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  
  // Estados de verificação
  const [checking, setChecking] = useState(true);
  const [hasAdmin, setHasAdmin] = useState<boolean | null>(null);
  const [checkError, setCheckError] = useState<string | null>(null);
  
  // Estados do formulário
  const [setupToken, setSetupToken] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  
  // Validação de senha
  const passwordStrength = {
    hasMinLength: password.length >= 8,
    hasUppercase: /[A-Z]/.test(password),
    hasLowercase: /[a-z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasSpecial: /[!@#$%^&*(),.?":{}|<>]/.test(password),
  };
  
  const passwordIsStrong = Object.values(passwordStrength).filter(Boolean).length >= 4;
  const passwordsMatch = password === confirmPassword && confirmPassword.length > 0;
  
  // Validação de email
  const emailIsValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  
  // Formulário válido
  const formIsValid = 
    setupToken.trim().length > 0 &&
    name.trim().length >= 3 &&
    emailIsValid &&
    passwordIsStrong &&
    passwordsMatch &&
    acceptTerms;

  // Verificar se já existe administrador
  useEffect(() => {
    const checkForAdmin = async () => {
      try {
        console.log('🔍 [Setup] Verificando se já existe administrador...');
        
        // Buscar grupo "Administração Geral"
        const { data: adminGroup, error: groupError } = await supabase
          .from('groups')
          .select('id')
          .eq('name', 'Administração Geral')
          .maybeSingle();
        
        if (groupError) {
          console.error('❌ [Setup] Erro ao buscar grupo:', groupError);
          setCheckError('Erro ao verificar configuração do sistema. O banco de dados pode não estar configurado corretamente.');
          setChecking(false);
          return;
        }
        
        if (!adminGroup) {
          console.log('⚠️ [Setup] Grupo "Administração Geral" não encontrado - migrations podem não ter sido aplicadas');
          setCheckError('O sistema não está configurado corretamente. Execute as migrations do Supabase primeiro.');
          setChecking(false);
          return;
        }
        
        // Verificar se há usuários na tabela users com tipo Administrador
        const { count, error: usersError } = await (supabase
          .from('users') as any)
          .select('id', { count: 'exact', head: true })
          .eq('type', 'Administrador')
          .eq('active', true);
        
        if (usersError) {
          console.error('❌ [Setup] Erro ao verificar usuários admin:', usersError);
          // Em caso de erro, permitir setup (edge function fará validação final)
          setHasAdmin(false);
          setChecking(false);
          return;
        }
        
        const adminExists = (count ?? 0) > 0;
        console.log(`✅ [Setup] Verificação concluída. Admin existe: ${adminExists}`);
        
        setHasAdmin(adminExists);
        setChecking(false);
        
      } catch (error) {
        console.error('❌ [Setup] Erro inesperado:', error);
        setCheckError('Erro inesperado ao verificar o sistema.');
        setChecking(false);
      }
    };
    
    checkForAdmin();
  }, []);

  // Handler do formulário
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formIsValid) return;
    
    setIsSubmitting(true);
    setSubmitError(null);
    
    try {
      console.log('🚀 [Setup] Iniciando criação do administrador...');
      
      // Chamar edge function para criar admin
      const response = await fetch(
        `https://iecczpuwbxwhysgwwngd.supabase.co/functions/v1/initial-setup`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-setup-token': setupToken.trim(),
            'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImllY2N6cHV3Ynh3aHlzZ3d3bmdkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDM4OTAyMTEsImV4cCI6MjA1OTQ2NjIxMX0.WHUHOXz6avIUYJ82cN-pXuItslX9wcoQrZsipaLBq6k',
          },
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password,
          }),
        }
      );
      
      const result = await response.json();
      
      if (!response.ok) {
        console.error('❌ [Setup] Erro da API:', result);
        throw new Error(result.error || 'Erro ao criar administrador');
      }
      
      console.log('✅ [Setup] Administrador criado com sucesso!');
      
      toast({
        title: 'Administrador criado com sucesso!',
        description: 'Você já pode fazer login com as credenciais informadas.',
      });
      
      // Redirecionar para login após 2 segundos
      setTimeout(() => {
        navigate('/login');
      }, 2000);
      
    } catch (error: any) {
      console.error('❌ [Setup] Erro ao criar admin:', error);
      setSubmitError(error.message || 'Erro ao criar administrador. Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Estado de carregamento
  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-brasil-green/10 via-background to-brasil-blue/10">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center gap-4">
              <Loader2 className="h-8 w-8 animate-spin text-brasil-green" />
              <p className="text-muted-foreground">Verificando configuração do sistema...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Erro na verificação
  if (checkError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-destructive/10 via-background to-destructive/5 p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <div className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-6 w-6" />
              <CardTitle>Erro de Configuração</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <Alert variant="destructive">
              <AlertDescription>{checkError}</AlertDescription>
            </Alert>
            <div className="mt-4 text-sm text-muted-foreground">
              <p className="font-medium mb-2">Possíveis soluções:</p>
              <ol className="list-decimal list-inside space-y-1">
                <li>Verifique se o projeto Supabase está configurado</li>
                <li>Execute as migrations: <code className="bg-muted px-1 rounded">supabase db push</code></li>
                <li>Consulte a documentação em INSTALACAO.md</li>
              </ol>
            </div>
          </CardContent>
          <CardFooter>
            <Button 
              variant="outline" 
              className="w-full"
              onClick={() => window.location.reload()}
            >
              Tentar Novamente
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  // Sistema já configurado
  if (hasAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-brasil-green/10 via-background to-brasil-blue/10 p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <div className="flex items-center gap-2 text-brasil-green">
              <CheckCircle2 className="h-6 w-6" />
              <CardTitle>Sistema já Configurado</CardTitle>
            </div>
            <CardDescription>
              Este sistema já possui um administrador configurado.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Se você precisa de acesso, entre em contato com o administrador do sistema
              para solicitar suas credenciais.
            </p>
          </CardContent>
          <CardFooter>
            <Button 
              className="w-full bg-brasil-green hover:bg-brasil-green/90"
              onClick={() => navigate('/login')}
            >
              Ir para o Login
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  // Formulário de setup
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-brasil-green/10 via-background to-brasil-blue/10 p-4">
      <Card className="w-full max-w-lg">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-brasil-green/10">
            <Shield className="h-8 w-8 text-brasil-green" />
          </div>
          <CardTitle className="text-2xl">Configuração Inicial do SAEE</CardTitle>
          <CardDescription>
            Crie o primeiro administrador do sistema para começar a usar o SAEE.
          </CardDescription>
        </CardHeader>
        
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            {submitError && (
              <Alert variant="destructive">
                <AlertDescription>{submitError}</AlertDescription>
              </Alert>
            )}
            
            {/* Código de instalação */}
            <div className="space-y-2">
              <Label htmlFor="setupToken">Código de instalação *</Label>
              <Input
                id="setupToken"
                type="password"
                placeholder="Definido pelo responsável técnico (INITIAL_SETUP_TOKEN)"
                value={setupToken}
                onChange={(e) => setSetupToken(e.target.value)}
                disabled={isSubmitting}
                required
              />
            </div>

            {/* Nome */}
            <div className="space-y-2">
              <Label htmlFor="name">Nome Completo *</Label>
              <Input
                id="name"
                type="text"
                placeholder="Digite seu nome completo"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={isSubmitting}
                required
              />
              {name.length > 0 && name.length < 3 && (
                <p className="text-xs text-destructive">Nome deve ter pelo menos 3 caracteres</p>
              )}
            </div>
            
            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="email">E-mail Institucional *</Label>
              <Input
                id="email"
                type="email"
                placeholder="seu.email@instituicao.edu.br"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isSubmitting}
                required
              />
              {email.length > 0 && !emailIsValid && (
                <p className="text-xs text-destructive">E-mail inválido</p>
              )}
            </div>
            
            {/* Senha */}
            <div className="space-y-2">
              <Label htmlFor="password">Senha *</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Mínimo 8 caracteres"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isSubmitting}
                  required
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  onClick={() => setShowPassword(!showPassword)}
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              
              {/* Indicador de força da senha */}
              {password.length > 0 && (
                <div className="space-y-1 mt-2">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4].map((level) => (
                      <div
                        key={level}
                        className={`h-1 flex-1 rounded-full transition-colors ${
                          Object.values(passwordStrength).filter(Boolean).length >= level
                            ? level <= 2
                              ? 'bg-destructive'
                              : level === 3
                              ? 'bg-yellow-500'
                              : 'bg-brasil-green'
                            : 'bg-muted'
                        }`}
                      />
                    ))}
                  </div>
                  <ul className="text-xs space-y-0.5 text-muted-foreground">
                    <li className={passwordStrength.hasMinLength ? 'text-brasil-green' : ''}>
                      {passwordStrength.hasMinLength ? '✓' : '○'} Mínimo 8 caracteres
                    </li>
                    <li className={passwordStrength.hasUppercase ? 'text-brasil-green' : ''}>
                      {passwordStrength.hasUppercase ? '✓' : '○'} Letra maiúscula
                    </li>
                    <li className={passwordStrength.hasLowercase ? 'text-brasil-green' : ''}>
                      {passwordStrength.hasLowercase ? '✓' : '○'} Letra minúscula
                    </li>
                    <li className={passwordStrength.hasNumber ? 'text-brasil-green' : ''}>
                      {passwordStrength.hasNumber ? '✓' : '○'} Número
                    </li>
                    <li className={passwordStrength.hasSpecial ? 'text-brasil-green' : ''}>
                      {passwordStrength.hasSpecial ? '✓' : '○'} Caractere especial
                    </li>
                  </ul>
                </div>
              )}
            </div>
            
            {/* Confirmar Senha */}
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirmar Senha *</Label>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder="Repita a senha"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={isSubmitting}
                  required
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  tabIndex={-1}
                >
                  {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {confirmPassword.length > 0 && !passwordsMatch && (
                <p className="text-xs text-destructive">As senhas não coincidem</p>
              )}
              {passwordsMatch && (
                <p className="text-xs text-brasil-green">✓ Senhas coincidem</p>
              )}
            </div>
            
            {/* Termos */}
            <div className="flex items-start gap-2 pt-2">
              <Checkbox
                id="terms"
                checked={acceptTerms}
                onCheckedChange={(checked) => setAcceptTerms(checked as boolean)}
                disabled={isSubmitting}
              />
              <Label htmlFor="terms" className="text-sm leading-relaxed cursor-pointer">
                Declaro que li e aceito os termos de uso do sistema. Entendo que serei o
                administrador principal e responsável pela gestão do SAEE nesta instituição.
              </Label>
            </div>
          </CardContent>
          
          <CardFooter className="flex flex-col gap-4">
            <Button
              type="submit"
              className="w-full bg-brasil-green hover:bg-brasil-green/90"
              disabled={!formIsValid || isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Criando Administrador...
                </>
              ) : (
                'Criar Administrador e Iniciar'
              )}
            </Button>
            
            <p className="text-xs text-center text-muted-foreground">
              Após criar o administrador, você será redirecionado para a página de login.
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
};

export default Setup;
