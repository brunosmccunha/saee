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
import { checkPasswordLeak } from '@/lib/passwordLeakCheck';
import { Eye, EyeOff, Shield } from 'lucide-react';

const PrimeiroAcesso: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Validação de senha forte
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
    
    if (!isPasswordValid || !passwordsMatch) {
      toast({
        variant: "destructive",
        title: "Senha inválida",
        description: "Por favor, atenda a todos os requisitos de senha."
      });
      return;
    }

    setLoading(true);

    try {
      // Verificar se usuário está autenticado
      if (!user?.email) {
        throw new Error('Usuário não autenticado');
      }

      // Verificar se senha está em vazamentos de dados públicos
      const leakCheck = await checkPasswordLeak(newPassword);
      
      if (leakCheck.isLeaked) {
        toast({
          variant: "destructive",
          title: "⚠️ Senha Comprometida",
          description: `Esta senha foi encontrada ${leakCheck.count.toLocaleString('pt-BR')} vezes em vazamentos de dados. Use uma senha mais segura.`,
        });
        setLoading(false);
        return;
      }

      // Verificar senha atual antes de atualizar
      const { error: verifyError } = await supabase.auth.updateUser({
        password: newPassword
      });

      if (verifyError) {
        // Se houver erro de senha incorreta
        if (verifyError.message.includes('Invalid') || verifyError.message.includes('same')) {
          toast({
            variant: "destructive",
            title: "Erro ao atualizar senha",
            description: "Verifique se a senha atual está correta."
          });
        } else {
          throw verifyError;
        }
        setLoading(false);
        return;
      }

      // Buscar userId da tabela users primeiro
      const { data: currentUserData, error: fetchError } = await supabase
        .from('users')
        .select('id')
        .eq('email', user.email)
        .single();

      if (fetchError || !currentUserData) {
        console.error('❌ [PrimeiroAcesso] Erro ao buscar userId:', fetchError);
        throw new Error('Não foi possível identificar o usuário no sistema');
      }

      console.log('✅ [PrimeiroAcesso] userId encontrado:', currentUserData.id);

      // Atualizar flag force_password_change usando ID correto
      const { error: flagError, status, statusText, count } = await supabase
        .from('users')
        .update({
          force_password_change: false,
          last_password_reset: new Date().toISOString()
        })
        .eq('id', currentUserData.id); // ✅ Usar ID ao invés de email

      console.log('📊 [PrimeiroAcesso] Update resultado:', { 
        status, 
        statusText, 
        count, 
        error: flagError,
        userId: currentUserData.id
      });

      if (flagError) {
        console.error('❌ [PrimeiroAcesso] Erro ao atualizar flag:', flagError);
        toast({
          variant: "destructive",
          title: "Erro ao atualizar configurações",
          description: flagError.message
        });
        throw flagError;
      }

      // ✅ Verificar se alguma linha foi afetada
      if (count === 0) {
        console.error('⚠️ [PrimeiroAcesso] Nenhuma linha atualizada!');
        toast({
          variant: "destructive",
          title: "Erro de atualização",
          description: "Não foi possível atualizar suas configurações. Tente novamente."
        });
        throw new Error('Update não afetou nenhuma linha');
      }

      console.log('✅ [PrimeiroAcesso] Flag force_password_change atualizada com sucesso');

      toast({
        title: "✅ Senha alterada com sucesso!",
        description: "Você será redirecionado para o dashboard."
      });

      // Aguardar 1 segundo para garantir propagação
      await new Promise(resolve => setTimeout(resolve, 1000));

      // ✅ Forçar reload completo para AuthContext pegar novos dados
      window.location.reload();

    } catch (error: any) {
      console.error('Erro ao alterar senha:', error);
      toast({
        variant: "destructive",
        title: "Erro ao alterar senha",
        description: error.message
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="max-w-md w-full">
        <CardHeader>
          <CardTitle>🔐 Primeiro Acesso</CardTitle>
          <CardDescription>
            Por segurança, você precisa criar uma nova senha antes de continuar.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <Alert className="mb-4">
            <Shield className="h-4 w-4" />
            <AlertDescription>
              O sistema verifica automaticamente se sua senha foi comprometida em vazamentos de dados conhecidos (HaveIBeenPwned).
            </AlertDescription>
          </Alert>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Campo senha atual */}
            <div className="space-y-2">
              <Label htmlFor="currentPassword">Senha Temporária</Label>
              <div className="relative">
                <Input
                  id="currentPassword"
                  type={showCurrentPassword ? "text" : "password"}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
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

            {/* Campo nova senha */}
            <div className="space-y-2">
              <Label htmlFor="newPassword">Nova Senha</Label>
              <div className="relative">
                <Input
                  id="newPassword"
                  type={showNewPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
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
            </div>

            {/* Requisitos de senha */}
            {newPassword && (
              <div className="space-y-1 text-sm">
                <p className="font-semibold">Requisitos da senha:</p>
                <ul className="space-y-1">
                  <li className={passwordRequirements.length ? 'text-green-600' : 'text-muted-foreground'}>
                    {passwordRequirements.length ? '✅' : '⭕'} Mínimo de 8 caracteres
                  </li>
                  <li className={passwordRequirements.uppercase ? 'text-green-600' : 'text-muted-foreground'}>
                    {passwordRequirements.uppercase ? '✅' : '⭕'} Pelo menos uma letra maiúscula
                  </li>
                  <li className={passwordRequirements.lowercase ? 'text-green-600' : 'text-muted-foreground'}>
                    {passwordRequirements.lowercase ? '✅' : '⭕'} Pelo menos uma letra minúscula
                  </li>
                  <li className={passwordRequirements.number ? 'text-green-600' : 'text-muted-foreground'}>
                    {passwordRequirements.number ? '✅' : '⭕'} Pelo menos um número
                  </li>
                  <li className={passwordRequirements.special ? 'text-green-600' : 'text-muted-foreground'}>
                    {passwordRequirements.special ? '✅' : '⭕'} Pelo menos um caractere especial (!@#$%&*)
                  </li>
                </ul>
              </div>
            )}

            {/* Confirmar senha */}
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirmar Nova Senha</Label>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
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
              {confirmPassword && !passwordsMatch && (
                <p className="text-sm text-destructive mt-1">As senhas não conferem</p>
              )}
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={loading || !isPasswordValid || !passwordsMatch}
            >
              {loading ? "Alterando..." : "Alterar Senha e Continuar"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default PrimeiroAcesso;
