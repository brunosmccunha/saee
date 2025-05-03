
import React from 'react';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

interface CoursesHeaderProps {
  onAddClick: () => void;
}

const CoursesHeader: React.FC<CoursesHeaderProps> = ({ onAddClick }) => {
  return (
    <div className="flex justify-between items-center">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Cursos</h1>
        <p className="text-muted-foreground">
          Cadastre e gerencie os cursos disponíveis no sistema.
        </p>
      </div>
      <Button
        onClick={onAddClick}
        className="bg-brasil-green hover:bg-brasil-green/90"
      >
        <Plus className="mr-2 h-4 w-4" />
        Adicionar Curso
      </Button>
    </div>
  );
};

export default CoursesHeader;
