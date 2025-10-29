import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Checkbox } from '@/components/ui/checkbox';
import { ResponsibleSelector } from './ResponsibleSelector';
import { useUsers } from '@/hooks/useUsers';
import { User } from '@/hooks/useUsers';
import { AlertCircle, Users, Search } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Input } from '@/components/ui/input';

interface LinkResponsibleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const LinkResponsibleDialog: React.FC<LinkResponsibleDialogProps> = ({
  open,
  onOpenChange,
}) => {
  const { users, linkResponsible, getMinorStudentsWithoutResponsible, fetchResponsibles } = useUsers();
  const [minorStudents, setMinorStudents] = useState<User[]>([]);
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
  const [selectedResponsible, setSelectedResponsible] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasResponsibles, setHasResponsibles] = useState(true);
  const [studentSearch, setStudentSearch] = useState('');

  useEffect(() => {
    if (open) {
      checkResponsibles();
      loadMinorStudents();
    }
  }, [open]);

  const checkResponsibles = async () => {
    const responsibles = await fetchResponsibles();
    setHasResponsibles(responsibles.length > 0);
  };

  const loadMinorStudents = async () => {
    const students = await getMinorStudentsWithoutResponsible();
    setMinorStudents(students);
  };

  const handleToggleStudent = (studentId: string) => {
    setSelectedStudents(prev => 
      prev.includes(studentId)
        ? prev.filter(id => id !== studentId)
        : [...prev, studentId]
    );
  };

  const handleLink = async () => {
    if (!selectedResponsible || selectedStudents.length === 0) return;

    setIsSubmitting(true);
    try {
      let allSuccess = true;
      
      for (const studentId of selectedStudents) {
        const success = await linkResponsible(studentId, selectedResponsible);
        if (!success) {
          allSuccess = false;
        }
      }

      if (allSuccess) {
        setSelectedStudents([]);
        setSelectedResponsible('');
        onOpenChange(false);
        loadMinorStudents();
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const calculateAge = (birthDate: string): number => {
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    
    return age;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Gerenciar Vínculos Responsável-Estudante
          </DialogTitle>
          <DialogDescription>
            Vincule estudantes menores de idade aos seus responsáveis
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {minorStudents.length === 0 ? (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                {!hasResponsibles 
                  ? "❌ Não há responsáveis cadastrados no sistema. Cadastre um responsável primeiro na página de Usuários antes de vincular estudantes."
                  : "✅ Não há estudantes menores de idade sem responsável vinculado no momento."
                }
              </AlertDescription>
            </Alert>
          ) : (
            <>
              <div>
                <Label className="text-base font-semibold mb-2 block">
                  Estudantes sem Responsável
                </Label>
                <div className="space-y-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Buscar por nome ou matrícula..."
                      value={studentSearch}
                      onChange={(e) => setStudentSearch(e.target.value)}
                      className="pl-9"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {minorStudents.filter(student => 
                      student.name.toLowerCase().includes(studentSearch.toLowerCase()) ||
                      student.identifier.toLowerCase().includes(studentSearch.toLowerCase())
                    ).length} de {minorStudents.length} estudante(s)
                  </p>
                </div>
                <ScrollArea className="h-[200px] border rounded-md p-4 mt-2">
                  <div className="space-y-2">
                    {minorStudents
                      .filter(student => 
                        student.name.toLowerCase().includes(studentSearch.toLowerCase()) ||
                        student.identifier.toLowerCase().includes(studentSearch.toLowerCase())
                      )
                      .map((student) => (
                      <div
                        key={student.id}
                        className="flex items-center space-x-3 p-2 hover:bg-accent rounded"
                      >
                        <Checkbox
                          id={`student-${student.id}`}
                          checked={selectedStudents.includes(student.id)}
                          onCheckedChange={() => handleToggleStudent(student.id)}
                        />
                        <label
                          htmlFor={`student-${student.id}`}
                          className="flex-1 cursor-pointer"
                        >
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-medium">{student.name}</span>
                            <Badge variant="secondary" className="text-xs">
                              {student.identifier}
                            </Badge>
                            {student.birth_date && (
                              <Badge variant="outline" className="text-xs">
                                {calculateAge(student.birth_date)} anos
                              </Badge>
                            )}
                          </div>
                        </label>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </div>

              <div>
                <Label className="text-base font-semibold mb-2 block">
                  Selecionar Responsável
                </Label>
                <ResponsibleSelector
                  value={selectedResponsible}
                  onChange={setSelectedResponsible}
                />
              </div>

              {selectedStudents.length > 0 && selectedResponsible && (
                <Alert className="bg-blue-50 dark:bg-blue-950/20 border-blue-200">
                  <AlertCircle className="h-4 w-4 text-blue-600" />
                  <AlertDescription className="text-blue-800 dark:text-blue-200">
                    {selectedStudents.length} estudante(s) será(ão) vinculado(s) ao responsável selecionado
                  </AlertDescription>
                </Alert>
              )}
            </>
          )}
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
            onClick={handleLink}
            disabled={
              !selectedResponsible ||
              selectedStudents.length === 0 ||
              isSubmitting
            }
          >
            {isSubmitting ? 'Vinculando...' : 'Vincular'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
