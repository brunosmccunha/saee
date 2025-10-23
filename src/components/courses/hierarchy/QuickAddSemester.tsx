import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';

interface QuickAddSemesterProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (semester: number, turnos: string[], copyFromPrevious: boolean, previousSemesterId?: string) => Promise<any>;
  yearId: string;
  existingSemesters?: number[];
  previousSemesters?: Array<{ id: string; semester: number }>;
}

const TURNOS = ['Matutino', 'Vespertino', 'Noturno', 'Integral'];

export const QuickAddSemester: React.FC<QuickAddSemesterProps> = ({
  isOpen,
  onClose,
  onAdd,
  yearId,
  existingSemesters = [],
  previousSemesters = [],
}) => {
  const [semester, setSemester] = useState<string>('');
  const [selectedTurnos, setSelectedTurnos] = useState<string[]>([]);
  const [copyFromPrevious, setCopyFromPrevious] = useState(false);
  const [previousSemesterId, setPreviousSemesterId] = useState<string>('');
  const [isAdding, setIsAdding] = useState(false);
  const { toast } = useToast();

  const handleToggleTurno = (turno: string) => {
    setSelectedTurnos(prev => 
      prev.includes(turno) 
        ? prev.filter(t => t !== turno)
        : [...prev, turno]
    );
  };

  const handleAdd = async () => {
    const semesterNum = parseInt(semester);
    
    if (!semester || isNaN(semesterNum)) {
      toast({
        variant: "destructive",
        title: "Semestre inválido",
        description: "Selecione um semestre."
      });
      return;
    }

    if (existingSemesters.includes(semesterNum)) {
      toast({
        variant: "destructive",
        title: "Semestre já cadastrado",
        description: `O ${semesterNum}º semestre já foi adicionado a este ano.`
      });
      return;
    }

    if (selectedTurnos.length === 0) {
      toast({
        variant: "destructive",
        title: "Nenhum turno selecionado",
        description: "Selecione pelo menos um turno."
      });
      return;
    }

    if (copyFromPrevious && !previousSemesterId) {
      toast({
        variant: "destructive",
        title: "Semestre anterior não selecionado",
        description: "Selecione o semestre anterior para copiar."
      });
      return;
    }

    setIsAdding(true);
    try {
      await onAdd(semesterNum, selectedTurnos, copyFromPrevious, previousSemesterId || undefined);
      toast({
        title: "Semestre adicionado",
        description: `${semesterNum}º Semestre adicionado com sucesso!`
      });
      setSemester('');
      setSelectedTurnos([]);
      setCopyFromPrevious(false);
      setPreviousSemesterId('');
      onClose();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erro ao adicionar semestre",
        description: error instanceof Error ? error.message : "Ocorreu um erro."
      });
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Adicionar Semestre</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Semestre</Label>
            <Select value={semester} onValueChange={setSemester}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione o semestre" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">1º Semestre</SelectItem>
                <SelectItem value="2">2º Semestre</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Turnos</Label>
            <div className="space-y-2">
              {TURNOS.map(turno => (
                <div key={turno} className="flex items-center space-x-2">
                  <Checkbox
                    id={turno}
                    checked={selectedTurnos.includes(turno)}
                    onCheckedChange={() => handleToggleTurno(turno)}
                  />
                  <label
                    htmlFor={turno}
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    {turno}
                  </label>
                </div>
              ))}
            </div>
          </div>

          {previousSemesters.length > 0 && (
            <>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="copyFromPrevious"
                  checked={copyFromPrevious}
                  onCheckedChange={(checked) => setCopyFromPrevious(checked as boolean)}
                />
                <label
                  htmlFor="copyFromPrevious"
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  Copiar disciplinas do semestre anterior
                </label>
              </div>

              {copyFromPrevious && (
                <div className="space-y-2">
                  <Label>Semestre anterior</Label>
                  <Select value={previousSemesterId} onValueChange={setPreviousSemesterId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o semestre" />
                    </SelectTrigger>
                    <SelectContent>
                      {previousSemesters.map(sem => (
                        <SelectItem key={sem.id} value={sem.id}>
                          {sem.semester}º Semestre
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isAdding}>
            Cancelar
          </Button>
          <Button onClick={handleAdd} disabled={isAdding}>
            {isAdding ? 'Adicionando...' : 'Adicionar'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
