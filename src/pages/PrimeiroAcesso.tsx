import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { validatePassword } from '@/components/users/userUtils';
import { Eye, EyeOff, Shield } from 'lucide-react';
import { useFirstAccessPasswordChange } from '@/hooks/useFirstAccessPasswordChange';

const PrimeiroAcesso: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const { changePasswordFirstAccess, loading: changingPassword } = useFirstAccessPasswordChange();
  
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const passwordRequirements = {
    length: newPassword.length >= 8,
    uppercase: /[A-Z]/.test(newPassword),
    lowercase: /[a-z]/.test(newPassword),
    number: /[0-9]/.test(newPassword),
    special: /[^A-Za-z0-9]/.test(newPassword)
  };

  const isPasswordValid = validatePassword(newPassword);
  const passwordsMatch = newPassword === confirmPassword && newPassword !== '';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('🔐 [PrimeiroAcesso] Iniciando alteração de senha...');
    
    if (!isPasswordValid || !passwordsMatch) {
      toast({
        variant: "destructive",
        title: "Senha inválida",
        description: "Por favor, atenda a todos os requisitos de senha."
      });
      return;
    }

    if (!user?.email) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Usuário não autenticado."
      });
      return;
    }

    // Mostrar toast de progresso
    toast({
      title: "Alterando senha...",
      description: "Por favor, aguarde. Isso pode levar alguns segundos.",
    });

    console.log('📞 [PrimeiroAcesso] Chamando changePasswordFirstAccess...');
    const success = await changePasswordFirstAccess(newPassword, confirmPassword, user.email);
    console.log('✅ [PrimeiroAcesso] Retorno:', success);
    
    if (success) {
      console.log('🔄 [PrimeiroAcesso] Redirecionando para /dashboard...');
      await new Promise(resolve => setTimeout(resolve, 1000));
      navigate('/dashboard', { replace: true });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-center">Primeiro Acesso</CardTitle>
          <CardDescription className="text-center">
            Por favor, altere sua senha temporária para uma senha forte e segura
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <Alert className="mb-6">
            <Shield className="h-4 w-4" />
            <AlertDescription>
              Sua senha será verificada em bancos de dados públicos de vazamentos para garantir a segurança.
            </AlertDescription>
          </Alert>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="newPassword">Nova Senha</Label>
              <div className="relative">
                <Input
                  id="newPassword"
                  type={showNewPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Digite sua nova senha"
                  required
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              
              <div className="mt-3 space-y-1.5 text-sm">
                <p className="font-medium text-foreground">A senha deve conter:</p>
                <div className="space-y-1">
                  <div className={`flex items-center gap-2 ${passwordRequirements.length ? 'text-green-600' : 'text-muted-foreground'}`}>
                    <span className="text-xs">{passwordRequirements.length ? '✓' : '○'}</span>
                    <span>Mínimo 8 caracteres</span>
                  </div>
                  <div className={`flex items-center gap-2 ${passwordRequirements.uppercase ? 'text-green-600' : 'text-muted-foreground'}`}>
                    <span className="text-xs">{passwordRequirements.uppercase ? '✓' : '○'}</span>
                    <span>Uma letra maiúscula</span>
                  </div>
                  <div className={`flex items-center gap-2 ${passwordRequirements.lowercase ? 'text-green-600' : 'text-muted-foreground'}`}>
                    <span className="text-xs">{passwordRequirements.lowercase ? '✓' : '○'}</span>
                    <span>Uma letra minúscula</span>
                  </div>
                  <div className={`flex items-center gap-2 ${passwordRequirements.number ? 'text-green-600' : 'text-muted-foreground'}`}>
                    <span className="text-xs">{passwordRequirements.number ? '✓' : '○'}</span>
                    <span>Um número</span>
                  </div>
                  <div className={`flex items-center gap-2 ${passwordRequirements.special ? 'text-green-600' : 'text-muted-foreground'}`}>
                    <span className="text-xs">{passwordRequirements.special ? '✓' : '○'}</span>
                    <span>Um caractere especial</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirmar Nova Senha</Label>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirme sua nova senha"
                  required
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              
              {confirmPassword && (
                <p className={`text-sm ${passwordsMatch ? 'text-green-600' : 'text-destructive'}`}>
                  {passwordsMatch ? '✓ As senhas coincidem' : '✗ As senhas não coincidem'}
                </p>
              )}
            </div>

            <Button 
              type="submit" 
              className="w-full" 
              disabled={!isPasswordValid || !passwordsMatch || changingPassword}
            >
              {changingPassword ? 'Alterando...' : 'Alterar Senha'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default PrimeiroAcesso;
