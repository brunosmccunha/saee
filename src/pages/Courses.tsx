
import React from 'react';
import MainLayout from '@/components/layout/MainLayout';

const Courses: React.FC = () => {
  return (
    <MainLayout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900">Cursos</h1>
        <p className="text-gray-600">
          Cadastre e gerencie os cursos disponíveis no sistema.
        </p>
        
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-gray-700">
            Esta página está em desenvolvimento. Aqui você poderá:
          </p>
          <ul className="list-disc pl-5 mt-2 space-y-1 text-gray-600">
            <li>Visualizar todos os cursos cadastrados</li>
            <li>Adicionar novos cursos</li>
            <li>Editar informações de cursos existentes</li>
            <li>Excluir cursos que não são mais oferecidos</li>
            <li>Filtrar cursos por ano e semestre</li>
          </ul>
        </div>
      </div>
    </MainLayout>
  );
};

export default Courses;
