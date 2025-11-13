
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Eye, EyeOff, CheckCircle, Shield } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import { checkPasswordLeak } from '@/lib/passwordLeakCheck';
import AppLogo from '../AppLogo';

const PasswordStrengthIndicator: React.FC<{ password: string }> = ({ password }) => {
  const calculateStrength = (password: string): number => {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;
    return strength;
  };

  const strength = calculateStrength(password);
  const getColor = () => {
    if (strength <= 2) return 'bg-red-500';
    if (strength <= 4) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  return (
    <div className="mt-2">
      <div className="h-1 w-full bg-gray-200 rounded-full overflow-hidden">
        <div 
          className={`h-full ${getColor()} transition-all duration-300`} 
          style={{ width: `${(strength / 5) * 100}%` }} 
        />
      </div>
      <div className="flex justify-between mt-1 text-xs text-gray-500">
        <span>Fraca</span>
        <span>Média</span>
        <span>Forte</span>
      </div>
    </div>
  );
};

const ResetPasswordForm: React.FC = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  const validatePassword = (password: string): boolean => {
    const hasMinLength = password.length >= 8;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecialChar = /[^A-Za-z0-9]/.test(password);
    
    return hasMinLength && hasUpperCase && hasLowerCase && hasNumber && hasSpecialChar;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validatePassword(password)) {
      toast({
        variant: "destructive",
        title: "Senha inválida",
        description: "A senha deve ter pelo menos 8 caracteres, uma letra maiúscula, uma minúscula, um número e um caractere especial.",
      });
      return;
    }
    
    if (password !== confirmPassword) {
      toast({
        variant: "destructive",
        title: "Senhas não coincidem",
        description: "A senha e a confirmação de senha devem ser idênticas.",
      });
      return;
    }
    
    setLoading(true);
    
    try {
      // Verificar se senha está em vazamentos de dados públicos
      const leakCheck = await checkPasswordLeak(password);
      
      if (leakCheck.isLeaked) {
        toast({
          variant: "destructive",
          title: "⚠️ Senha Comprometida",
          description: `Esta senha foi encontrada ${leakCheck.count.toLocaleString('pt-BR')} vezes em vazamentos públicos. Escolha outra senha mais segura.`,
        });
        setLoading(false);
        return;
      }
      
      // Here we'll implement the actual password reset logic later
      console.log('Password reset with token:', token);
      
      setTimeout(() => {
        setLoading(false);
        setSuccess(true);
        toast({
          title: "Senha redefinida com sucesso",
          description: "Sua senha foi alterada. Você já pode fazer login com a nova senha.",
        });
      }, 1000);
    } catch (error) {
      console.error('Password reset error:', error);
      toast({
        variant: "destructive",
        title: "Erro ao redefinir senha",
        description: "Não foi possível redefinir sua senha. O link pode ter expirado.",
      });
      setLoading(false);
    }
  };

  const passwordRequirements = [
    { label: 'Pelo menos 8 caracteres', check: password.length >= 8 },
    { label: 'Pelo menos uma letra maiúscula', check: /[A-Z]/.test(password) },
    { label: 'Pelo menos uma letra minúscula', check: /[a-z]/.test(password) },
    { label: 'Pelo menos um número', check: /[0-9]/.test(password) },
    { label: 'Pelo menos um caractere especial', check: /[^A-Za-z0-9]/.test(password) },
  ];

  if (success) {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardHeader className="space-y-2 text-center">
          <div className="flex justify-center mb-6">
            <AppLogo />
          </div>
          <div className="flex justify-center text-green-500 mb-2">
            <CheckCircle size={50} />
          </div>
          <CardTitle className="text-2xl font-bold">Senha Redefinida</CardTitle>
          <CardDescription>
            Sua senha foi alterada com sucesso. Agora você pode fazer login com sua nova senha.
          </CardDescription>
        </CardHeader>
        <CardFooter className="flex justify-center p-6">
          <Button
            onClick={() => navigate('/login')}
            className="bg-brasil-green hover:bg-brasil-green/90"
          >
            Ir para Login
          </Button>
        </CardFooter>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="space-y-2 text-center">
        <div className="flex justify-center mb-6">
          <AppLogo />
        </div>
        <CardTitle className="text-2xl font-bold">Redefinir Senha</CardTitle>
        <CardDescription>
          Crie uma nova senha segura para sua conta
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
          <div className="space-y-2">
            <Label htmlFor="password">Nova Senha</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="********"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            <PasswordStrengthIndicator password={password} />
            
            <div className="mt-2 space-y-1">
              <p className="text-sm font-medium text-gray-700 mb-1">Requisitos:</p>
              {passwordRequirements.map((req, index) => (
                <div key={index} className="flex items-center text-sm">
                  <span className={`mr-2 ${req.check ? 'text-green-500' : 'text-gray-400'}`}>
                    <CheckCircle size={14} />
                  </span>
                  <span className={req.check ? 'text-gray-700' : 'text-gray-500'}>
                    {req.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirmar Senha</Label>
            <div className="relative">
              <Input
                id="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                placeholder="********"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
              >
                {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {confirmPassword && password !== confirmPassword && (
              <p className="text-sm text-red-500 mt-1">As senhas não coincidem</p>
            )}
          </div>
          
          <Button 
            type="submit" 
            className="w-full bg-brasil-green hover:bg-brasil-green/90" 
            disabled={loading}
          >
            {loading ? "Atualizando..." : "Redefinir Senha"}
          </Button>
        </form>
      </CardContent>
      <CardFooter className="flex justify-center border-t p-4">
        <Link to="/login" className="text-brasil-green hover:underline">
          Voltar para o login
        </Link>
      </CardFooter>
    </Card>
  );
};

export default ResetPasswordForm;
