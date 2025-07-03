
import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Discipline } from '@/hooks/useDisciplines';

interface UserDisciplineManagerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  discipline: Discipline;
}

export const UserDisciplineManager: React.FC<UserDisciplineManagerProps> = ({
  open,
  onOpenChange,
  discipline
}) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Gerenciar Usuários - {discipline.name}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <p className="text-muted-foreground">
            Funcionalidade de gerenciamento de usuários para a disciplina será implementada em breve.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
};
