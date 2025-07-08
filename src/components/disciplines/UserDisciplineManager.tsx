
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Card } from '@/components/ui/card';
import { Discipline, useDisciplines } from '@/hooks/useDisciplines';
import { useUsers } from '@/hooks/useUsers';
import { useToast } from '@/hooks/use-toast';
import { BookOpen, UserPlus, X, Loader2 } from 'lucide-react';

interface UserDisciplineManagerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  discipline: Discipline | null;
}

export const UserDisciplineManager: React.FC<UserDisciplineManagerProps> = ({
  open,
  onOpenChange,
  discipline
}) => {
  const [selectedUserId, setSelectedUserId] = useState('');
  const [selectedRole, setSelectedRole] = useState('titular');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const { 
    userDisciplines, 
    assignUserToDiscipline, 
    removeUserFromDiscipline,
    fetchUserDisciplines 
  } = useDisciplines();
  
  const { users } = useUsers();

  useEffect(() => {
    if (discipline && open) {
      fetchUserDisciplines();
    }
  }, [discipline, open]);

  const disciplineAssignments = userDisciplines.filter(
    ud => ud.discipline_id === discipline?.id
  );

  // Filtrar apenas professores
  const availableTeachers = users.filter(user => 
    user.type.toLowerCase() === 'professor' &&
    !disciplineAssignments.some(assignment => assignment.user_id === user.id)
  );

  const handleAssignUser = async () => {
    if (!discipline || !selectedUserId) return;

    setIsSubmitting(true);
    const success = await assignUserToDiscipline({
      user_id: selectedUserId,
      discipline_id: discipline.id,
      role: selectedRole
    });

    if (success) {
      setSelectedUserId('');
      setSelectedRole('titular');
    }
    setIsSubmitting(false);
  };

  const handleRemoveUser = async (assignmentId: string) => {
    await removeUserFromDiscipline(assignmentId);
  };

  const getRoleLabel = (role: string) => {
    const roleLabels: { [key: string]: string } = {
      'titular': 'Titular',
      'substituto': 'Substituto',
      'monitor': 'Monitor'
    };
    return roleLabels[role] || role;
  };

  const getRoleColor = (role: string) => {
    const roleColors: { [key: string]: string } = {
      'titular': 'bg-blue-100 text-blue-800',
      'substituto': 'bg-yellow-100 text-yellow-800',
      'monitor': 'bg-green-100 text-green-800'
    };
    return roleColors[role] || 'bg-gray-100 text-gray-800';
  };

  if (!discipline) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Gerenciar Professores - {discipline.name}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Badge variant="secondary">
              Código: {discipline.code}
            </Badge>
          </div>

          <Separator />

          {/* Seção para adicionar professores */}
          <Card className="p-4">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <UserPlus className="h-4 w-4" />
                <h4 className="font-medium">Atribuir Professor</h4>
              </div>

              {availableTeachers.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Todos os professores já foram atribuídos a esta disciplina.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Professor</Label>
                    <Select value={selectedUserId} onValueChange={setSelectedUserId}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione um professor" />
                      </SelectTrigger>
                      <SelectContent>
                        {availableTeachers.map(user => (
                          <SelectItem key={user.id} value={user.id}>
                            {user.name} ({user.identifier})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Papel</Label>
                    <Select value={selectedRole} onValueChange={setSelectedRole}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="titular">Titular</SelectItem>
                        <SelectItem value="substituto">Substituto</SelectItem>
                        <SelectItem value="monitor">Monitor</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}

              {availableTeachers.length > 0 && (
                <Button
                  onClick={handleAssignUser}
                  disabled={!selectedUserId || isSubmitting}
                  className="bg-brasil-green hover:bg-brasil-green/90"
                >
                  {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Atribuir Professor
                </Button>
              )}
            </div>
          </Card>

          {/* Lista de professores atribuídos */}
          <div className="space-y-3">
            <h4 className="font-medium">Professores Atribuídos ({disciplineAssignments.length})</h4>
            
            {disciplineAssignments.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Nenhum professor atribuído a esta disciplina.
              </p>
            ) : (
              <ScrollArea className="h-[200px]">
                <div className="space-y-2">
                  {disciplineAssignments.map(assignment => (
                    <Card key={assignment.id} className="p-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div>
                            <p className="font-medium">{assignment.user?.name}</p>
                            <p className="text-sm text-muted-foreground">
                              {assignment.user?.identifier} • {assignment.user?.email}
                            </p>
                          </div>
                          <Badge className={getRoleColor(assignment.role)}>
                            {getRoleLabel(assignment.role)}
                          </Badge>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleRemoveUser(assignment.id)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              </ScrollArea>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button 
            variant="outline" 
            onClick={() => onOpenChange(false)}
          >
            Fechar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
