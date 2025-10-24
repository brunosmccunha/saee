import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ChevronsUpDown, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';

interface Teacher {
  id: string;
  name: string;
  identifier: string;
  default_role?: 'titular' | 'substituto';
}

interface QuickAddTeacherProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (teacherId: string, role: string) => Promise<any>;
  disciplineId: string;
  groupId: string | null;
  turno?: string | null;
  availableTurnos?: string[];
}

export const QuickAddTeacher: React.FC<QuickAddTeacherProps> = ({
  isOpen,
  onClose,
  onAdd,
  disciplineId,
  groupId,
  turno,
  availableTurnos = [],
}) => {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [selectedTeacherIds, setSelectedTeacherIds] = useState<string[]>([]);
  const [selectedTurnos, setSelectedTurnos] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const enableMultipleTurnos = availableTurnos.length > 1 && !turno;

  useEffect(() => {
    if (isOpen && disciplineId) {
      fetchTeachers();
      if (turno) {
        setSelectedTurnos([turno]);
      }
    } else {
      setSelectedTeacherIds([]);
      setSelectedTurnos(turno ? [turno] : []);
      setOpen(false);
      setTeachers([]);
    }
  }, [isOpen, groupId, disciplineId, turno]);

  const fetchTeachers = async () => {
    if (!disciplineId) return;

    setLoading(true);
    setTeachers([]);
    try {
      // Buscar docentes já atribuídos a esta disciplina
      let existingQuery = supabase
        .from('user_disciplines')
        .select('user_id, active, turno')
        .eq('discipline_id', disciplineId)
        .eq('active', true);
      
      const { data: existingTeachers } = await existingQuery;
      
      // Se estamos filtrando por turno específico, só excluir docentes desse turno
      const existingIds = turno 
        ? existingTeachers?.filter(t => t.turno === turno).map(t => t.user_id) || []
        : existingTeachers?.map(t => t.user_id) || [];
      
      // Buscar docentes do grupo
      let query = supabase
        .from('users')
        .select(`
          id,
          name,
          identifier,
          default_role,
          user_profiles!inner(
            profile_id,
            profiles!inner(
              group_id,
              name
            )
          )
        `)
        .eq('type', 'Docente')
        .order('name');

      if (groupId) {
        query = query.eq('user_profiles.profiles.group_id', groupId);
      }

      const { data, error } = await query;

      if (error) throw error;
      
      const availableTeachers = (data || [])
        .filter(t => !existingIds.includes(t.id))
        .map(t => ({
          id: t.id,
          name: t.name,
          identifier: t.identifier,
          default_role: (t as any).default_role
        }));
        
      setTeachers(availableTeachers);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erro ao carregar docentes",
        description: error instanceof Error ? error.message : "Ocorreu um erro."
      });
      setTeachers([]);
    } finally {
      setLoading(false);
    }
  };

  const toggleTeacher = (teacherId: string) => {
    setSelectedTeacherIds(prev =>
      prev.includes(teacherId)
        ? prev.filter(id => id !== teacherId)
        : [...prev, teacherId]
    );
  };

  const toggleTurno = (turnoValue: string) => {
    setSelectedTurnos(prev =>
      prev.includes(turnoValue)
        ? prev.filter(t => t !== turnoValue)
        : [...prev, turnoValue]
    );
  };

  const removeTeacher = (teacherId: string) => {
    setSelectedTeacherIds(prev => prev.filter(id => id !== teacherId));
  };

  const handleAdd = async () => {
    if (selectedTeacherIds.length === 0) {
      toast({
        variant: "destructive",
        title: "Docente não selecionado",
        description: "Selecione pelo menos um docente."
      });
      return;
    }

    if (enableMultipleTurnos && selectedTurnos.length === 0) {
      toast({
        variant: "destructive",
        title: "Turno não selecionado",
        description: "Selecione pelo menos um turno."
      });
      return;
    }

    setIsAdding(true);
    try {
      const turnosToAdd = enableMultipleTurnos ? selectedTurnos : (turno ? [turno] : [null]);
      
      for (const selectedTeacherId of selectedTeacherIds) {
        const selectedTeacher = teachers.find(t => t.id === selectedTeacherId);
        const roleToUse = selectedTeacher?.default_role || 'titular';
        
        for (const turnoValue of turnosToAdd) {
          // Temporariamente definir o turno atual para a callback onAdd
          await onAdd(selectedTeacherId, roleToUse);
        }
      }
      
      toast({
        title: "Docentes adicionados",
        description: `${selectedTeacherIds.length} docente(s) adicionado(s) com sucesso!`
      });
      
      setSelectedTeacherIds([]);
      setSelectedTurnos(turno ? [turno] : []);
      setOpen(false);
      onClose();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erro ao adicionar docentes",
        description: error instanceof Error ? error.message : "Ocorreu um erro."
      });
    } finally {
      setIsAdding(false);
    }
  };

  const selectedTeachers = teachers.filter(t => selectedTeacherIds.includes(t.id));

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Adicionar Docentes</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Docentes (seleção múltipla)</Label>
            <Popover open={open} onOpenChange={setOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={open}
                  className="w-full justify-between"
                  disabled={loading}
                >
                  <span className="truncate">
                    {selectedTeacherIds.length > 0
                      ? `${selectedTeacherIds.length} docente(s) selecionado(s)`
                      : "Selecione docentes..."}
                  </span>
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-full p-0">
                <Command>
                  <CommandInput placeholder="Buscar docente..." />
                  <CommandList>
                    <CommandEmpty>
                      {loading ? "Carregando..." : "Nenhum docente disponível."}
                    </CommandEmpty>
                    <CommandGroup>
                      <ScrollArea className="h-[300px]">
                        {!loading && teachers.map((teacher) => (
                          <CommandItem
                            key={teacher.id}
                            value={`${teacher.name} ${teacher.identifier}`}
                            onSelect={() => toggleTeacher(teacher.id)}
                          >
                            <Checkbox
                              checked={selectedTeacherIds.includes(teacher.id)}
                              onCheckedChange={() => toggleTeacher(teacher.id)}
                              className="mr-2"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="font-medium truncate">{teacher.name}</p>
                              <p className="text-sm text-muted-foreground truncate">
                                Matrícula: {teacher.identifier}
                              </p>
                            </div>
                            <Badge 
                              variant={teacher.default_role === 'titular' ? 'default' : 'secondary'}
                              className="ml-2"
                            >
                              {teacher.default_role === 'titular' ? 'Titular' : 'Substituto'}
                            </Badge>
                          </CommandItem>
                        ))}
                      </ScrollArea>
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          </div>

          {selectedTeachers.length > 0 && (
            <div className="space-y-2">
              <Label>Selecionados</Label>
              <div className="flex flex-wrap gap-2">
                {selectedTeachers.map((teacher) => (
                  <Badge key={teacher.id} variant="secondary" className="pr-1">
                    {teacher.name}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-4 w-4 p-0 ml-1 hover:bg-transparent"
                      onClick={() => removeTeacher(teacher.id)}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {enableMultipleTurnos && (
            <div className="space-y-2">
              <Label>Turnos (seleção múltipla)</Label>
              <div className="flex flex-wrap gap-2">
                {availableTurnos.map((turnoOption) => (
                  <label key={turnoOption} className="flex items-center gap-2 cursor-pointer">
                    <Checkbox
                      checked={selectedTurnos.includes(turnoOption)}
                      onCheckedChange={() => toggleTurno(turnoOption)}
                    />
                    <span className="text-sm">{turnoOption}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {turno && (
            <div className="text-sm text-muted-foreground p-3 bg-muted rounded-md">
              Turno selecionado: <strong>{turno}</strong>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isAdding}>
            Cancelar
          </Button>
          <Button 
            onClick={handleAdd} 
            disabled={isAdding || loading || selectedTeacherIds.length === 0}
          >
            {isAdding ? 'Adicionando...' : `Adicionar ${selectedTeacherIds.length} docente(s)`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};