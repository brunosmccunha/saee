
import React from 'react';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';

interface CoursesHeaderProps {
  onAddClick: () => void;
}

const CoursesHeader: React.FC<CoursesHeaderProps> = ({ onAddClick }) => {
  const isMobile = useIsMobile();

  return (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
      <div>
        <h1 className={`${isMobile ? 'text-xl' : 'text-2xl'} font-bold tracking-tight`}>Cursos</h1>
        <p className={`text-muted-foreground ${isMobile ? 'text-sm' : 'text-base'}`}>
          Cadastre e gerencie os cursos disponíveis no sistema.
        </p>
      </div>
      <Button
        onClick={onAddClick}
        className={`bg-brasil-green hover:bg-brasil-green/90 ${isMobile ? 'w-full text-sm' : ''}`}
        size={isMobile ? 'sm' : 'default'}
      >
        <Plus className={`mr-2 ${isMobile ? 'h-3 w-3' : 'h-4 w-4'}`} />
        Adicionar Curso
      </Button>
    </div>
  );
};

export default CoursesHeader;
