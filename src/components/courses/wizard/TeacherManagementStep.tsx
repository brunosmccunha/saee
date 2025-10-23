import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Info, Plus, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useUsers } from '@/hooks/useUsers';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';

interface CourseDiscipline {
  id: string;
  discipline_id: string;
  course_semester_id: string;
  discipline?: {
    id: string;
    name: string;
    code: string;
  };
  course_semester?: {
    semester: number;
    course_year?: { year: number };
    turno: string[];
  };
}

interface UserDiscipline {
  id: string;
  user_id: string;
  discipline_id: string;
  role: string;
  user?: {
    id: string;
    name: string;
  };
}

interface TeacherManagementStepProps {
  courseId: string;
  semesters: any[];
  onRefresh: () => void;
}

export function TeacherManagementStep({ courseId, semesters, onRefresh }: TeacherManagementStepProps) {
  const [courseDisciplines, setCourseDisciplines] = useState<CourseDiscipline[]>([]);
  const [userDisciplines, setUserDisciplines] = useState<UserDiscipline[]>([]);
  const [addingTo, setAddingTo] = useState<string | null>(null);
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>('');
  const [selectedRole, setSelectedRole] = useState<string>('titular');
  const { users } = useUsers();
  const { toast } = useToast();

  const teachers = users.filter(u => u.type === 'Docente' || u.type === 'TAE');

  useEffect(() => {
    fetchData();
  }, [courseId]);

  const fetchData = async () => {
    const { data: disciplines } = await supabase
      .from('course_disciplines')
      .select(`
        id,
        discipline_id,
        course_semester_id,
        discipline:disciplines(id, name, code),
        course_semester:course_semesters(
          semester,
          turno,
          course_year:course_years(year)
        )
      `)
      .in('course_semester_id', semesters.map(s => s.id));

    if (disciplines) {
      setCourseDisciplines(disciplines as any);

      const disciplineIds = disciplines.map((d: any) => d.discipline_id);
      
      const { data: userDisc } = await supabase
        .from('user_disciplines')
        .select(`
          id,
          user_id,
          discipline_id,
          role,
          user:users(id, name)
        `)
        .in('discipline_id', disciplineIds)
        .eq('active', true);

      if (userDisc) {
        setUserDisciplines(userDisc as any);
      }
    }
  };

  const handleAddTeacher = async (disciplineId: string) => {
    if (!selectedTeacherId) return;

    try {
      const { error } = await supabase
        .from('user_disciplines')
        .insert({
          user_id: selectedTeacherId,
          discipline_id: disciplineId,
          role: selectedRole,
          active: true
        });

      if (error) throw error;

      toast({ title: 'Docente adicionado com sucesso!' });
      setAddingTo(null);
      setSelectedTeacherId('');
      setSelectedRole('titular');
      fetchData();
      onRefresh();
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Erro ao adicionar docente',
        description: error.message
      });
    }
  };

  const handleRemoveTeacher = async (userDisciplineId: string) => {
    try {
      const { error } = await supabase
        .from('user_disciplines')
        .delete()
        .eq('id', userDisciplineId);

      if (error) throw error;

      toast({ title: 'Docente removido com sucesso!' });
      fetchData();
      onRefresh();
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Erro ao remover docente',
        description: error.message
      });
    }
  };

  const getTeachersForDiscipline = (disciplineId: string) => {
    return userDisciplines.filter(ud => ud.discipline_id === disciplineId);
  };

  const disciplinesWithoutTeachers = courseDisciplines.filter(
    cd => getTeachersForDiscipline(cd.discipline_id).length === 0
  );

  return (
    <div className="space-y-6">
      <div className="border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted">
              <tr>
                <th className="text-left p-3 text-sm font-medium">Disciplina</th>
                <th className="text-left p-3 text-sm font-medium">Código</th>
                <th className="text-left p-3 text-sm font-medium">Sem/Ano</th>
                <th className="text-left p-3 text-sm font-medium">Turno</th>
                <th className="text-left p-3 text-sm font-medium">Docentes</th>
                <th className="text-right p-3 text-sm font-medium">Ações</th>
              </tr>
            </thead>
            <tbody>
              {courseDisciplines.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-muted-foreground">
                    Nenhuma disciplina cadastrada
                  </td>
                </tr>
              ) : (
                courseDisciplines.map(cd => {
                  const disciplineTeachers = getTeachersForDiscipline(cd.discipline_id);
                  return (
                    <tr key={cd.id} className="border-t hover:bg-muted/50">
                      <td className="p-3 text-sm">{cd.discipline?.name}</td>
                      <td className="p-3 text-sm">{cd.discipline?.code}</td>
                      <td className="p-3 text-sm">
                        {cd.course_semester?.semester}º Sem / {cd.course_semester?.course_year?.year}º Ano
                      </td>
                      <td className="p-3 text-sm">
                        <div className="flex gap-1">
                          {cd.course_semester?.turno?.map(t => (
                            <Badge key={t} variant="outline" className="text-xs">{t}</Badge>
                          ))}
                        </div>
                      </td>
                      <td className="p-3 text-sm">
                        {disciplineTeachers.length === 0 ? (
                          <Badge variant="destructive" className="text-xs">Sem docente</Badge>
                        ) : (
                          <div className="space-y-1">
                            {disciplineTeachers.map(dt => (
                              <div key={dt.id} className="flex items-center gap-2">
                                <span>{dt.user?.name}</span>
                                <Badge variant="secondary" className="text-xs">
                                  {dt.role === 'titular' ? 'T' : 'S'}
                                </Badge>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleRemoveTeacher(dt.id)}
                                  className="h-5 w-5 p-0"
                                >
                                  <Trash2 className="h-3 w-3 text-destructive" />
                                </Button>
                              </div>
                            ))}
                          </div>
                        )}
                      </td>
                      <td className="p-3 text-right">
                        <Popover 
                          open={addingTo === cd.id} 
                          onOpenChange={(open) => setAddingTo(open ? cd.id : null)}
                        >
                          <PopoverTrigger asChild>
                            <Button variant="outline" size="sm">
                              <Plus className="h-4 w-4" />
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-80">
                            <div className="space-y-4">
                              <h4 className="font-medium">Adicionar Docente</h4>
                              
                              <Select value={selectedTeacherId} onValueChange={setSelectedTeacherId}>
                                <SelectTrigger>
                                  <SelectValue placeholder="Selecione o docente" />
                                </SelectTrigger>
                                <SelectContent>
                                  {teachers.map(teacher => (
                                    <SelectItem key={teacher.id} value={teacher.id}>
                                      {teacher.name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>

                              <RadioGroup value={selectedRole} onValueChange={setSelectedRole}>
                                <div className="flex items-center space-x-2">
                                  <RadioGroupItem value="titular" id="titular" />
                                  <Label htmlFor="titular">Titular</Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <RadioGroupItem value="substituto" id="substituto" />
                                  <Label htmlFor="substituto">Substituto</Label>
                                </div>
                              </RadioGroup>

                              <Button
                                onClick={() => handleAddTeacher(cd.discipline_id)}
                                disabled={!selectedTeacherId}
                                className="w-full"
                              >
                                Adicionar
                              </Button>
                            </div>
                          </PopoverContent>
                        </Popover>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex items-center justify-between p-4 border rounded-lg bg-muted/30">
        <div className="flex gap-4">
          <div className="flex items-center gap-2">
            <Badge className="bg-green-500">
              {courseDisciplines.length - disciplinesWithoutTeachers.length}
            </Badge>
            <span className="text-sm">disciplinas com docentes</span>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="destructive">
              {disciplinesWithoutTeachers.length}
            </Badge>
            <span className="text-sm">disciplinas sem docentes</span>
          </div>
        </div>
      </div>

      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription>
          Adicione docentes às disciplinas. Cada disciplina pode ter múltiplos docentes (titular e substituto).
        </AlertDescription>
      </Alert>
    </div>
  );
}
