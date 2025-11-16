import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useQueryClient } from '@tanstack/react-query';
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
import { Check, ChevronsUpDown, UserCheck, UserX } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useIsMobile } from '@/hooks/use-mobile';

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
  birth_date?: string;
  responsible_id?: string;
  canCreatePAEE?: boolean;
  blockReason?: string;
}

export const PAEEForm: React.FC<PAEEFormProps> = ({ open, onOpenChange }) => {
  const isMobile = useIsMobile();
  const [selectedGroup, setSelectedGroup] = useState<string>('');
  const [selectedStudent, setSelectedStudent] = useState<string>('');
  const [groups, setGroups] = useState<Group[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [openStudentCombobox, setOpenStudentCombobox] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [isAdminGeral, setIsAdminGeral] = useState(false);
  const [groupName, setGroupName] = useState('');
  const { toast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  useEffect(() => {
    loadGroups();
    autoSelectUserGroup();
  }, []);

  const autoSelectUserGroup = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: userData } = await supabase
        .from('users')
        .select('id')
        .eq('email', user.email)
        .single();

      if (!userData) return;

      const { data: userProfiles } = await supabase
        .from('user_profiles')
        .select(`
          profile_id,
          profiles!inner(
            id,
            name,
            group_id,
            groups!inner(id, name)
          )
        `)
        .eq('user_id', userData.id);

      if (!userProfiles || userProfiles.length === 0) return;

      // Verificar se é Administrador Geral (mostra dropdown)
      const adminGeralProfile = userProfiles.find(up =>
        up.profiles?.name === 'Administradores' &&
        up.profiles?.groups?.name === 'Administração Geral'
      );

      if (adminGeralProfile) {
        setIsAdminGeral(true);
        return;
      }

      // AUTO-SELECIONAR GRUPO para Administradores de grupos específicos ou CLAI
      const groupProfile = userProfiles.find(up => 
        up.profiles?.name === 'Administradores' || 
        up.profiles?.name === 'CLAI'
      );

      if (groupProfile?.profiles?.groups) {
        setSelectedGroup(groupProfile.profiles.group_id);
        setGroupName(groupProfile.profiles.groups.name);
      }
    } catch (error) {
      console.error('Erro ao auto-selecionar grupo:', error);
    }
  };

  const loadGroups = async () => {
    try {
      const { data, error } = await supabase
        .from('groups')
        .select('id, name')
        .neq('name', 'Administração Geral')
        .order('name');

      if (error) throw error;
      setGroups(data || []);
    } catch (error) {
      console.error('Erro ao carregar grupos:', error);
    }
  };

  useEffect(() => {
    if (selectedGroup) {
      loadStudents();
    } else {
      setStudents([]);
    }
  }, [selectedGroup]);

  const calculateAge = (birthDate: string): number => {
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }

    return age;
  };

  const loadStudents = async () => {
    console.log('[PAEEForm] 🔍 Iniciando carregamento de estudantes');
    console.log('[PAEEForm] 📋 Grupo selecionado:', selectedGroup);
    console.log('[PAEEForm] 🏷️ Nome do grupo:', groupName);
    
    setLoadingStudents(true);
    try {
      // Primeiro, vamos verificar se o grupo existe
      const { data: groupData, error: groupError } = await supabase
        .from('groups')
        .select('id, name')
        .eq('id', selectedGroup)
        .single();
      
      if (groupError) {
        console.error('[PAEEForm] ❌ Erro ao verificar grupo:', groupError);
        throw groupError;
      }
      
      console.log('[PAEEForm] ✅ Grupo confirmado:', groupData);
      
      // Buscar todos os perfis do tipo student do grupo selecionado
      console.log('[PAEEForm] 🔍 Buscando perfis de estudante para group_id:', selectedGroup);
      
      const { data: profilesData, error: profilesError } = await supabase
        .from('user_profiles')
        .select(`
          user_id,
          profiles!inner(
            id,
            name,
            group_id,
            profile_type
          )
        `)
        .eq('profiles.group_id', selectedGroup)
        .eq('profiles.profile_type', 'student');
      
      console.log('[PAEEForm] 📊 Query de perfis executada');
      console.log('[PAEEForm] 📊 Resultado bruto:', profilesData);

      if (profilesError) {
        console.error('[PAEEForm] ❌ Erro ao buscar perfis:', profilesError);
        throw profilesError;
      }

      console.log('[PAEEForm] ✅ Perfis encontrados:', profilesData?.length || 0);

      const userIds = profilesData?.map(p => p.user_id) || [];
      
      if (userIds.length === 0) {
        console.log('[PAEEForm] ℹ️ Nenhum estudante encontrado para este grupo');
        setStudents([]);
        setLoadingStudents(false);
        return;
      }

      // Buscar dados completos dos usuários
      const { data: usersData, error: usersError } = await supabase
        .from('users')
        .select('id, name, identifier, birth_date, type, responsible_id')
        .in('id', userIds);

      if (usersError) {
        console.error('[PAEEForm] ❌ Erro ao buscar usuários:', usersError);
        throw usersError;
      }

      console.log('[PAEEForm] ✅ Usuários encontrados:', usersData?.length || 0);

      const processedStudents: Student[] = [];

      for (const user of usersData || []) {
        const age = user.birth_date ? calculateAge(user.birth_date) : 18;
        const isMinor = age < 18;
        const hasResponsible = !!user.responsible_id;

        let canCreatePAEE = true;
        let blockReason = '';

        if (isMinor && !hasResponsible) {
          canCreatePAEE = false;
          blockReason = `Estudante menor de idade (${age} anos) sem responsável legal cadastrado.`;
        }

        processedStudents.push({
          id: user.id,
          name: user.name,
          identifier: user.identifier,
          birth_date: user.birth_date || undefined,
          responsible_id: user.responsible_id || undefined,
          canCreatePAEE,
          blockReason
        });
      }

      console.log('[PAEEForm] ✅ Estudantes processados:', processedStudents.length);
      setStudents(processedStudents);
    } catch (error) {
      console.error('[PAEEForm] ❌ Erro ao carregar estudantes:', error);
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Não foi possível carregar os estudantes.",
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

    const student = students.find(s => s.id === selectedStudent);
    if (student && !student.canCreatePAEE) {
      toast({
        variant: "destructive",
        title: "Não é possível criar PAEE",
        description: student.blockReason,
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Usuário não autenticado');

      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('id')
        .eq('email', user.email)
        .single();

      if (userError) throw userError;

      const { data: existingPaee } = await supabase
        .from('paees')
        .select('id, status')
        .eq('student_id', selectedStudent)
        .in('status', ['Ativo', 'Em elaboração', 'Autorizado'])
        .maybeSingle();

      if (existingPaee) {
        toast({
          variant: "destructive",
          title: "PAEE já existe",
          description: `Este estudante já possui um PAEE (Status: ${existingPaee.status}).`,
        });
        setIsSubmitting(false);
        return;
      }

      const { data: paeeData, error: paeeError } = await supabase
        .from('paees')
        .insert({
          student_id: selectedStudent,
          group_id: selectedGroup,
          status: 'Em elaboração',
          authorization_status: 'draft',
          requires_reauthorization: false,
          created_by: userData.id
        })
        .select()
        .single();

      if (paeeError) throw paeeError;

      toast({
        title: "PAEE criado com sucesso",
        description: "Redirecionando para a página de detalhes.",
      });

      queryClient.invalidateQueries({ queryKey: ['paees'] });
      onOpenChange(false);
      navigate(`/paees/${paeeData.id}`);
    } catch (error: any) {
      console.error('Erro ao criar PAEE:', error);
      toast({
        variant: "destructive",
        title: "Erro ao criar PAEE",
        description: error.message || "Ocorreu um erro. Tente novamente.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      setSelectedGroup('');
      setSelectedStudent('');
      setStudents([]);
      setSearchValue('');
      setOpenStudentCombobox(false);
    } else {
      setSelectedGroup('');
      autoSelectUserGroup();
    }
    onOpenChange(newOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className={isMobile ? 'text-base' : 'text-lg'}>Criar Novo PAEE</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {isAdminGeral ? (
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
          ) : (
            <div className="space-y-2">
              <Label>Grupo</Label>
              <div className="p-2 border rounded-md bg-muted">
                <span className="text-sm">{groupName}</span>
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="student">Estudante *</Label>
            <Popover open={openStudentCombobox} onOpenChange={setOpenStudentCombobox}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  className="w-full justify-between"
                  disabled={!selectedGroup || loadingStudents}
                >
                  {selectedStudent
                    ? `${students.find(s => s.id === selectedStudent)?.name} - ${students.find(s => s.id === selectedStudent)?.identifier}`
                    : loadingStudents
                      ? "Carregando..."
                      : !selectedGroup
                        ? "Selecione um grupo primeiro"
                        : "Selecione um estudante"}
                  <ChevronsUpDown className="ml-2 h-4 w-4 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-full p-0">
                <Command>
                  <CommandInput
                    placeholder="Buscar..."
                    value={searchValue}
                    onValueChange={setSearchValue}
                  />
                  <CommandList>
                    <CommandEmpty>Nenhum estudante encontrado.</CommandEmpty>
                    <CommandGroup>
                      {students
                        .filter(s =>
                          s.name.toLowerCase().includes(searchValue.toLowerCase()) ||
                          s.identifier.toLowerCase().includes(searchValue.toLowerCase())
                        )
                        .map(student => (
                          <TooltipProvider key={student.id}>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <CommandItem
                                  value={student.id}
                                  onSelect={() => {
                                    if (student.canCreatePAEE) {
                                      setSelectedStudent(student.id);
                                      setOpenStudentCombobox(false);
                                    }
                                  }}
                                  disabled={!student.canCreatePAEE}
                                  className={cn(!student.canCreatePAEE && 'opacity-50 cursor-not-allowed')}
                                >
                                  <Check
                                    className={cn(
                                      'mr-2 h-4 w-4',
                                      selectedStudent === student.id ? 'opacity-100' : 'opacity-0'
                                    )}
                                  />
                                  <div className="flex items-center justify-between flex-1">
                                    <span>{student.name} - {student.identifier}</span>
                                    {student.canCreatePAEE ? (
                                      <UserCheck className="ml-2 h-4 w-4 text-green-600" />
                                    ) : (
                                      <UserX className="ml-2 h-4 w-4 text-destructive" />
                                    )}
                                  </div>
                                </CommandItem>
                              </TooltipTrigger>
                              {!student.canCreatePAEE && (
                                <TooltipContent className="max-w-xs">
                                  <p className="text-sm">{student.blockReason}</p>
                                </TooltipContent>
                              )}
                            </Tooltip>
                          </TooltipProvider>
                        ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          </div>

          <DialogFooter className="flex gap-2">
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
              disabled={isSubmitting || !selectedGroup || !selectedStudent}
            >
              {isSubmitting ? 'Criando...' : 'Criar PAEE'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
