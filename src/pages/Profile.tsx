
import React, { useState } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import { useAuth } from '@/context/AuthContext';
import { useUsers } from '@/hooks/useUsers';
import { usePasswordChange } from '@/hooks/usePasswordChange';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';

const Profile: React.FC = () => {
  const { user } = useAuth();
  const { users, loading: usersLoading } = useUsers();
  const { changePassword, loading: passwordLoading } = usePasswordChange();
  
  // Find current logged user data
  const currentUser = users.find(u => u.email === user?.email);
  
  // Form states
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const success = await changePassword(
      passwordForm.currentPassword,
      passwordForm.newPassword,
      passwordForm.confirmPassword
    );
    
    if (success) {
      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    }
  };

  // Show loading state while user data is being fetched
  if (usersLoading || !currentUser) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="animate-spin h-8 w-8 border-4 border-brasil-green border-t-transparent rounded-full"></div>
          <span className="ml-2 text-gray-600">Carregando dados do perfil...</span>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Meu Perfil</h1>
          <p className="text-gray-600">
            Visualize e edite as informações do seu perfil.
          </p>
        </div>
        
        <Card>
          <CardHeader>
            <CardTitle>Informações Pessoais</CardTitle>
            <CardDescription>
              Suas informações básicas de cadastro
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label className="text-sm font-medium text-gray-500">Nome</Label>
                <p className="text-gray-900 mt-1">{currentUser.name}</p>
              </div>
              
              <div>
                <Label className="text-sm font-medium text-gray-500">E-mail</Label>
                <p className="text-gray-900 mt-1">{currentUser.email}</p>
              </div>
              
              <div>
                <Label className="text-sm font-medium text-gray-500">Tipo de Usuário</Label>
                <p className="text-gray-900 mt-1">{currentUser.type}</p>
              </div>
              
              <div>
                <Label className="text-sm font-medium text-gray-500">Matrícula/CPF</Label>
                <p className="text-gray-900 mt-1">{currentUser.identifier}</p>
              </div>
              
              <div>
                <Label className="text-sm font-medium text-gray-500">Data de Cadastro</Label>
                <p className="text-gray-900 mt-1">
                  {new Date(currentUser.created_at).toLocaleDateString('pt-BR')}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Alterar Senha</CardTitle>
            <CardDescription>
              Para alterar sua senha, preencha os campos abaixo
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handlePasswordChange} className="space-y-4">
              <div>
                <Label htmlFor="current-password">Senha Atual</Label>
                <Input
                  type="password"
                  id="current-password"
                  value={passwordForm.currentPassword}
                  onChange={(e) => setPasswordForm({...passwordForm, currentPassword: e.target.value})}
                  className="mt-1"
                  required
                />
              </div>
              
              <div>
                <Label htmlFor="new-password">Nova Senha</Label>
                <Input
                  type="password"
                  id="new-password"
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm({...passwordForm, newPassword: e.target.value})}
                  className="mt-1"
                  required
                  minLength={8}
                />
                <p className="text-xs text-gray-500 mt-1">
                  A senha deve ter pelo menos 8 caracteres
                </p>
              </div>
              
              <div>
                <Label htmlFor="confirm-password">Confirmar Nova Senha</Label>
                <Input
                  type="password"
                  id="confirm-password"
                  value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm({...passwordForm, confirmPassword: e.target.value})}
                  className="mt-1"
                  required
                />
              </div>
              
              <Button
                type="submit"
                disabled={passwordLoading}
                className="bg-brasil-green text-white hover:bg-brasil-green/90"
              >
                {passwordLoading ? 'Alterando...' : 'Alterar Senha'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
};

export default Profile;
