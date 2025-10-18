
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Group } from '@/types/permissionGroups';
import CourseDisciplinesManager from './CourseDisciplinesManager';

interface CourseFormProps {
  open: boolean;
  onClose: () => void;
  onSave: (name: string, year: number, semester: number, groupId: string | null) => Promise<void>;
  course?: {
    id: string;
    name: string;
    year: number;
    semester: number;
    group_id: string | null;
    active?: boolean;
  } | null;
  availableYears: number[];
  groups: Group[];
}

const CourseForm: React.FC<CourseFormProps> = ({ 
  open, 
  onClose, 
  onSave, 
  course = null,
  availableYears,
  groups
}) => {
  const [name, setName] = useState('');
  const [year, setYear] = useState<string>('');
  const [semester, setSemester] = useState<string>('');
  const [groupId, setGroupId] = useState<string>('none');
  const [active, setActive] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Initialize form values if editing an existing course
  useEffect(() => {
    if (course) {
      setName(course.name);
      setYear(course.year.toString());
      setSemester(course.semester.toString());
      setGroupId(course.group_id || 'none');
      setActive(course.active ?? true);
    } else {
      // Default to current year and first semester for new courses
      const currentYear = new Date().getFullYear();
      setName('');
      setYear(currentYear.toString());
      setSemester('1');
      setGroupId('none');
      setActive(true);
    }
  }, [course, open]);

  const handleSubmit = async () => {
    if (!name.trim() || !year || !semester) return;
    
    setIsSubmitting(true);
    try {
      await onSave(
        name, 
        parseInt(year, 10), 
        parseInt(semester, 10),
        groupId === 'none' ? null : groupId
      );
      onClose();
    } catch (error) {
      console.error('Error saving course:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {course ? 'Editar Curso' : 'Adicionar Curso'}
          </DialogTitle>
          <DialogDescription>
            {course ? 'Modifique os dados do curso e gerencie suas disciplinas.' : 'Preencha os dados para adicionar um novo curso.'}
          </DialogDescription>
        </DialogHeader>
        
        <Tabs defaultValue="info" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="info">Informações</TabsTrigger>
            <TabsTrigger value="disciplines" disabled={!course}>Disciplinas</TabsTrigger>
          </TabsList>
          
          <TabsContent value="info" className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nome do Curso *</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Digite o nome do curso"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="year">Ano *</Label>
            <Select value={year} onValueChange={setYear}>
              <SelectTrigger id="year">
                <SelectValue placeholder="Selecione o ano" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {availableYears.map((yr) => (
                    <SelectItem key={yr} value={yr.toString()}>
                      {yr}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="semester">Semestre *</Label>
            <Select value={semester} onValueChange={setSemester}>
              <SelectTrigger id="semester">
                <SelectValue placeholder="Selecione o semestre" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="1">1º</SelectItem>
                  <SelectItem value="2">2º</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="group">Grupo de Permissão</Label>
            <Select value={groupId} onValueChange={setGroupId}>
              <SelectTrigger id="group">
                <SelectValue placeholder="Selecione o grupo (opcional)" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="none">Nenhum</SelectItem>
                  {groups.map((group) => (
                    <SelectItem key={group.id} value={group.id}>
                      {group.name}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
          
          <div className="flex items-center space-x-2">
            <Checkbox
              id="active"
              checked={active}
              onCheckedChange={(checked) => setActive(checked as boolean)}
            />
            <Label htmlFor="active" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
              Curso Ativo
            </Label>
          </div>
        </TabsContent>
        
        <TabsContent value="disciplines" className="py-4">
          {course && <CourseDisciplinesManager courseId={course.id} groupId={course.group_id} />}
        </TabsContent>
      </Tabs>
      
      <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button 
            className="bg-brasil-green hover:bg-brasil-green/90"
            onClick={handleSubmit}
            disabled={isSubmitting || !name.trim() || !year || !semester}
          >
            {isSubmitting ? "Salvando..." : "Salvar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CourseForm;
