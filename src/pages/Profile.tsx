
import React, { useState, useEffect } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import { useAuth } from '@/context/AuthContext';
import { useUsers } from '@/hooks/useUsers';
import { usePasswordChange } from '@/hooks/usePasswordChange';

const Profile: React.FC = () => {
  const { user } = useAuth();
  const { users, updateUser, loading: usersLoading } = useUsers();
  const { changePassword, loading: passwordLoading } = usePasswordChange();
  
  // Find current logged user data
  const currentUser = users.find(u => u.email === user?.email);
  
  // Form states
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const handlePasswordChange = async () => {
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
        <h1 className="text-3xl font-bold text-gray-900">Meu Perfil</h1>
        <p className="text-gray-600">
          Visualize e edite as informações do seu perfil.
        </p>
        
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Informações Pessoais</h2>
          
          <div className="space-y-4">
            <div>
              <p className="text-sm font-medium text-gray-500">Nome</p>
              <p className="text-gray-900">{currentUser.name}</p>
            </div>
            
            <div>
              <p className="text-sm font-medium text-gray-500">E-mail</p>
              <p className="text-gray-900">{currentUser.email}</p>
            </div>
            
            <div>
              <p className="text-sm font-medium text-gray-500">Tipo de Usuário</p>
              <p className="text-gray-900">{currentUser.type}</p>
            </div>
            
            <div>
              <p className="text-sm font-medium text-gray-500">Matrícula/CPF</p>
              <p className="text-gray-900">{currentUser.identifier}</p>
            </div>
            
            <div>
              <p className="text-sm font-medium text-gray-500">Data de Cadastro</p>
              <p className="text-gray-900">
                {new Date(currentUser.created_at).toLocaleDateString('pt-BR')}
              </p>
            </div>
          </div>
          
          <div className="mt-6 pt-6 border-t border-gray-200">
            <h2 className="text-xl font-semibold mb-4">Alterar Senha</h2>
            <p className="text-gray-600 mb-4">
              Para alterar sua senha, preencha os campos abaixo:
            </p>
            
            <div className="space-y-4">
              <div>
                <label htmlFor="current-password" className="block text-sm font-medium text-gray-700">
                  Senha Atual
                </label>
                <input
                  type="password"
                  id="current-password"
                  value={passwordForm.currentPassword}
                  onChange={(e) => setPasswordForm({...passwordForm, currentPassword: e.target.value})}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-brasil-green focus:ring-brasil-green"
                />
              </div>
              
              <div>
                <label htmlFor="new-password" className="block text-sm font-medium text-gray-700">
                  Nova Senha
                </label>
                <input
                  type="password"
                  id="new-password"
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm({...passwordForm, newPassword: e.target.value})}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-brasil-green focus:ring-brasil-green"
                />
              </div>
              
              <div>
                <label htmlFor="confirm-password" className="block text-sm font-medium text-gray-700">
                  Confirmar Nova Senha
                </label>
                <input
                  type="password"
                  id="confirm-password"
                  value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm({...passwordForm, confirmPassword: e.target.value})}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-brasil-green focus:ring-brasil-green"
                />
              </div>
              
              <button
                type="button"
                onClick={handlePasswordChange}
                disabled={passwordLoading}
                className="bg-brasil-green text-white px-4 py-2 rounded-md hover:bg-brasil-green/90 transition-colors disabled:opacity-50"
              >
                {passwordLoading ? 'Alterando...' : 'Alterar Senha'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default Profile;
