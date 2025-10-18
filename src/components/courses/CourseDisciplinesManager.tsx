import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Trash2, Edit } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Discipline } from '@/types/courseTypes';
import EditDisciplineDialog from './EditDisciplineDialog';

interface CourseDisciplinesManagerProps {
  courseId: string | null;
  groupId: string | null;
  onDisciplinesChange?: (disciplines: Discipline[]) => void;
}

const CourseDisciplinesManager: React.FC<CourseDisciplinesManagerProps> = ({ 
  courseId,
  groupId,
  onDisciplinesChange 
}) => {
  const [disciplines, setDisciplines] = useState<Discipline[]>([]);
  const [newDiscipline, setNewDiscipline] = useState({ name: '', code: '', description: '' });
  const [loading, setLoading] = useState(false);
  const [editingDiscipline, setEditingDiscipline] = useState<Discipline | null>(null);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (courseId) {
      loadCourseDisciplines();
    }
  }, [courseId]);

  const loadCourseDisciplines = async () => {
    if (!courseId) return;

    try {
      const { data: courseDisciplines, error } = await supabase
        .from('course_disciplines')
        .select('discipline:disciplines(*)')
        .eq('course_semester_id', courseId);

      if (error) throw error;

      const disciplinesList = courseDisciplines?.map(cd => cd.discipline).filter(Boolean) || [];
      setDisciplines(disciplinesList as Discipline[]);
      onDisciplinesChange?.(disciplinesList as Discipline[]);
    } catch (error: any) {
      console.error('Erro ao carregar disciplinas:', error);
    }
  };

  const handleAddDiscipline = async () => {
    if (!newDiscipline.name || !newDiscipline.code) {
      toast({
        variant: "destructive",
        title: "Campos obrigatórios",
        description: "Nome e código são obrigatórios",
      });
      return;
    }

    setLoading(true);
    try {
      // Criar a disciplina com group_id
      const { data: discipline, error: createError } = await supabase
        .from('disciplines')
        .insert({
          name: newDiscipline.name,
          code: newDiscipline.code,
          description: newDiscipline.description || null,
          group_id: groupId,
          active: true
        })
        .select()
        .single();

      if (createError) throw createError;

      // Se houver courseId (semesterId), associar ao semestre
      if (courseId && discipline) {
        const { error: linkError } = await supabase
          .from('course_disciplines')
          .insert({
            course_semester_id: courseId,
            discipline_id: discipline.id
          });

        if (linkError) throw linkError;
      }

      setDisciplines([...disciplines, discipline]);
      onDisciplinesChange?.([...disciplines, discipline]);
      setNewDiscipline({ name: '', code: '', description: '' });

      toast({
        title: "Disciplina adicionada",
        description: "Disciplina criada com sucesso",
      });
    } catch (error: any) {
      console.error('Erro ao adicionar disciplina:', error);
      toast({
        variant: "destructive",
        title: "Erro ao adicionar disciplina",
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleToggleActive = async (disciplineId: string, currentActive: boolean) => {
    try {
      const { error } = await supabase
        .from('disciplines')
        .update({ active: !currentActive })
        .eq('id', disciplineId);

      if (error) throw error;

      const updatedDisciplines = disciplines.map(d => 
        d.id === disciplineId ? { ...d, active: !currentActive } : d
      );
      setDisciplines(updatedDisciplines);
      onDisciplinesChange?.(updatedDisciplines);

      toast({
        title: currentActive ? "Disciplina desativada" : "Disciplina ativada",
        description: "Status atualizado com sucesso",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao atualizar status",
        description: error.message,
      });
    }
  };

  const handleRemoveDiscipline = async (disciplineId: string) => {
    try {
      // Verificar se há docentes
      const { data: teachers } = await supabase
        .from('user_disciplines')
        .select('id')
        .eq('discipline_id', disciplineId);

      if (teachers && teachers.length > 0) {
        toast({
          variant: "destructive",
          title: "Não é possível remover",
          description: "Esta disciplina possui docentes cadastrados. Desative-a ao invés de remover.",
        });
        return;
      }

      // Remover associação do semestre
      if (courseId) {
        const { error: unlinkError } = await supabase
          .from('course_disciplines')
          .delete()
          .eq('course_semester_id', courseId)
          .eq('discipline_id', disciplineId);

        if (unlinkError) throw unlinkError;
      }

      // Tentar excluir a disciplina (só vai funcionar se não houver docentes)
      const { error: deleteError } = await supabase
        .from('disciplines')
        .delete()
        .eq('id', disciplineId);

      if (deleteError) {
        // Se não conseguir excluir, apenas remover da lista local
        console.error('Erro ao excluir disciplina:', deleteError);
      }

      const updatedDisciplines = disciplines.filter(d => d.id !== disciplineId);
      setDisciplines(updatedDisciplines);
      onDisciplinesChange?.(updatedDisciplines);

      toast({
        title: "Disciplina removida",
        description: "Disciplina removida do semestre",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao remover disciplina",
        description: error.message,
      });
    }
  };

    return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Adicionar Nova Disciplina</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name">Nome *</Label>
              <Input
                id="name"
                value={newDiscipline.name}
                onChange={(e) => setNewDiscipline({ ...newDiscipline, name: e.target.value })}
                placeholder="Ex: Matemática I"
              />
            </div>
            <div>
              <Label htmlFor="code">Código *</Label>
              <Input
                id="code"
                value={newDiscipline.code}
                onChange={(e) => setNewDiscipline({ ...newDiscipline, code: e.target.value })}
                placeholder="Ex: MAT001"
              />
            </div>
          </div>
          <div>
            <Label htmlFor="description">Descrição</Label>
            <Textarea
              id="description"
              value={newDiscipline.description}
              onChange={(e) => setNewDiscipline({ ...newDiscipline, description: e.target.value })}
              placeholder="Descrição da disciplina (opcional)"
              rows={2}
            />
          </div>
          <Button onClick={handleAddDiscipline} disabled={loading} className="w-full">
            <Plus className="mr-2 h-4 w-4" />
            Adicionar Disciplina
          </Button>
        </CardContent>
      </Card>

      {disciplines.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Disciplinas do Semestre</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {disciplines.map((discipline) => (
                <div
                  key={discipline.id}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{discipline.name}</span>
                      <span className="text-sm text-muted-foreground">({discipline.code})</span>
                      {!discipline.active && (
                        <span className="text-xs bg-destructive/10 text-destructive px-2 py-1 rounded">
                          Inativa
                        </span>
                      )}
                    </div>
                    {discipline.description && (
                      <p className="text-sm text-muted-foreground mt-1">{discipline.description}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-2">
                      <Checkbox
                        checked={discipline.active}
                        onCheckedChange={() => handleToggleActive(discipline.id, discipline.active)}
                      />
                      <Label className="text-sm">Ativa</Label>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setEditingDiscipline(discipline);
                        setShowEditDialog(true);
                      }}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveDiscipline(discipline.id)}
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
      
      <EditDisciplineDialog
        open={showEditDialog}
        onOpenChange={setShowEditDialog}
        discipline={editingDiscipline}
        groupId={groupId}
        onUpdate={loadCourseDisciplines}
      />
    </div>
  );
};

export default CourseDisciplinesManager;
