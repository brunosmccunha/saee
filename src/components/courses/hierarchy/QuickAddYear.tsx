import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';

interface QuickAddYearProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (year: number) => Promise<any>;
  existingYears?: number[];
}

export const QuickAddYear: React.FC<QuickAddYearProps> = ({
  isOpen,
  onClose,
  onAdd,
  existingYears = [],
}) => {
  const [year, setYear] = useState<string>('');
  const [isAdding, setIsAdding] = useState(false);
  const { toast } = useToast();

  const handleAdd = async () => {
    const yearNum = parseInt(year);
    
    // Validações
    if (!year || isNaN(yearNum)) {
      toast({
        variant: "destructive",
        title: "Ano inválido",
        description: "Digite um ano válido."
      });
      return;
    }

    if (yearNum < 2020 || yearNum > 2099) {
      toast({
        variant: "destructive",
        title: "Ano fora do intervalo",
        description: "O ano deve estar entre 2020 e 2099."
      });
      return;
    }

    if (existingYears.includes(yearNum)) {
      toast({
        variant: "destructive",
        title: "Ano já cadastrado",
        description: `O ano ${yearNum} já foi adicionado a este curso.`
      });
      return;
    }

    setIsAdding(true);
    try {
      await onAdd(yearNum);
      toast({
        title: "Ano adicionado",
        description: `Ano letivo ${yearNum} adicionado com sucesso!`
      });
      setYear('');
      onClose();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erro ao adicionar ano",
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
          <DialogTitle>Adicionar Ano Letivo</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="year">Ano Letivo</Label>
            <Input
              id="year"
              type="number"
              placeholder="Ex: 2024, 2025, 2026..."
              value={year}
              onChange={(e) => setYear(e.target.value)}
              min={2020}
              max={2099}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleAdd();
                }
              }}
            />
          </div>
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
