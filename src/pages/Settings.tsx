
import React from 'react';
import MainLayout from '@/components/layout/MainLayout';

const Settings: React.FC = () => {
  return (
    <MainLayout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900">Configurações</h1>
        <p className="text-gray-600">
          Gerencie as configurações do sistema e do seu perfil.
        </p>
        
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-gray-700">
            Esta página está em desenvolvimento. Aqui você poderá:
          </p>
          <ul className="list-disc pl-5 mt-2 space-y-1 text-gray-600">
            <li>Editar seu perfil de usuário</li>
            <li>Alterar sua senha</li>
            <li>Configurar preferências de notificações</li>
            <li>Personalizar a interface do sistema</li>
            <li>Gerenciar configurações gerais do sistema (administradores)</li>
          </ul>
        </div>
      </div>
    </MainLayout>
  );
};

export default Settings;
