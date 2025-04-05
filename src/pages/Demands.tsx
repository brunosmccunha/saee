
import React from 'react';
import MainLayout from '@/components/layout/MainLayout';

const Demands: React.FC = () => {
  return (
    <MainLayout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900">Demandas</h1>
        <p className="text-gray-600">
          Crie e monitore demandas relacionadas aos PEIs dos estudantes.
        </p>
        
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-gray-700">
            Esta página está em desenvolvimento. Aqui você poderá:
          </p>
          <ul className="list-disc pl-5 mt-2 space-y-1 text-gray-600">
            <li>Criar novas demandas associadas aos PEIs</li>
            <li>Acompanhar o status das demandas existentes</li>
            <li>Receber notificações sobre pendências e atualizações</li>
            <li>Atribuir responsáveis para cada demanda</li>
            <li>Definir prazos e prioridades</li>
          </ul>
        </div>
      </div>
    </MainLayout>
  );
};

export default Demands;
