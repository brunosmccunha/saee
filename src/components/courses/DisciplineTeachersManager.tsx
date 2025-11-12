import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Plus, Trash2, Power, PowerOff, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { ConfirmDeleteDialog } from '@/components/ui/confirm-delete-dialog';

interface DisciplineTeachersManagerProps {
  disciplineId: string;
  disciplineName: string;
  groupId: string | null;
}

interface Teacher {
  id: string;
  user_id: string;
  role: string;
  active?: boolean;
  user: {
    id: string;
    name: string;
    identifier: string;
  };
}

interface User {
  id: string;
  name: string;
  identifier: string;
  type: string;
}

const DisciplineTeachersManager: React.FC<DisciplineTeachersManagerProps> = ({ 
  disciplineId,
  disciplineName,
  groupId
}) => {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [availableUsers, setAvailableUsers] = useState<User[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string>('');
  const [selectedRole, setSelectedRole] = useState<string>('titular');
  const [loading, setLoading] = useState(false);
  const [teacherToRemove, setTeacherToRemove] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    loadTeachers();
    loadAvailableUsers();
  }, [disciplineId, groupId]);

  const loadTeachers = async () => {
    try {
      const { data, error } = await supabase
        .from('user_disciplines')
        .select(`
          id,
          user_id,
          role,
          active,
          user:users(id, name, identifier)
        `)
        .eq('discipline_id', disciplineId);

      if (error) throw error;

      console.log('Docentes carregados:', data);
      setTeachers(data as unknown as Teacher[]);
    } catch (error: any) {
      console.error('Erro ao carregar docentes:', error);
    }
  };

  const loadAvailableUsers = async () => {
    try {
      const { data: allUsers, error: usersError } = await supabase
        .from('users')
        .select(`
          *,
          user_bonds!user_bonds_user_id_fkey!inner(type)
        `)
        .eq('user_bonds.type', 'Docente');

      if (usersError) throw usersError;

      // Se não há groupId definido, retornar todos os docentes
      if (!groupId) {
        setAvailableUsers(allUsers || []);
        return;
      }

      // Buscar o perfil "Professores" do grupo especificado
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('id')
        .eq('group_id', groupId)
        .eq('name', 'Professores')
        .single();

      if (profileError) {
        console.error('Perfil "Professores" não encontrado:', profileError);
        // Se não encontrar o perfil, retornar todos os docentes
        setAvailableUsers(allUsers || []);
        return;
      }

      // Buscar usuários que estão no perfil "Professores" do grupo
      const { data: userProfilesData, error } = await supabase
        .from('user_profiles')
        .select('user_id')
        .eq('profile_id', profileData.id);

      if (error) throw error;

      // Filtrar docentes que estão no grupo
      const userIdsInGroup = userProfilesData?.map(up => up.user_id) || [];
      const docentesData = allUsers?.filter(user => 
        userIdsInGroup.includes(user.id)
      ) || [];

      setAvailableUsers(docentesData);
    } catch (error: any) {
      console.error('Erro ao carregar usuários:', error);
      toast({
        variant: "destructive",
        title: "Erro ao carregar usuários",
        description: error.message,
      });
    }
  };

  const handleAddTeacher = async () => {
    if (!selectedUserId) {
      toast({
        variant: "destructive",
        title: "Selecione um docente",
        description: "É necessário selecionar um docente",
      });
      return;
    }

    // Verificar se o docente já está cadastrado
    const alreadyAdded = teachers.some(t => t.user_id === selectedUserId);
    if (alreadyAdded) {
      toast({
        variant: "destructive",
        title: "Docente já cadastrado",
        description: "Este docente já está vinculado a esta disciplina",
      });
      return;
    }

    setLoading(true);
    try {
      // Etapa 8.4: Buscar o curso vinculado à disciplina
      const { data: disciplineData } = await supabase
        .from('course_disciplines')
        .select(`
          course_period:course_periods!inner(
            course_id
          )
        `)
        .eq('discipline_id', disciplineId)
        .maybeSingle();

      const courseId = disciplineData?.course_period?.course_id;

      // Validação: Verificar se o docente é estudante neste curso
      if (courseId) {
        const { data: isStudent } = await supabase
          .rpc('user_is_student_in_course', {
            p_user_id: selectedUserId,
            p_course_id: courseId
          });

        if (isStudent) {
          toast({
            variant: "destructive",
            title: "Conflito de vínculo",
            description: "Este docente é estudante neste curso e não pode ser adicionado à disciplina.",
          });
          setLoading(false);
          return;
        }
      }

      const { data, error } = await supabase
        .from('user_disciplines')
        .insert({
          user_id: selectedUserId,
          discipline_id: disciplineId,
          role: selectedRole,
          active: true
        })
        .select(`
          id,
          user_id,
          role,
          active,
          user:users(id, name, identifier)
        `)
        .single();

      if (error) throw error;

      console.log('Docente adicionado:', data);
      await loadTeachers(); // Recarregar lista para garantir estado correto
      setSelectedUserId('');
      setSelectedRole('titular');

      toast({
        title: "Docente adicionado",
        description: "Docente vinculado com sucesso à disciplina",
      });
    } catch (error: any) {
      console.error('Erro ao adicionar docente:', error);
      toast({
        variant: "destructive",
        title: "Erro ao adicionar docente",
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleToggleTeacher = async (teacherId: string, currentActive: boolean | undefined) => {
    const newActiveState = !currentActive;
    try {
      const { error } = await supabase
        .from('user_disciplines')
        .update({ active: newActiveState })
        .eq('id', teacherId);

      if (error) throw error;

      console.log('Status atualizado:', { teacherId, oldActive: currentActive, newActive: newActiveState });
      await loadTeachers(); // Recarregar para garantir sincronização

      toast({
        title: newActiveState ? "Docente ativado" : "Docente desativado",
        description: newActiveState 
          ? "Docente reativado na disciplina" 
          : "Docente desvinculado temporariamente da disciplina",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao atualizar docente",
        description: error.message,
      });
    }
  };

  const handleRemoveTeacher = async (teacherId: string) => {
    try {
      const { error } = await supabase
        .from('user_disciplines')
        .delete()
        .eq('id', teacherId);

      if (error) throw error;

      setTeachers(teachers.filter(t => t.id !== teacherId));

      toast({
        title: "Docente removido",
        description: "Docente desvinculado da disciplina",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao remover docente",
        description: error.message,
      });
    }
  };

  const availableUsersFiltered = availableUsers.filter(
    user => !teachers.some(t => t.user_id === user.id)
  );

  return (
    <div className="space-y-4">
      {teachers.length === 0 && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Disciplina sem Docente</AlertTitle>
          <AlertDescription>
            Esta disciplina não possui docentes cadastrados. É obrigatório ter pelo menos 
            1 docente (titular ou substituto) ativo para permitir a criação de PEAs e RAIs.
          </AlertDescription>
        </Alert>
      )}

      {teachers.filter(t => t.active).length === 0 && teachers.length > 0 && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Todos os Docentes Estão Inativos</AlertTitle>
          <AlertDescription>
            Esta disciplina possui docentes cadastrados, mas todos estão inativos. 
            Ative pelo menos 1 docente para permitir a criação de PEAs e RAIs.
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Adicionar Docente - {disciplineName}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="teacher">Docente *</Label>
              <Select value={selectedUserId} onValueChange={setSelectedUserId}>
                <SelectTrigger id="teacher">
                  <SelectValue placeholder="Selecione um docente" />
                </SelectTrigger>
                <SelectContent>
                  {availableUsersFiltered.map((user) => (
                    <SelectItem key={user.id} value={user.id}>
                      <div className="flex flex-col">
                        <span className="font-medium truncate">{user.name}</span>
                        <span className="text-sm text-muted-foreground truncate">Matrícula: {user.identifier}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="role">Tipo *</Label>
              <Select value={selectedRole} onValueChange={setSelectedRole}>
                <SelectTrigger id="role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="titular">Titular</SelectItem>
                  <SelectItem value="substituto">Substituto</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <Button onClick={handleAddTeacher} disabled={loading} className="w-full">
            <Plus className="mr-2 h-4 w-4" />
            Adicionar Docente
          </Button>
        </CardContent>
      </Card>

      {teachers.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Docentes Cadastrados</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {teachers.map((teacher) => (
                <div
                  key={teacher.id}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium truncate">{teacher.user.name}</span>
                      <span className="text-sm text-muted-foreground truncate">Matrícula: {teacher.user.identifier}</span>
                      <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded whitespace-nowrap">
                        {teacher.role === 'titular' ? 'Titular' : 'Substituto'}
                      </span>
                      <span className={`text-xs px-2 py-1 rounded whitespace-nowrap ${
                        teacher.active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {teacher.active ? 'Ativo' : 'Inativo'}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleToggleTeacher(teacher.id, teacher.active)}
                      title={teacher.active ? "Desativar" : "Ativar"}
                    >
                      {teacher.active ? <PowerOff className="h-4 w-4" /> : <Power className="h-4 w-4" />}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setTeacherToRemove(teacher.id)}
                      title="Excluir"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {teachers.length === 0 && (
        <Card>
          <CardContent className="py-8">
            <p className="text-center text-muted-foreground">
              Nenhum docente cadastrado nesta disciplina
            </p>
          </CardContent>
        </Card>
      )}

      <ConfirmDeleteDialog
        open={teacherToRemove !== null}
        onOpenChange={(open) => !open && setTeacherToRemove(null)}
        onConfirm={async () => {
          if (teacherToRemove) {
            await handleRemoveTeacher(teacherToRemove);
            setTeacherToRemove(null);
          }
        }}
        title="Desvincular docente?"
        description="Tem certeza que deseja desvincular este docente da disciplina? Esta ação não pode ser desfeita."
      />
    </div>
  );
};

export default DisciplineTeachersManager;
