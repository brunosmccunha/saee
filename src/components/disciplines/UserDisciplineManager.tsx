
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { X } from 'lucide-react';
import { Discipline, UserDiscipline } from '@/hooks/useDisciplines';
import { User } from '@/hooks/useUsers';

interface UserDisciplineManagerProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  discipline: Discipline | null;
}

export const UserDisciplineManager: React.FC<UserDisciplineManagerProps> = ({
  isOpen,
  onOpenChange,
  discipline
}) => {
  const [selectedUserId, setSelectedUserId] = useState('');
  const [selectedRole, setSelectedRole] = useState('titular');

  // Mock data - in a real app this would come from props or hooks
  const users: User[] = [];
  const userDisciplines: UserDiscipline[] = [];
  const loading = false;

  const disciplineAssignments = userDisciplines.filter(
    ud => ud.discipline_id === discipline?.id
  );

  const availableUsers = users.filter(user => 
    !disciplineAssignments.some(assignment => assignment.user_id === user.id)
  );

  const handleAssign = async () => {
    if (!selectedUserId || !discipline) return;

    // Mock assignment - in a real app this would call an API
    console.log('Assigning user', selectedUserId, 'to discipline', discipline.id, 'with role', selectedRole);
    
    setSelectedUserId('');
    setSelectedRole('titular');
  };

  const handleRemove = async (assignmentId: string) => {
    // Mock removal - in a real app this would call an API
    console.log('Removing assignment', assignmentId);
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

  useEffect(() => {
    if (!isOpen) {
      setSelectedUserId('');
      setSelectedRole('titular');
    }
  }, [isOpen]);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>
            Gerenciar Professores - {discipline?.name}
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Professores Atuais */}
          <div>
            <h3 className="text-lg font-medium mb-3">Professores Atribuídos</h3>
            {disciplineAssignments.length === 0 ? (
              <p className="text-muted-foreground">Nenhum professor atribuído a esta disciplina.</p>
            ) : (
              <div className="space-y-2">
                {disciplineAssignments.map(assignment => (
                  <div key={assignment.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <span className="font-medium">{assignment.user?.name}</span>
                      <Badge className={getRoleColor(assignment.role)}>
                        {getRoleLabel(assignment.role)}
                      </Badge>
                      <span className="text-sm text-muted-foreground">
                        {assignment.user?.identifier}
                      </span>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleRemove(assignment.id)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Adicionar Novo Professor */}
          <div>
            <h3 className="text-lg font-medium mb-3">Adicionar Professor</h3>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Professor</Label>
                  <Select value={selectedUserId} onValueChange={setSelectedUserId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione um professor" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableUsers.map(user => (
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

              <Button 
                onClick={handleAssign}
                disabled={!selectedUserId || loading}
                className="bg-brasil-green hover:bg-brasil-green/90"
              >
                {loading ? 'Adicionando...' : 'Adicionar Professor'}
              </Button>
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Fechar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
