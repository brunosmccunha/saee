import React, { useState, useEffect } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { CourseYear, CourseSemester, Discipline, DisciplineTeacher } from '@/types/courseTypes';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface EditSidePanelProps {
  isOpen: boolean;
  onClose: () => void;
  editType: 'year' | 'semester' | 'discipline' | 'teacher' | null;
  editData: CourseYear | CourseSemester | { discipline: Discipline; semesterId: string } | { teacher: DisciplineTeacher; disciplineId: string } | null;
  onSave: (data: any) => void;
}

const TURNOS = ['Matutino', 'Vespertino', 'Noturno', 'Integral'];

export const EditSidePanel: React.FC<EditSidePanelProps> = ({
  isOpen,
  onClose,
  editType,
  editData,
  onSave,
}) => {
  const [formData, setFormData] = useState<any>({});

  useEffect(() => {
    if (editData) {
      if (editType === 'year') {
        const year = editData as CourseYear;
        setFormData({ year: year.year, active: year.active });
      } else if (editType === 'semester') {
        const sem = editData as CourseSemester;
        setFormData({ 
          semester: sem.semester, 
          turno: sem.turno || [],
          active: sem.active 
        });
      } else if (editType === 'discipline') {
        const disc = (editData as any).discipline;
        setFormData({ 
          name: disc.name, 
          code: disc.code,
          description: disc.description || '',
          active: disc.active 
        });
      } else if (editType === 'teacher') {
        const teacher = (editData as any).teacher;
        setFormData({ 
          role: teacher.role,
          active: teacher.active 
        });
      }
    }
  }, [editData, editType]);

  const handleSave = () => {
    onSave({ ...editData, ...formData });
    onClose();
  };

  const toggleTurno = (turno: string) => {
    setFormData((prev: any) => ({
      ...prev,
      turno: prev.turno?.includes(turno)
        ? prev.turno.filter((t: string) => t !== turno)
        : [...(prev.turno || []), turno]
    }));
  };

  const renderForm = () => {
    if (!editType || !editData) return null;

    switch (editType) {
      case 'year':
        return (
          <div className="space-y-4">
            <div>
              <Label>Ano Letivo</Label>
              <Input
                type="number"
                value={formData.year || ''}
                onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) })}
              />
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="year-active"
                checked={formData.active}
                onCheckedChange={(checked) => setFormData({ ...formData, active: checked })}
              />
              <Label htmlFor="year-active">Ativo</Label>
            </div>
          </div>
        );

      case 'semester':
        return (
          <div className="space-y-4">
            <div>
              <Label>Semestre</Label>
              <Input
                type="number"
                value={formData.semester || ''}
                onChange={(e) => setFormData({ ...formData, semester: parseInt(e.target.value) })}
                disabled
              />
            </div>
            <div>
              <Label className="mb-2 block">Turnos</Label>
              <div className="space-y-2">
                {TURNOS.map(turno => (
                  <div key={turno} className="flex items-center space-x-2">
                    <Checkbox
                      id={`edit-turno-${turno}`}
                      checked={formData.turno?.includes(turno)}
                      onCheckedChange={() => toggleTurno(turno)}
                    />
                    <Label htmlFor={`edit-turno-${turno}`}>{turno}</Label>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="semester-active"
                checked={formData.active}
                onCheckedChange={(checked) => setFormData({ ...formData, active: checked })}
              />
              <Label htmlFor="semester-active">Ativo</Label>
            </div>
          </div>
        );

      case 'discipline':
        return (
          <div className="space-y-4">
            <div>
              <Label>Nome</Label>
              <Input
                value={formData.name || ''}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div>
              <Label>Código</Label>
              <Input
                value={formData.code || ''}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
              />
            </div>
            <div>
              <Label>Descrição</Label>
              <Input
                value={formData.description || ''}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="discipline-active"
                checked={formData.active}
                onCheckedChange={(checked) => setFormData({ ...formData, active: checked })}
              />
              <Label htmlFor="discipline-active">Ativa</Label>
            </div>
          </div>
        );

      case 'teacher':
        return (
          <div className="space-y-4">
            <div>
              <Label>Papel</Label>
              <Select
                value={formData.role || 'titular'}
                onValueChange={(value) => setFormData({ ...formData, role: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o papel" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="titular">Titular</SelectItem>
                  <SelectItem value="substituto">Substituto</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="teacher-active"
                checked={formData.active}
                onCheckedChange={(checked) => setFormData({ ...formData, active: checked })}
              />
              <Label htmlFor="teacher-active">Ativo</Label>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const getTitle = () => {
    if (!editType || !editData) return 'Editar';
    
    switch (editType) {
      case 'year':
        return `Editar Ano ${(editData as CourseYear).year}`;
      case 'semester':
        return `Editar ${(editData as CourseSemester).semester}º Semestre`;
      case 'discipline':
        return `Editar ${(editData as any).discipline.name}`;
      case 'teacher':
        return `Editar Docente`;
      default:
        return 'Editar';
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="right" className="w-full sm:w-[540px] overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{getTitle()}</SheetTitle>
        </SheetHeader>
        
        <div className="py-6">
          {renderForm()}
        </div>

        <SheetFooter>
          <Button variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={handleSave}>
            Salvar
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
};
