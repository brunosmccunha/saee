import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { useNavigate } from 'react-router-dom';
import { Check, ChevronsUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PAEEFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface Group {
  id: string;
  name: string;
}

interface Student {
  id: string;
  name: string;
  identifier: string;
}


export const PAEEForm: React.FC<PAEEFormProps> = ({
  open,
  onOpenChange
}) => {
  const [selectedGroup, setSelectedGroup] = useState<string>('');
  const [selectedStudent, setSelectedStudent] = useState<string>('');
  const [groups, setGroups] = useState<Group[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [openStudentCombobox, setOpenStudentCombobox] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const { toast} = useToast();
  const navigate = useNavigate();

  // Carregar grupos
  useEffect(() => {
    loadGroups();
  }, []);

  // Carregar estudantes quando o grupo for selecionado
  useEffect(() => {
    if (selectedGroup) {
      loadStudents(selectedGroup);
    } else {
      setStudents([]);
      setSelectedStudent('');
    }
  }, [selectedGroup]);

  const loadGroups = async () => {
    try {
      const { data, error } = await supabase
        .from('groups')
        .select('id, name')
        .order('name');

      if (error) throw error;
      setGroups(data || []);
    } catch (error: any) {
      console.error('Erro ao carregar grupos:', error);
      toast({
        variant: "destructive",
        title: "Erro ao carregar grupos",
        description: error.message,
      });
    }
  };

  const loadStudents = async (groupId: string) => {
    setLoadingStudents(true);
    try {
      // Buscar usuários com vínculo ativo do tipo "Estudante"
      const { data, error } = await supabase
        .from('user_bonds')
        .select(`
          user_id,
          identifier,
          user:users!user_bonds_user_id_fkey(
            id, name
          )
        `)
        .eq('type', 'Estudante')
        .eq('active', true);

      if (error) throw error;

      const studentsData = data
        ?.map(ub => ({
          id: ub.user?.id || '',
          name: ub.user?.name || '',
          identifier: ub.identifier // Usar o identifier do vínculo de estudante
        }))
        .filter(student => student.id) || [];

      setStudents(studentsData as Student[]);
    } catch (error: any) {
      console.error('Erro ao carregar estudantes:', error);
      toast({
        variant: "destructive",
        title: "Erro ao carregar estudantes",
        description: error.message,
      });
    } finally {
      setLoadingStudents(false);
    }
  };


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedGroup || !selectedStudent) {
      toast({
        variant: "destructive",
        title: "Campos obrigatórios",
        description: "Por favor, preencha todos os campos.",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      // Buscar o usuário atual
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error('Usuário não autenticado');
      }

      // Buscar o ID do usuário na tabela users
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('id')
        .eq('email', user.email)
        .single();

      if (userError) throw userError;

      // Verificar se já existe PAEE ativo para este estudante
      const { data: existingPaee } = await supabase
        .from('paees')
        .select('id')
        .eq('student_id', selectedStudent)
        .eq('status', 'Ativo')
        .maybeSingle();

      if (existingPaee) {
        toast({
          variant: "destructive",
          title: "PAEE já existe",
          description: "Este estudante já possui um PAEE ativo.",
        });
        setIsSubmitting(false);
        return;
      }

      // Criar o PAEE
      const { data: paeeData, error: paeeError } = await supabase
        .from('paees')
        .insert({
          group_id: selectedGroup,
          student_id: selectedStudent,
          created_by: userData.id,
          status: 'Em elaboração'
        })
        .select()
        .single();

      if (paeeError) throw paeeError;

      toast({
        title: "PAEE criado",
        description: "PAEE criado com sucesso. Você será redirecionado para o preenchimento.",
      });

      onOpenChange(false);
      
      // Redirecionar para a página de módulos PAEE
      navigate(`/paees/${paeeData.id}`);
    } catch (error: any) {
      console.error('Erro ao criar PAEE:', error);
      toast({
        variant: "destructive",
        title: "Erro ao criar PAEE",
        description: error.message,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      // Resetar formulário ao fechar
      setSelectedGroup('');
      setSelectedStudent('');
      setStudents([]);
      setSearchValue('');
      setOpenStudentCombobox(false);
    }
    onOpenChange(open);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Criar Novo PAEE</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="group">Grupo *</Label>
            <Select value={selectedGroup} onValueChange={setSelectedGroup}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione um grupo" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {groups.map(group => (
                    <SelectItem key={group.id} value={group.id}>
                      {group.name}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="student">Estudante *</Label>
            <Popover open={openStudentCombobox} onOpenChange={setOpenStudentCombobox}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={openStudentCombobox}
                  className="w-full justify-between"
                  disabled={!selectedGroup || loadingStudents}
                >
                  {selectedStudent
                    ? students.find((student) => student.id === selectedStudent)?.name + 
                      ' - ' + 
                      students.find((student) => student.id === selectedStudent)?.identifier
                    : loadingStudents 
                      ? "Carregando estudantes..." 
                      : !selectedGroup 
                        ? "Selecione um grupo primeiro" 
                        : "Selecione um estudante"}
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-full p-0" align="start">
                <Command>
                  <CommandInput 
                    placeholder="Buscar por nome ou matrícula..." 
                    value={searchValue}
                    onValueChange={setSearchValue}
                  />
                  <CommandList>
                    <CommandEmpty>Nenhum estudante encontrado.</CommandEmpty>
                    <CommandGroup>
                      {students
                        .filter(student => 
                          student.name.toLowerCase().includes(searchValue.toLowerCase()) ||
                          student.identifier.toLowerCase().includes(searchValue.toLowerCase())
                        )
                        .map((student) => (
                          <CommandItem
                            key={student.id}
                            value={student.id}
                            onSelect={() => {
                              setSelectedStudent(student.id);
                              setOpenStudentCombobox(false);
                              setSearchValue('');
                            }}
                          >
                            <Check
                              className={cn(
                                "mr-2 h-4 w-4",
                                selectedStudent === student.id ? "opacity-100" : "opacity-0"
                              )}
                            />
                            {student.name} - {student.identifier}
                          </CommandItem>
                        ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          </div>

          <DialogFooter>
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => handleOpenChange(false)} 
              disabled={isSubmitting}
            >
              Cancelar
            </Button>
            <Button 
              type="submit" 
              className="bg-brasil-green hover:bg-brasil-green/90" 
              disabled={isSubmitting}
            >
              {isSubmitting ? "Criando..." : "Criar PAEE"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
