
import React from 'react';
import MainLayout from '@/components/layout/MainLayout';

const PEIModules: React.FC = () => {
  return (
    <MainLayout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900">Módulos PEI</h1>
        <p className="text-gray-600">
          Gerencie os módulos dos Planos Educacionais Individualizados.
        </p>
        
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-gray-700">
            Esta página está em desenvolvimento. Aqui você poderá gerenciar as 11 abas dos módulos PEI:
          </p>
          <ol className="list-decimal pl-5 mt-2 space-y-1 text-gray-600">
            <li>Informações educacionais atuais</li>
            <li>Autorização para avaliação e elaboração do Plano Educacional Individualizado (PEI)</li>
            <li>Dados pessoais do estudante com deficiência</li>
            <li>Dados pessoais da família do estudante com deficiência</li>
            <li>Escolarização prévia do estudante com deficiência informada pela família</li>
            <li>Escolarização do estudante com deficiência informada pela instituição de ensino anterior</li>
            <li>Etapas para elaboração do Plano Educacional Individualizado</li>
            <li>Componentes curriculares e validade do PEI</li>
            <li>Equipe para elaboração do PEI</li>
            <li>Caracterização do estudante com deficiência na sala de aula comum</li>
            <li>Elaboração do Plano de Ação do PEI</li>
          </ol>
        </div>
      </div>
    </MainLayout>
  );
};

export default PEIModules;
