
import React from 'react';
import MainLayout from '@/components/layout/MainLayout';

const Profile: React.FC = () => {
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
              <p className="text-gray-900">Usuário do Sistema</p>
            </div>
            
            <div>
              <p className="text-sm font-medium text-gray-500">E-mail</p>
              <p className="text-gray-900">usuario@email.com</p>
            </div>
            
            <div>
              <p className="text-sm font-medium text-gray-500">Tipo de Usuário</p>
              <p className="text-gray-900">Servidor</p>
            </div>
            
            <div>
              <p className="text-sm font-medium text-gray-500">Matrícula/CPF</p>
              <p className="text-gray-900">1234567</p>
            </div>
            
            <div>
              <p className="text-sm font-medium text-gray-500">Grupo e Perfil</p>
              <p className="text-gray-900">Básico - Administrador</p>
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
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-brasil-green focus:ring-brasil-green"
                />
              </div>
              
              <button
                type="button"
                className="bg-brasil-green text-white px-4 py-2 rounded-md hover:bg-brasil-green/90 transition-colors"
              >
                Alterar Senha
              </button>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default Profile;
