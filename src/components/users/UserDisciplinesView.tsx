
import React, { useState, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Plus, X } from 'lucide-react';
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
import { Label } from '@/components/ui/label';
import { User } from '@/hooks/useUsers';
import { useDisciplines, UserDiscipline } from '@/hooks/useDisciplines';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { ConfirmDeleteDialog } from '@/components/ui/confirm-delete-dialog';

interface UserDisciplinesViewProps {
  user: User;
  isEditable?: boolean;
}

export const UserDisciplinesView: React.FC<UserDisciplinesViewProps> = ({ 
  user, 
  isEditable = false 
}) => {
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [selectedDisciplineId, setSelectedDisciplineId] = useState('');
  const [selectedRole, setSelectedRole] = useState('titular');
  const [isTeacher, setIsTeacher] = useState(false);
  const [assignmentToRemove, setAssignmentToRemove] = useState<string | null>(null);
  const { toast } = useToast();

  const {
    disciplines,
    userDisciplines,
    assignUserToDiscipline,
    removeUserFromDiscipline,
    fetchUserDisciplines
  } = useDisciplines();

  const userAssignments = userDisciplines.filter(ud => ud.user_id === user.id);
  
  const availableDisciplines = disciplines.filter(discipline => 
    !userAssignments.some(assignment => assignment.discipline_id === discipline.id)
  );

  // Etapa 7: Verificar vínculo ativo do usuário
  useEffect(() => {
    const checkTeacherBond = async () => {
      const { data: activeBond } = await supabase
        .from('user_bonds')
        .select('type')
        .eq('user_id', user.id)
        .eq('active', true)
        .maybeSingle();

      setIsTeacher(activeBond?.type?.toLowerCase() === 'docente');
    };

    checkTeacherBond();
  }, [user.id]);

  const handleAddDiscipline = async () => {
    if (!selectedDisciplineId) return;

    // Verificação adicional no frontend
    if (!isTeacher) {
      toast({
        variant: "destructive",
        title: "Acesso negado",
        description: "Apenas docentes podem receber disciplinas.",
      });
      return;
    }

    const success = await assignUserToDiscipline({
      user_id: user.id,
      discipline_id: selectedDisciplineId,
      role: selectedRole
    });

    if (success) {
      setSelectedDisciplineId('');
      setSelectedRole('titular');
      setShowAddDialog(false);
    }
  };

  const handleAddClick = () => {
    if (!isTeacher) {
      toast({
        variant: "destructive",
        title: "Acesso negado",
        description: "Apenas docentes podem receber disciplinas.",
      });
      return;
    }
    setShowAddDialog(true);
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

  if (userAssignments.length === 0) {
    if (!isEditable) {
      return (
        <p className="text-sm text-muted-foreground">
          Nenhuma disciplina atribuída no momento.
        </p>
      );
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="font-medium">Disciplinas</h4>
        {isEditable && (
          <Button
            size="sm"
            onClick={handleAddClick}
            className="bg-brasil-green hover:bg-brasil-green/90"
            disabled={!isTeacher}
          >
            <Plus className="h-3 w-3 mr-1" />
            Adicionar
          </Button>
        )}
      </div>

      {!isTeacher && (
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800">
            <strong>ℹ️ Informação:</strong> Este usuário não é docente e não possui disciplinas atribuídas.
          </p>
        </div>
      )}

      {userAssignments.length === 0 ? (
        <p className="text-muted-foreground text-sm">
          Nenhuma disciplina atribuída.
        </p>
      ) : (
        <div className="space-y-2">
          {userAssignments.map(assignment => (
            <div key={assignment.id} className="flex items-center justify-between p-2 border rounded">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">{assignment.discipline?.name}</span>
                <Badge className={getRoleColor(assignment.role)}>
                  {getRoleLabel(assignment.role)}
                </Badge>
              </div>
              {isEditable && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setAssignmentToRemove(assignment.id)}
                  className="text-red-500 hover:text-red-700"
                >
                  <X className="h-3 w-3" />
                </Button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Dialog para adicionar disciplina */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Adicionar Disciplina</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Disciplina</Label>
              <Select value={selectedDisciplineId} onValueChange={setSelectedDisciplineId}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione uma disciplina" />
                </SelectTrigger>
                <SelectContent>
                  {availableDisciplines.map(discipline => (
                    <SelectItem key={discipline.id} value={discipline.id}>
                      {discipline.name}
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

          <div className="flex justify-end gap-3 pt-4">
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>
              Cancelar
            </Button>
            <Button 
              onClick={handleAddDiscipline}
              disabled={!selectedDisciplineId}
              className="bg-brasil-green hover:bg-brasil-green/90"
            >
              Adicionar
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <ConfirmDeleteDialog
        open={assignmentToRemove !== null}
        onOpenChange={(open) => !open && setAssignmentToRemove(null)}
        onConfirm={() => {
          if (assignmentToRemove) {
            removeUserFromDiscipline(assignmentToRemove);
            setAssignmentToRemove(null);
          }
        }}
        title="Remover disciplina?"
        description="Tem certeza que deseja remover o usuário desta disciplina? Esta ação não pode ser desfeita."
      />
    </div>
  );
};
