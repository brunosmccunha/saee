import React, { useState } from 'react';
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
import { usePasswordChange } from '@/hooks/usePasswordChange';

const PrimeiroAcesso: React.FC = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const { changePassword, loading: changingPassword } = usePasswordChange();
  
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

    console.log('📞 [PrimeiroAcesso] Chamando changePassword do hook...');
    const success = await changePassword(currentPassword, newPassword, confirmPassword);
    console.log('✅ [PrimeiroAcesso] changePassword retornou:', success);
    
    if (success) {
      console.log('💾 [PrimeiroAcesso] Atualizando flag force_password_change no banco...');
      const { error: flagError } = await supabase
        .from('users')
        .update({ 
          force_password_change: false,
          last_password_reset: new Date().toISOString()
        })
        .eq('email', user.email);
      
      if (flagError) {
        console.error('❌ [PrimeiroAcesso] Erro ao atualizar flag:', flagError);
        toast({
          variant: "destructive",
          title: "Erro ao atualizar configurações",
          description: "Entre em contato com o administrador."
        });
      } else {
        console.log('✅ [PrimeiroAcesso] Flag atualizada com sucesso');
      }
      
      toast({
        title: "Senha alterada com sucesso!",
        description: "Você será redirecionado para o dashboard."
      });
      
      console.log('🔄 [PrimeiroAcesso] Redirecionando para /dashboard...');
      await new Promise(resolve => setTimeout(resolve, 500));
      window.location.href = '/dashboard';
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
              <Label htmlFor="currentPassword">Senha Temporária</Label>
              <div className="relative">
                <Input
                  id="currentPassword"
                  type={showCurrentPassword ? 'text' : 'password'}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Digite sua senha temporária"
                  required
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showCurrentPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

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
