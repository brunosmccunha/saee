import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Check, ChevronsUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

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
}

export const QuickAddTeacher: React.FC<QuickAddTeacherProps> = ({
  isOpen,
  onClose,
  onAdd,
  disciplineId,
  groupId,
  turno,
}) => {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>('');
  const [open, setOpen] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen && disciplineId) {
      fetchTeachers();
    } else {
      setSelectedTeacherId('');
      setOpen(false);
      setTeachers([]);
    }
  }, [isOpen, groupId, disciplineId, turno]);

  const fetchTeachers = async () => {
    if (!disciplineId) {
      console.warn('⚠️ fetchTeachers chamado sem disciplineId');
      return;
    }

    console.log('🔍 Buscando docentes para disciplina:', disciplineId, 'turno:', turno);
    setLoading(true);
    setTeachers([]);
    try {
      // Buscar docentes já atribuídos a esta disciplina NESTE TURNO
      let existingQuery = supabase
        .from('user_disciplines')
        .select('user_id, active')
        .eq('discipline_id', disciplineId)
        .eq('active', true);
      
      // SEMPRE filtrar por turno (se null, buscar registros null)
      if (turno) {
        existingQuery = existingQuery.eq('turno', turno);
      } else {
        existingQuery = existingQuery.is('turno', null);
      }
      
      const { data: existingTeachers } = await existingQuery;
      const existingIds = existingTeachers?.map(t => t.user_id) || [];
      
      // Buscar docentes do grupo com perfil "Professores"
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

      // Filtrar por grupo se fornecido
      if (groupId) {
        query = query.eq('user_profiles.profiles.group_id', groupId);
      }

      const { data, error } = await query;

      if (error) throw error;
      
      // Filtrar docentes que já estão na disciplina e que não têm o perfil adequado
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

  const handleAdd = async () => {
    if (!selectedTeacherId) {
      toast({
        variant: "destructive",
        title: "Docente não selecionado",
        description: "Selecione um docente."
      });
      return;
    }

    setIsAdding(true);
    try {
      const selectedTeacher = teachers.find(t => t.id === selectedTeacherId);
      const roleToUse = selectedTeacher?.default_role || 'titular';
      
      await onAdd(selectedTeacherId, roleToUse);
      
      toast({
        title: "Docente adicionado",
        description: `${selectedTeacher?.name} adicionado como ${roleToUse === 'titular' ? 'Titular' : 'Substituto'}!`
      });
      
      setSelectedTeacherId('');
      setOpen(false);
      onClose();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erro ao adicionar docente",
        description: error instanceof Error ? error.message : "Ocorreu um erro."
      });
    } finally {
      setIsAdding(false);
    }
  };

  const selectedTeacher = teachers.find(t => t.id === selectedTeacherId);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Adicionar Docente</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Docente</Label>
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
                    {selectedTeacher
                      ? `${selectedTeacher.name} (${selectedTeacher.identifier})`
                      : "Selecione um docente..."}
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
                      {!loading && teachers.map((teacher) => (
                        <CommandItem
                          key={teacher.id}
                          value={`${teacher.name} ${teacher.identifier}`}
                          onSelect={() => {
                            setSelectedTeacherId(teacher.id);
                            setOpen(false);
                          }}
                        >
                          <Check
                            className={cn(
                              "mr-2 h-4 w-4",
                              selectedTeacherId === teacher.id ? "opacity-100" : "opacity-0"
                            )}
                          />
                          <div className="flex-1 min-w-0">
                            <p className="font-medium truncate">{teacher.name}</p>
                            <p className="text-sm text-muted-foreground truncate">Matrícula: {teacher.identifier}</p>
                          </div>
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          </div>

          {selectedTeacherId && selectedTeacher && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground p-3 bg-muted rounded-md">
              <Badge variant={selectedTeacher.default_role === 'titular' ? 'default' : 'secondary'}>
                {selectedTeacher.default_role === 'titular' ? 'Titular' : 'Substituto'}
              </Badge>
              <span>Este docente será adicionado com seu papel padrão</span>
            </div>
          )}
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
