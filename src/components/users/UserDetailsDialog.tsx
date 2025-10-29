
import React, { useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { User, useUsers } from '@/hooks/useUsers';
import { UserDisciplinesView } from './UserDisciplinesView';
import { format, parseISO } from 'date-fns';
import { pt } from 'date-fns/locale';
import { useIsMobile } from '@/hooks/use-mobile';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, UserPlus, Users, Unlink } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';

interface UserDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: User | null;
}

export const UserDetailsDialog: React.FC<UserDetailsDialogProps> = ({
  open,
  onOpenChange,
  user
}) => {
  const isMobile = useIsMobile();
  const { getStudentsByResponsible, unlinkResponsible, users } = useUsers();
  const [supervisedStudents, setSupervisedStudents] = useState<User[]>([]);
  const [responsible, setResponsible] = useState<User | null>(null);
  const [age, setAge] = useState<number | null>(null);
  const [isMinor, setIsMinor] = useState(false);

  useEffect(() => {
    // Reset all states when dialog opens or user changes
    setResponsible(null);
    setAge(null);
    setIsMinor(false);
    setSupervisedStudents([]);

    if (!user || !open) return;

    // Calcular idade
    if (user.birth_date) {
      const birthDate = parseISO(user.birth_date);
      const today = new Date();
      let calculatedAge = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        calculatedAge--;
      }
      
      setAge(calculatedAge);
      setIsMinor(calculatedAge < 18);
    }

    // Se for responsável, buscar estudantes supervisionados
    if (user.type === 'Responsável') {
      loadSupervisedStudents();
    }

    // Se for estudante com responsável, buscar dados do responsável
    if (user.responsible_id) {
      const resp = users.find(u => u.id === user.responsible_id);
      setResponsible(resp || null);
    }
  }, [user, open]);

  const loadSupervisedStudents = async () => {
    if (!user) return;
    const students = await getStudentsByResponsible(user.id);
    setSupervisedStudents(students);
  };

  const handleUnlink = async (studentId: string) => {
    const success = await unlinkResponsible(studentId);
    if (success) {
      loadSupervisedStudents();
    }
  };

  if (!user) return null;

  const formatDate = (dateString: string) => {
    try {
      return format(parseISO(dateString), 'dd/MM/yyyy HH:mm', { locale: pt });
    } catch (e) {
      return dateString;
    }
  };

  // Renderizar seção específica por tipo de usuário
  const renderUserSpecificSection = () => {
    switch (user.type) {
      case 'Docente':
        return (
          <div className="space-y-3">
            <h4 className="font-semibold text-lg border-b pb-2">
              Disciplinas Atribuídas
            </h4>
            <UserDisciplinesView user={user} isEditable={false} />
          </div>
        );
      
      case 'Estudante':
        return <StudentInfoSection user={user} />;
      
      case 'Coordenador':
        return <CoordinatorInfoSection user={user} />;
      
      case 'Administrador':
        return <AdminInfoSection />;
      
      case 'Técnico Administrativo em Educação':
        return <TAEInfoSection user={user} />;
      
      default:
        return null;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={`max-w-4xl ${isMobile ? 'w-[95vw] max-w-[95vw] h-[90vh] max-h-[90vh] p-4' : 'sm:max-w-[600px] max-h-[80vh]'} flex flex-col`}>
        <DialogHeader className={isMobile ? 'pb-2' : ''}>
          <DialogTitle className={isMobile ? 'text-lg' : 'text-xl'}>Detalhes do Usuário</DialogTitle>
        </DialogHeader>
        
        <div className={`space-y-4 overflow-y-auto flex-1 pr-2 ${isMobile ? '' : 'max-h-[calc(80vh-160px)]'}`}>
          {/* Alert para estudante menor sem responsável */}
          {user.type === 'Estudante' && isMinor && !user.responsible_id && (
            <Alert className="border-amber-500 bg-amber-50 dark:bg-amber-950/20">
              <AlertCircle className="h-4 w-4 text-amber-600" />
              <AlertDescription className="text-amber-800 dark:text-amber-200">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <strong>Atenção:</strong> Este estudante é menor de 18 anos e não possui responsável vinculado.
                  </div>
                </div>
              </AlertDescription>
            </Alert>
          )}

          {/* Informações Básicas */}
          <div className={`grid ${isMobile ? 'grid-cols-1' : 'grid-cols-2'} gap-4`}>
            <div className="space-y-3">
              <h4 className={`font-semibold ${isMobile ? 'text-base' : 'text-lg'} text-gray-800 border-b pb-2`}>
                Informações Pessoais
              </h4>
              <div className="space-y-3">
                <div className="bg-gray-50 p-3 rounded-lg">
                  <span className="block text-sm font-medium text-gray-600 mb-1">Nome</span>
                  <span className={`${isMobile ? 'text-sm' : 'text-base'} text-gray-900`}>{user.name}</span>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <span className="block text-sm font-medium text-gray-600 mb-1">E-mail</span>
                  <span className={`${isMobile ? 'text-sm' : 'text-base'} text-gray-900 break-all`}>{user.email}</span>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <span className="block text-sm font-medium text-gray-600 mb-1">Tipo</span>
                  <div className="flex items-center gap-2">
                    <span className={`${isMobile ? 'text-sm' : 'text-base'} text-gray-900`}>{user.type}</span>
                    {age !== null && user.type === 'Estudante' && (
                      <Badge variant={isMinor ? "secondary" : "default"} className="text-xs">
                        {age} anos
                      </Badge>
                    )}
                  </div>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <span className="block text-sm font-medium text-gray-600 mb-1">Identificador</span>
                  <span className={`${isMobile ? 'text-sm' : 'text-base'} text-gray-900`}>{user.identifier}</span>
                </div>
                {user.birth_date && (user.type === 'Estudante' || user.type === 'Responsável' || user.type === 'Colaborador externo') && (
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <span className="block text-sm font-medium text-gray-600 mb-1">Data de Nascimento</span>
                    <span className={`${isMobile ? 'text-sm' : 'text-base'} text-gray-900`}>
                      {format(parseISO(user.birth_date), 'dd/MM/yyyy', { locale: pt })}
                    </span>
                  </div>
                )}
                <div className="bg-gray-50 p-3 rounded-lg">
                  <span className="block text-sm font-medium text-gray-600 mb-1">Cadastrado em</span>
                  <span className={`${isMobile ? 'text-sm' : 'text-base'} text-gray-900`}>{formatDate(user.created_at)}</span>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              {renderUserSpecificSection()}
            </div>
          </div>

          {/* Informações de Responsável */}
          {responsible && (
            <Card className="p-4 bg-blue-50 dark:bg-blue-950/20 border-blue-200">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-blue-600" />
                  <h4 className="font-semibold text-blue-900 dark:text-blue-100">Responsável</h4>
                </div>
                <div className="space-y-1 text-sm">
                  <p><strong>Nome:</strong> {responsible.name}</p>
                  <p><strong>Identificador:</strong> {responsible.identifier}</p>
                  <p><strong>Email:</strong> {responsible.email}</p>
                </div>
              </div>
            </Card>
          )}

          {/* Lista de Estudantes Supervisionados */}
          {user.type === 'Responsável' && supervisedStudents.length > 0 && (
            <Card className="p-4">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  <h4 className="font-semibold">Estudantes Supervisionados ({supervisedStudents.length})</h4>
                </div>
                <div className="space-y-2">
                  {supervisedStudents.map((student) => (
                    <div
                      key={student.id}
                      className="flex items-center justify-between p-3 bg-muted rounded-lg"
                    >
                      <div>
                        <p className="font-medium">{student.name}</p>
                        <p className="text-sm text-muted-foreground">
                          Matrícula: {student.identifier}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleUnlink(student.id)}
                      >
                        <Unlink className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          )}
        </div>

        <div className={`flex justify-end pt-4 border-t flex-shrink-0 ${isMobile ? '' : ''}`}>
          <Button 
            variant="outline" 
            onClick={() => onOpenChange(false)}
            className={isMobile ? 'w-full' : ''}
          >
            Fechar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// Componentes de seção específica por tipo de usuário
const StudentInfoSection = ({ user }: { user: User }) => {
  const [bonds, setBonds] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStudentBonds = async () => {
      const { data } = await supabase
        .from('user_bonds')
        .select(`
          *,
          course:courses(name, nivel, formacao)
        `)
        .eq('user_id', user.id)
        .order('active', { ascending: false });
      
      setBonds(data || []);
      setLoading(false);
    };
    
    fetchStudentBonds();
  }, [user.id]);

  if (loading) {
    return <p className="text-sm text-muted-foreground">Carregando vínculos...</p>;
  }

  return (
    <div className="space-y-3">
      <h4 className="font-semibold text-lg border-b pb-2">
        Informações Acadêmicas
      </h4>
      {bonds.length > 0 ? (
        <div className="space-y-2">
          {bonds.map(bond => (
            <Card key={bond.id} className="p-3 bg-muted/50">
              <div className="space-y-1 text-sm">
                <p><span className="font-medium">Curso:</span> {bond.course?.name}</p>
                <p><span className="font-medium">Matrícula:</span> {bond.identifier}</p>
                {bond.turno && <p><span className="font-medium">Turno:</span> {bond.turno}</p>}
                <Badge variant={bond.active ? "default" : "secondary"} className="mt-1">
                  {bond.active ? "Ativo" : "Inativo"}
                </Badge>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          Nenhum vínculo acadêmico encontrado.
        </p>
      )}
    </div>
  );
};

const CoordinatorInfoSection = ({ user }: { user: User }) => {
  const [courses, setCourses] = useState<Array<{id: string; name: string; nivel: string; formacao: string}>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCoordinatedCourses = async () => {
      try {
        const { data }: any = await (supabase as any)
          .from('courses')
          .select('id, name, nivel, formacao')
          .eq('coordinator_id', user.id);
        
        setCourses(data || []);
      } catch (error) {
        console.error('Error fetching courses:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchCoordinatedCourses();
  }, [user.id]);

  if (loading) {
    return <p className="text-sm text-muted-foreground">Carregando cursos...</p>;
  }

  return (
    <div className="space-y-3">
      <h4 className="font-semibold text-lg border-b pb-2">
        Cursos Coordenados
      </h4>
      {courses.length > 0 ? (
        <div className="space-y-2">
          {courses.map(course => (
            <Card key={course.id} className="p-3 bg-muted/50">
              <p className="font-medium">{course.name}</p>
              <p className="text-sm text-muted-foreground">
                {course.nivel} - {course.formacao}
              </p>
            </Card>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          Nenhum curso sob coordenação.
        </p>
      )}
    </div>
  );
};

const AdminInfoSection = () => {
  return (
    <div className="space-y-3">
      <h4 className="font-semibold text-lg border-b pb-2">
        Permissões e Perfis
      </h4>
      <Alert className="bg-purple-50 dark:bg-purple-950/20 border-purple-200">
        <AlertDescription className="text-purple-800 dark:text-purple-200">
          👤 Este usuário possui privilégios administrativos.
        </AlertDescription>
      </Alert>
    </div>
  );
};

const TAEInfoSection = ({ user }: { user: User }) => {
  const [bonds, setBonds] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTAEBonds = async () => {
      const { data } = await supabase
        .from('user_bonds')
        .select(`
          *,
          course:courses(name, nivel, formacao)
        `)
        .eq('user_id', user.id)
        .order('active', { ascending: false });
      
      setBonds(data || []);
      setLoading(false);
    };
    
    fetchTAEBonds();
  }, [user.id]);

  if (loading) {
    return <p className="text-sm text-muted-foreground">Carregando vínculos...</p>;
  }

  return (
    <div className="space-y-3">
      <h4 className="font-semibold text-lg border-b pb-2">
        Vínculos Institucionais
      </h4>
      {bonds.length > 0 ? (
        <div className="space-y-2">
          {bonds.map(bond => (
            <Card key={bond.id} className="p-3 bg-muted/50">
              <div className="space-y-1 text-sm">
                <p className="font-semibold text-base">
                  {bond.type === 'Estudante' ? '📚 Vínculo Acadêmico' : '👔 Vínculo Funcional'}
                </p>
                
                {bond.type === 'Estudante' ? (
                  <>
                    {bond.course && <p><span className="font-medium">Curso:</span> {bond.course.name}</p>}
                    <p><span className="font-medium">Matrícula SUAP:</span> {bond.identifier}</p>
                    {bond.turno && <p><span className="font-medium">Turno:</span> {bond.turno}</p>}
                  </>
                ) : (
                  <p><span className="font-medium">Matrícula SIAPE:</span> {bond.identifier}</p>
                )}
                
                <Badge variant={bond.active ? "default" : "secondary"} className="mt-1">
                  {bond.active ? "Ativo" : "Inativo"}
                </Badge>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          Nenhum vínculo institucional encontrado.
        </p>
      )}
    </div>
  );
};
