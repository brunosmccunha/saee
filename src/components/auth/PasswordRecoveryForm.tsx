
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import AppLogo from '../AppLogo';

const PasswordRecoveryForm: React.FC = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    // Simulate API call
    try {
      // Here we'll implement the actual password recovery logic later
      console.log('Password recovery attempt for:', email);
      
      setTimeout(() => {
        setLoading(false);
        setSubmitted(true);
        toast({
          title: "E-mail enviado",
          description: "Se o e-mail existir em nosso sistema, você receberá um link para recuperar sua senha.",
        });
      }, 1000);
    } catch (error) {
      console.error('Password recovery error:', error);
      toast({
        variant: "destructive",
        title: "Erro ao solicitar recuperação",
        description: "Não foi possível processar sua solicitação. Tente novamente mais tarde.",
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
        <CardTitle className="text-2xl font-bold">Recuperar Senha</CardTitle>
        <CardDescription>
          {!submitted 
            ? "Informe seu e-mail para receber instruções de recuperação de senha" 
            : "Verifique seu e-mail para instruções de recuperação de senha"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {!submitted ? (
          <form onSubmit={handleSubmit} className="space-y-4">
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
            <Button 
              type="submit" 
              className="w-full bg-brasil-green hover:bg-brasil-green/90" 
              disabled={loading}
            >
              {loading ? "Enviando..." : "Enviar Link de Recuperação"}
            </Button>
          </form>
        ) : (
          <div className="text-center space-y-4">
            <p className="text-sm text-gray-600">
              Se o e-mail informado existir em nosso sistema, você receberá um link para redefinir sua senha em instantes.
            </p>
            <p className="text-sm text-gray-600">
              Verifique também sua pasta de spam caso não encontre o e-mail na caixa de entrada.
            </p>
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
