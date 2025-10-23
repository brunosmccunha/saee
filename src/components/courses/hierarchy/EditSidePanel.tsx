import React from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { CourseYear, CourseSemester } from '@/types/courseTypes';
import { Discipline } from '@/types/courseTypes';

interface EditSidePanelProps {
  isOpen: boolean;
  onClose: () => void;
  editType: 'year' | 'semester' | 'discipline' | null;
  editData: CourseYear | CourseSemester | { discipline: Discipline; semesterId: string } | null;
  onSave?: (data: any) => void;
}

export const EditSidePanel: React.FC<EditSidePanelProps> = ({
  isOpen,
  onClose,
  editType,
  editData,
  onSave,
}) => {
  const getTitle = () => {
    if (!editType || !editData) return 'Editar';
    
    switch (editType) {
      case 'year':
        return `Editar Ano ${(editData as CourseYear).year}`;
      case 'semester':
        return `Editar ${(editData as CourseSemester).semester}º Semestre`;
      case 'discipline':
        return `Editar Disciplina ${(editData as { discipline: Discipline }).discipline.name}`;
      default:
        return 'Editar';
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="right" className="w-[45%] overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{getTitle()}</SheetTitle>
        </SheetHeader>
        
        <div className="py-6">
          <p className="text-muted-foreground">
            Painel de edição em desenvolvimento. Use os botões inline na árvore para ações rápidas.
          </p>
        </div>
      </SheetContent>
    </Sheet>
  );
};
