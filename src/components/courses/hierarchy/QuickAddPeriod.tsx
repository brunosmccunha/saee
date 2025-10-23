import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';

interface QuickAddPeriodProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (periodNumber: number) => Promise<any>;
  periodType: 'year' | 'period';
  existingPeriods?: number[];
}

export const QuickAddPeriod: React.FC<QuickAddPeriodProps> = ({
  isOpen,
  onClose,
  onAdd,
  periodType,
  existingPeriods = [],
}) => {
  const [selectedPeriod, setSelectedPeriod] = useState<string>('');
  const [isAdding, setIsAdding] = useState(false);
  const { toast } = useToast();

  const maxPeriod = periodType === 'year' ? 4 : 10;
  const label = periodType === 'year' ? 'Ano' : 'Período';

  const availablePeriods = Array.from({ length: maxPeriod }, (_, i) => i + 1)
    .filter(num => !existingPeriods.includes(num));

  const handleAdd = async () => {
    const periodNum = parseInt(selectedPeriod);
    
    if (!selectedPeriod || isNaN(periodNum)) {
      toast({
        variant: "destructive",
        title: `${label} inválido`,
        description: `Selecione um ${label.toLowerCase()} válido.`
      });
      return;
    }

    if (existingPeriods.includes(periodNum)) {
      toast({
        variant: "destructive",
        title: `${label} já cadastrado`,
        description: `O ${periodNum}º ${label.toLowerCase()} já foi adicionado a este curso.`
      });
      return;
    }

    setIsAdding(true);
    try {
      await onAdd(periodNum);
      toast({
        title: `${label} adicionado`,
        description: `${periodNum}º ${label} adicionado com sucesso!`
      });
      setSelectedPeriod('');
      onClose();
    } catch (error) {
      toast({
        variant: "destructive",
        title: `Erro ao adicionar ${label.toLowerCase()}`,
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
          <DialogTitle>Adicionar {label}</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="period">{label}</Label>
            <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
              <SelectTrigger id="period">
                <SelectValue placeholder={`Selecione o ${label.toLowerCase()}`} />
              </SelectTrigger>
              <SelectContent>
                {availablePeriods.length === 0 ? (
                  <div className="p-2 text-sm text-muted-foreground">
                    Todos os {label.toLowerCase()}s já foram adicionados
                  </div>
                ) : (
                  availablePeriods.map((num) => (
                    <SelectItem key={num} value={num.toString()}>
                      {num}º {label}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isAdding}>
            Cancelar
          </Button>
          <Button onClick={handleAdd} disabled={isAdding || availablePeriods.length === 0}>
            {isAdding ? 'Adicionando...' : 'Adicionar'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
