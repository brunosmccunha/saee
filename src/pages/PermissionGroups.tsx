
import React from 'react';
import MainLayout from '@/components/layout/MainLayout';

const PermissionGroups: React.FC = () => {
  return (
    <MainLayout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900">Grupos de Permissão</h1>
        <p className="text-gray-600">
          Gerencie os grupos de permissão e perfis de acesso dos usuários do sistema.
        </p>
        
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-gray-700">
            Esta página está em desenvolvimento. Aqui você poderá:
          </p>
          <ul className="list-disc pl-5 mt-2 space-y-1 text-gray-600">
            <li>Criar novos grupos de permissão</li>
            <li>Editar grupos existentes</li>
            <li>Definir perfis dentro de cada grupo</li>
            <li>Configurar permissões específicas para cada perfil</li>
            <li>Atribuir usuários a perfis específicos</li>
          </ul>
        </div>
      </div>
    </MainLayout>
  );
};

export default PermissionGroups;
