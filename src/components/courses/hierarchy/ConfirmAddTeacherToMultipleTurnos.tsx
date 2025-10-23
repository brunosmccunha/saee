import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

interface ConfirmAddTeacherProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (selectedTurnos: string[]) => void;
  teacherName: string;
  disciplineName: string;
  courseTurnos: string[];
}

export const ConfirmAddTeacherToMultipleTurnos: React.FC<ConfirmAddTeacherProps> = ({
  open,
  onClose,
  onConfirm,
  teacherName,
  disciplineName,
  courseTurnos,
}) => {
  const [selectedTurnos, setSelectedTurnos] = useState<string[]>([]);
  
  const currentTurno = courseTurnos[0] || '';
  const otherTurnos = courseTurnos.slice(1);

  const toggleTurno = (turno: string) => {
    setSelectedTurnos(prev => 
      prev.includes(turno) 
        ? prev.filter(t => t !== turno)
        : [...prev, turno]
    );
  };

  const handleConfirm = () => {
    // Sempre incluir o turno atual
    onConfirm([currentTurno, ...selectedTurnos]);
    setSelectedTurnos([]);
    onClose();
  };

  const handleCancel = () => {
    // Adicionar apenas no turno atual
    onConfirm([currentTurno]);
    setSelectedTurnos([]);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Adicionar em múltiplos turnos?</DialogTitle>
          <DialogDescription>
            Deseja adicionar <strong>{teacherName}</strong> à disciplina <strong>{disciplineName}</strong> também nos seguintes turnos?
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">
              Turno atual: <strong>{currentTurno}</strong> (será adicionado automaticamente)
            </p>
          </div>

          <div className="space-y-3">
            <Label>Turnos adicionais:</Label>
            {otherTurnos.map((turno) => (
              <div key={turno} className="flex items-center space-x-2">
                <Checkbox
                  id={`turno-${turno}`}
                  checked={selectedTurnos.includes(turno)}
                  onCheckedChange={() => toggleTurno(turno)}
                />
                <Label 
                  htmlFor={`turno-${turno}`}
                  className="font-normal cursor-pointer"
                >
                  {turno}
                </Label>
              </div>
            ))}
          </div>
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button variant="outline" onClick={handleCancel}>
            Apenas {currentTurno}
          </Button>
          <Button 
            onClick={handleConfirm}
            disabled={selectedTurnos.length === 0}
          >
            Adicionar em todos ({selectedTurnos.length + 1} turnos)
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
