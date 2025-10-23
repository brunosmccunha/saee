import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Check, ChevronsUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Discipline {
  id: string;
  name: string;
  code: string;
}

interface QuickAddDisciplineProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (disciplineId: string) => Promise<any>;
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
  const [disciplines, setDisciplines] = useState<Discipline[]>([]);
  const [selectedDisciplineId, setSelectedDisciplineId] = useState<string>('');
  const [open, setOpen] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen) {
      fetchDisciplines();
    }
  }, [isOpen, groupId]);

  const fetchDisciplines = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('disciplines')
        .select('id, name, code')
        .eq('active', true)
        .order('name');

      if (groupId) {
        query = query.eq('group_id', groupId);
      }

      const { data, error } = await query;

      if (error) throw error;
      setDisciplines(data || []);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erro ao carregar disciplinas",
        description: error instanceof Error ? error.message : "Ocorreu um erro."
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async () => {
    if (!selectedDisciplineId) {
      toast({
        variant: "destructive",
        title: "Disciplina não selecionada",
        description: "Selecione uma disciplina."
      });
      return;
    }

    setIsAdding(true);
    try {
      await onAdd(selectedDisciplineId);
      const selectedDiscipline = disciplines.find(d => d.id === selectedDisciplineId);
      toast({
        title: "Disciplina adicionada",
        description: `${selectedDiscipline?.name} adicionada com sucesso!`
      });
      setSelectedDisciplineId('');
      onClose();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erro ao adicionar disciplina",
        description: error instanceof Error ? error.message : "Ocorreu um erro."
      });
    } finally {
      setIsAdding(false);
    }
  };

  const selectedDiscipline = disciplines.find(d => d.id === selectedDisciplineId);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Adicionar Disciplina</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Disciplina</Label>
            <Popover open={open} onOpenChange={setOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={open}
                  className="w-full justify-between"
                  disabled={loading}
                >
                  {selectedDiscipline
                    ? `${selectedDiscipline.name} (${selectedDiscipline.code})`
                    : "Selecione uma disciplina..."}
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-full p-0">
                <Command>
                  <CommandInput placeholder="Buscar disciplina..." />
                  <CommandEmpty>Nenhuma disciplina encontrada.</CommandEmpty>
                  <CommandGroup className="max-h-64 overflow-auto">
                    {disciplines.map((discipline) => (
                      <CommandItem
                        key={discipline.id}
                        value={`${discipline.name} ${discipline.code}`}
                        onSelect={() => {
                          setSelectedDisciplineId(discipline.id);
                          setOpen(false);
                        }}
                      >
                        <Check
                          className={cn(
                            "mr-2 h-4 w-4",
                            selectedDisciplineId === discipline.id ? "opacity-100" : "opacity-0"
                          )}
                        />
                        {discipline.name} ({discipline.code})
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </Command>
              </PopoverContent>
            </Popover>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isAdding}>
            Cancelar
          </Button>
          <Button onClick={handleAdd} disabled={isAdding || loading}>
            {isAdding ? 'Adicionando...' : 'Adicionar'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
