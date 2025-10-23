import React, { useState, useEffect } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { CoursePeriod, Discipline, DisciplineTeacher } from '@/types/courseTypes';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface EditSidePanelProps {
  isOpen: boolean;
  onClose: () => void;
  editType: 'period' | 'discipline' | 'teacher' | null;
  editData: CoursePeriod | { discipline: Discipline; periodId: string } | { teacher: DisciplineTeacher; disciplineId: string } | null;
  onSave: (data: any) => void;
}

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
      if (editType === 'period') {
        const period = editData as CoursePeriod;
        setFormData({ period_number: period.period_number, active: period.active });
      } else if (editType === 'discipline') {
        const disc = (editData as any).discipline;
        setFormData({ 
          name: disc.name, 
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

  const renderForm = () => {
    if (!editType || !editData) return null;

    switch (editType) {
      case 'period':
        const period = editData as CoursePeriod;
        const label = period.period_type === 'year' ? 'Ano' : 'Período';
        return (
          <div className="space-y-4">
            <div>
              <Label>{label}</Label>
              <Input
                type="number"
                value={formData.period_number || ''}
                onChange={(e) => setFormData({ ...formData, period_number: parseInt(e.target.value) })}
                disabled
              />
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="period-active"
                checked={formData.active}
                onCheckedChange={(checked) => setFormData({ ...formData, active: checked })}
              />
              <Label htmlFor="period-active">Ativo</Label>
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
      case 'period':
        const period = editData as CoursePeriod;
        const label = period.period_type === 'year' ? 'Ano' : 'Período';
        return `Editar ${label} ${period.period_number}`;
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