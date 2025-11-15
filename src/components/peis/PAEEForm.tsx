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
import { Check, ChevronsUpDown, AlertCircle, UserCheck, UserX } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Alert, AlertDescription } from '@/components/ui/alert';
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


export const PAEEForm: React.FC<PAEEFormProps> = ({
  open,
  onOpenChange
}) => {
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
  const { toast} = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // FASE 1: Carregar grupos e auto-selecionar grupo do usuário
  useEffect(() => {
    loadGroups();
    autoSelectUserGroup();
  }, []);

  const autoSelectUserGroup = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      
      // LIMPAR cache antigo de grupos
      localStorage.removeItem('paee-selected-group');
      
      // Buscar ID real do usuário na tabela users
      const { data: userData } = await supabase
        .from('users')
        .select('id')
        .eq('email', user.email)
        .single();
      
      if (!userData) {
        console.error('[PAEE Form] ❌ Usuário não encontrado na tabela users');
        return;
      }
      
      // Buscar perfis com JOINs explícitos
      const { data: userProfiles, error } = await supabase
        .from('user_profiles')
        .select(`
          profile_id,
          profiles!inner (
            id,
            name,
            group_id,
            groups!inner (
              id,
              name
            )
          )
        `)
        .eq('user_id', userData.id);
      
      console.log('[PAEE Form] 🔍 Perfis encontrados:', userProfiles);
      
      if (error) {
        console.error('[PAEE Form] ❌ Erro ao buscar perfis:', error);
        return;
      }
      
      // Encontrar perfil CLAI ou Administradores (exceto Admin Geral)
      const relevantProfile = userProfiles?.find(up => {
        const profile = up.profiles as any;
        const group = profile?.groups as any;
        
        if (group?.name === 'Administração Geral') {
          setIsAdminGeral(true);
          return false;
        }
        
        return profile?.name === 'CLAI' || profile?.name === 'Administradores';
      });
      
      if (relevantProfile) {
        const profile = (relevantProfile as any).profiles;
        const group = profile?.groups;
        
        console.log('[PAEE Form] ✅ Grupo auto-selecionado:', {
          id: group?.id,
          name: group?.name,
          profile: profile?.name
        });
        setSelectedGroup(group?.id);
        setGroupName(group?.name);
      }
    } catch (error) {
      console.error('[PAEE Form] ❌ Erro fatal:', error);
    }
  };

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

  const calculateAge = (birthDate: string | undefined) => {
    if (!birthDate) return 18;
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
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
            id, name, birth_date, responsible_id
          )
        `)
        .eq('type', 'Estudante')
        .eq('active', true);

      if (error) throw error;

      const studentsData = data
        ?.map(ub => {
          const age = calculateAge(ub.user?.birth_date);
          const isMinor = age < 18;
          const hasResponsible = !!ub.user?.responsible_id;
          
          return {
            id: ub.user?.id || '',
            name: ub.user?.name || '',
            identifier: ub.identifier,
            birth_date: ub.user?.birth_date,
            responsible_id: ub.user?.responsible_id,
            canCreatePAEE: !isMinor || hasResponsible,
            blockReason: isMinor && !hasResponsible 
              ? 'Estudante menor de idade sem responsável cadastrado' 
              : undefined
          };
        })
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

    // Validar se o estudante pode ter PAEE criado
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
      // Buscar o usuário atual
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error('Usuário não autenticado');
      }

      console.log('[PAEE Create] 🚀 Iniciando criação de PAEE');
      console.log('[PAEE Create] 👤 Usuário:', user.email);
      console.log('[PAEE Create] 🏫 Grupo selecionado:', selectedGroup);
      console.log('[PAEE Create] 🎓 Estudante selecionado:', selectedStudent);

      // Buscar o ID do usuário na tabela users
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('id, email')
        .eq('email', user.email)
        .single();

      if (userError) {
        console.error('[PAEE Create] ❌ Erro ao buscar usuário:', userError);
        throw userError;
      }

      console.log('[PAEE Create] ✅ ID do usuário:', userData.id);

      // Verificar permissões do usuário
      const { data: userProfiles } = await supabase
        .from('user_profiles')
        .select(`
          profile:profiles!inner(
            id,
            name,
            group_id,
            group:groups!inner(id, name)
          )
        `)
        .eq('user_id', userData.id);

      console.log('[PAEE Create] 👥 Perfis do usuário:', userProfiles);

      // Verificar se já existe PAEE
      const { data: existingPaee } = await supabase
        .from('paees')
        .select('id, status')
        .eq('student_id', selectedStudent)
        .in('status', ['Ativo', 'Em elaboração', 'Autorizado'])
        .maybeSingle();

      if (existingPaee) {
        console.log('[PAEE Create] ⚠️ PAEE já existe:', existingPaee);
        toast({
          variant: "destructive",
          title: "PAEE já existe",
          description: `Este estudante já possui um PAEE (Status: ${existingPaee.status}).`,
        });
        setIsSubmitting(false);
        return;
      }

      console.log('[PAEE Create] ✅ Nenhum PAEE existente encontrado');
      
      // VALIDAR que o group_id existe e está correto
      const { data: groupExists } = await supabase
        .from('groups')
        .select('id, name')
        .eq('id', selectedGroup)
        .single();

      if (!groupExists) {
        console.error('[PAEE Create] ❌ Group ID inválido:', selectedGroup);
        toast({
          variant: "destructive",
          title: "Erro de configuração",
          description: "Grupo selecionado inválido. Recarregue a página e tente novamente.",
        });
        setIsSubmitting(false);
        return;
      }

      console.log('[PAEE Create] ✅ Grupo validado:', groupExists.name);
      
      // Obter sessão atual
      const { data: { session } } = await supabase.auth.getSession();
      console.log('[PAEE Create] 🔑 Auth UID:', session?.user?.id);
      console.log('[PAEE Create] 📧 Auth Email:', session?.user?.email);
      console.log('[PAEE Create] 🏢 Group ID:', selectedGroup);
      console.log('[PAEE Create] 🏢 Group Name:', groupExists.name);
      console.log('[PAEE Create] 👤 Student ID:', selectedStudent);
      console.log('[PAEE Create] 👨‍💼 Created By:', userData.id);
      
      // Verificar se auth.uid() corresponde ao userData.id
      if (session?.user?.id !== userData.id) {
        console.error('[PAEE Create] ⚠️ MISMATCH! auth.uid() != users.id');
        toast({
          variant: "destructive",
          title: "Erro de autenticação",
          description: "Sessão desincronizada. Faça logout e login novamente.",
        });
        setIsSubmitting(false);
        return;
      }
      
      // Forçar refresh da sessão antes do INSERT
      const { error: refreshError } = await supabase.auth.refreshSession();
      if (refreshError) {
        console.error('[PAEE Create] ❌ Erro ao renovar sessão:', refreshError);
      }
      
      // DEBUG: Testar permissões antes de inserir
      const { data: permissionsDebug } = await supabase
        .rpc('debug_paee_permissions', { _group_id: selectedGroup });
      
      console.log('[PAEE Create] 🔐 Permissões detectadas:', permissionsDebug);
      
      if (permissionsDebug && typeof permissionsDebug === 'object' && 'can_insert' in permissionsDebug) {
        if (!permissionsDebug.can_insert) {
          console.error('[PAEE Create] ❌ Usuário sem permissão para inserir PAEE');
          toast({
            variant: "destructive",
            title: "Sem permissão",
            description: "Você não tem permissão para criar PAEE neste grupo. Entre em contato com o administrador.",
          });
          setIsSubmitting(false);
          return;
        }
      }

      console.log('[PAEE Create] 📝 Tentando inserir PAEE...');

      // Criar o PAEE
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

      if (paeeError) {
        console.error('[PAEE Create] ❌ ERRO AO INSERIR PAEE:');
        console.error('[PAEE Create] 📋 Mensagem:', paeeError.message);
        console.error('[PAEE Create] 🔍 Detalhes:', paeeError.details);
        console.error('[PAEE Create] 💡 Hint:', paeeError.hint);
        console.error('[PAEE Create] 🔢 Code:', paeeError.code);
        throw paeeError;
      }

      console.log('[PAEE Create] ✅ PAEE criado com sucesso:', paeeData.id);

      toast({
        title: "PAEE criado",
        description: "PAEE criado com sucesso. Complete o Módulo 1 e depois solicite autorização no Módulo 2.",
      });

      onOpenChange(false);
      queryClient.invalidateQueries({ queryKey: ['paees'] });
      navigate(`/paees/${paeeData.id}`);
      
    } catch (error: any) {
      console.error('[PAEE Create] ❌ ERRO GERAL:', error);
      toast({
        variant: "destructive",
        title: "Erro ao criar PAEE",
        description: error.message || 'Erro desconhecido ao criar PAEE',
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
          <DialogTitle className={isMobile ? 'text-base' : 'text-lg'}>Criar Novo PAEE</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {isAdminGeral ? (
            <div className="space-y-2">
              <Label htmlFor="group" className={isMobile ? 'text-sm' : ''}>Grupo *</Label>
              <Select value={selectedGroup} onValueChange={setSelectedGroup}>
                <SelectTrigger className={isMobile ? 'text-sm' : ''}>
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
              <Label className={isMobile ? 'text-sm' : ''}>Grupo</Label>
              <div className="p-2 border rounded-md bg-muted">
                <span className="text-sm">{groupName}</span>
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="student" className={isMobile ? 'text-sm' : ''}>Estudante *</Label>
            <Popover open={openStudentCombobox} onOpenChange={setOpenStudentCombobox}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={openStudentCombobox}
                  className={`w-full justify-between ${isMobile ? 'text-sm' : ''}`}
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
                          <TooltipProvider key={student.id}>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <CommandItem
                                  value={student.id}
                                  onSelect={() => {
                                    if (student.canCreatePAEE) {
                                      setSelectedStudent(student.id);
                                      setOpenStudentCombobox(false);
                                      setSearchValue('');
                                    }
                                  }}
                                  disabled={!student.canCreatePAEE}
                                  className={cn(
                                    !student.canCreatePAEE && "opacity-50 cursor-not-allowed"
                                  )}
                                >
                                  {student.canCreatePAEE ? (
                                    <UserCheck className="mr-2 h-4 w-4 text-green-600" />
                                  ) : (
                                    <UserX className="mr-2 h-4 w-4 text-destructive" />
                                  )}
                                  <Check
                                    className={cn(
                                      "mr-2 h-4 w-4",
                                      selectedStudent === student.id ? "opacity-100" : "opacity-0"
                                    )}
                                  />
                                  {student.name} - {student.identifier}
                                </CommandItem>
                              </TooltipTrigger>
                              {!student.canCreatePAEE && (
                                <TooltipContent>
                                  <p className="text-sm">{student.blockReason}</p>
                                  <p className="text-xs text-muted-foreground mt-1">
                                    Cadastre um responsável na página de Usuários
                                  </p>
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

          <DialogFooter className={isMobile ? 'flex-col gap-2' : ''}>
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => handleOpenChange(false)} 
              disabled={isSubmitting}
              className={isMobile ? 'w-full' : ''}
            >
              Cancelar
            </Button>
            <Button 
              type="submit" 
              className={`bg-brasil-green hover:bg-brasil-green/90 ${isMobile ? 'w-full' : ''}`}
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
