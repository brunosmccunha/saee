import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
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
  const [selectedPeriods, setSelectedPeriods] = useState<number[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const { toast } = useToast();

  const maxPeriod = periodType === 'year' ? 4 : 10;
  const label = periodType === 'year' ? 'Ano' : 'Período';

  const availablePeriods = Array.from({ length: maxPeriod }, (_, i) => i + 1)
    .filter(num => !existingPeriods.includes(num));

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedPeriods([...availablePeriods]);
    } else {
      setSelectedPeriods([]);
    }
  };

  const handleTogglePeriod = (num: number) => {
    setSelectedPeriods(prev => 
      prev.includes(num)
        ? prev.filter(p => p !== num)
        : [...prev, num].sort((a, b) => a - b)
    );
  };

  const handleAddMultiple = async () => {
    if (selectedPeriods.length === 0) {
      toast({
        variant: "destructive",
        title: "Nenhum período selecionado",
        description: `Selecione pelo menos um ${label.toLowerCase()} para adicionar.`
      });
      return;
    }

    setIsAdding(true);
    let successCount = 0;
    let errorCount = 0;

    for (const periodNum of selectedPeriods) {
      try {
        await onAdd(periodNum);
        successCount++;
      } catch (error) {
        errorCount++;
        console.error(`Erro ao adicionar ${periodNum}º ${label}:`, error);
      }
    }

    if (successCount > 0) {
      toast({
        title: `${successCount} ${label.toLowerCase()}${successCount > 1 ? 's' : ''} adicionado${successCount > 1 ? 's' : ''}`,
        description: errorCount > 0 
          ? `${errorCount} ${label.toLowerCase()}${errorCount > 1 ? 's' : ''} não puderam ser adicionados.`
          : undefined
      });
    } else {
      toast({
        variant: "destructive",
        title: "Erro ao adicionar períodos",
        description: `Nenhum ${label.toLowerCase()} pôde ser adicionado.`
      });
    }

    setSelectedPeriods([]);
    setIsAdding(false);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Adicionar {label}s</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="text-sm text-muted-foreground">
            {selectedPeriods.length} de {availablePeriods.length} selecionado{selectedPeriods.length !== 1 ? 's' : ''}
          </div>

          <div className="flex items-center space-x-2 border-b pb-2">
            <Checkbox
              id="select-all"
              checked={selectedPeriods.length === availablePeriods.length && availablePeriods.length > 0}
              onCheckedChange={handleSelectAll}
            />
            <Label htmlFor="select-all" className="font-semibold cursor-pointer">
              Selecionar Todos
            </Label>
          </div>

          <ScrollArea className="h-[200px]">
            <div className="space-y-2">
              {availablePeriods.length === 0 ? (
                <div className="p-2 text-sm text-muted-foreground">
                  Todos os {label.toLowerCase()}s já foram adicionados
                </div>
              ) : (
                availablePeriods.map((num) => (
                  <div key={num} className="flex items-center space-x-2">
                    <Checkbox
                      id={`period-${num}`}
                      checked={selectedPeriods.includes(num)}
                      onCheckedChange={() => handleTogglePeriod(num)}
                    />
                    <Label htmlFor={`period-${num}`} className="cursor-pointer">
                      {num}º {label}
                    </Label>
                  </div>
                ))
              )}
            </div>
          </ScrollArea>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isAdding}>
            Cancelar
          </Button>
          <Button 
            onClick={handleAddMultiple} 
            disabled={isAdding || selectedPeriods.length === 0}
          >
            {isAdding 
              ? `Adicionando ${selectedPeriods.length}...` 
              : `Adicionar${selectedPeriods.length > 0 ? ` (${selectedPeriods.length})` : ''}`
            }
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
