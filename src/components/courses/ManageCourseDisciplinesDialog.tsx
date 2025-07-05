
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Course } from '@/types/courseTypes';
import { Discipline } from '@/hooks/useDisciplines';
import { useCourseDisciplines } from '@/hooks/useCourseDisciplines';
import { Loader2, BookOpen } from 'lucide-react';

interface ManageCourseDisciplinesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  course: Course | null;
  disciplines: Discipline[];
}

const ManageCourseDisciplinesDialog: React.FC<ManageCourseDisciplinesDialogProps> = ({
  open,
  onOpenChange,
  course,
  disciplines
}) => {
  const [selectedDisciplines, setSelectedDisciplines] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { getCourseDisciplines, updateCourseDisciplines } = useCourseDisciplines();

  useEffect(() => {
    if (course && open) {
      loadCourseDisciplines();
    }
  }, [course, open]);

  const loadCourseDisciplines = async () => {
    if (!course) return;
    
    const disciplineIds = await getCourseDisciplines(course.id);
    setSelectedDisciplines(disciplineIds);
  };

  const handleDisciplineToggle = (disciplineId: string) => {
    setSelectedDisciplines(prev => 
      prev.includes(disciplineId)
        ? prev.filter(id => id !== disciplineId)
        : [...prev, disciplineId]
    );
  };

  const handleSave = async () => {
    if (!course) return;
    
    setIsSubmitting(true);
    const success = await updateCourseDisciplines(course.id, selectedDisciplines);
    if (success) {
      onOpenChange(false);
    }
    setIsSubmitting(false);
  };

  if (!course) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Gerenciar Disciplinas - {course.name}
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Badge variant="secondary">
              {course.year} - {course.semester}º Semestre
            </Badge>
          </div>
          
          <Separator />
          
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-medium">Disciplinas Disponíveis</h4>
              <Badge variant="outline">
                {selectedDisciplines.length} selecionadas
              </Badge>
            </div>
            
            <ScrollArea className="h-[300px] pr-4">
              <div className="space-y-2">
                {disciplines.map((discipline) => (
                  <div key={discipline.id} className="flex items-center space-x-3 p-2 rounded-lg border">
                    <Checkbox
                      id={discipline.id}
                      checked={selectedDisciplines.includes(discipline.id)}
                      onCheckedChange={() => handleDisciplineToggle(discipline.id)}
                    />
                    <div className="flex-1 min-w-0">
                      <label 
                        htmlFor={discipline.id}
                        className="text-sm font-medium cursor-pointer"
                      >
                        {discipline.name}
                      </label>
                      <p className="text-xs text-muted-foreground">
                        Código: {discipline.code}
                      </p>
                      {discipline.description && (
                        <p className="text-xs text-muted-foreground mt-1">
                          {discipline.description}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>
        </div>
        
        <DialogFooter>
          <Button 
            variant="outline" 
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
          >
            Cancelar
          </Button>
          <Button 
            className="bg-brasil-green hover:bg-brasil-green/90"
            onClick={handleSave}
            disabled={isSubmitting}
          >
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Salvar Alterações
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ManageCourseDisciplinesDialog;
