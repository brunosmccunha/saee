
import React from 'react';
import MainLayout from '@/components/layout/MainLayout';

const Reports: React.FC = () => {
  return (
    <MainLayout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900">Relatórios</h1>
        <p className="text-gray-600">
          Gere e visualize relatórios sobre o progresso dos estudantes.
        </p>
        
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-gray-700">
            Esta página está em desenvolvimento. Aqui você poderá:
          </p>
          <ul className="list-disc pl-5 mt-2 space-y-1 text-gray-600">
            <li>Exportar dados em formatos PDF e Excel</li>
            <li>Visualizar o progresso dos estudantes</li>
            <li>Gerar estatísticas sobre os PEIs</li>
            <li>Filtrar relatórios por período, curso ou estudante</li>
            <li>Comparar o desenvolvimento dos estudantes ao longo do tempo</li>
          </ul>
        </div>
      </div>
    </MainLayout>
  );
};

export default Reports;
