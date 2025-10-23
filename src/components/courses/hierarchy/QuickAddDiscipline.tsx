// Version 2.0 - Form-based discipline creation
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';

interface QuickAddDisciplineProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (disciplineData: { name: string; code: string; description?: string }) => Promise<any>;
  semesterId: string;
  groupId: string | null;
}

export const QuickAddDiscipline: React.FC<QuickAddDisciplineProps> = ({
  isOpen,
  onClose,
  onAdd,
  semesterId,
  groupId,
}) => {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const { toast } = useToast();

  const handleClose = () => {
    setName('');
    setCode('');
    setDescription('');
    onClose();
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      toast({
        variant: "destructive",
        title: "Nome obrigatório",
        description: "Por favor, informe o nome da disciplina."
      });
      return;
    }

    if (!code.trim()) {
      toast({
        variant: "destructive",
        title: "Código obrigatório",
        description: "Por favor, informe o código da disciplina."
      });
      return;
    }

    setIsAdding(true);
    try {
      await onAdd({
        name: name.trim(),
        code: code.trim(),
        description: description.trim() || undefined
      });
      
      toast({
        title: "Disciplina criada",
        description: `${name} foi criada com sucesso!`
      });
      
      handleClose();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erro ao criar disciplina",
        description: error instanceof Error ? error.message : "Ocorreu um erro."
      });
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <Dialog key={`add-discipline-${semesterId}-${isOpen}`} open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Adicionar Disciplina</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nome *</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Cálculo I"
              disabled={isAdding}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="code">Código *</Label>
            <Input
              id="code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Ex: MAT101"
              disabled={isAdding}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descrição</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descrição da disciplina (opcional)"
              disabled={isAdding}
              rows={3}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={isAdding}>
            Cancelar
          </Button>
          <Button onClick={handleSubmit} disabled={isAdding}>
            {isAdding ? 'Criando...' : 'Criar Disciplina'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
