import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Info, AlertTriangle, Pencil } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface Semester {
  id: string;
  semester: number;
  turno: string[] | null;
  course_year_id: string;
  course_year?: { year: number };
}

interface ShiftManagementStepProps {
  semesters: Semester[];
  onRefresh: () => void;
}

const AVAILABLE_SHIFTS = ['Matutino', 'Vespertino', 'Noturno', 'Integral'];

export function ShiftManagementStep({ semesters, onRefresh }: ShiftManagementStepProps) {
  const [editingSemesterId, setEditingSemesterId] = useState<string | null>(null);
  const [selectedShifts, setSelectedShifts] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const handleEdit = (semester: Semester) => {
    setEditingSemesterId(semester.id);
    setSelectedShifts(semester.turno || []);
  };

  const handleToggleShift = (shift: string) => {
    setSelectedShifts(prev =>
      prev.includes(shift)
        ? prev.filter(s => s !== shift)
        : [...prev, shift]
    );
  };

  const handleSave = async () => {
    if (!editingSemesterId || selectedShifts.length === 0) {
      toast({
        variant: 'destructive',
        title: 'Erro',
        description: 'Selecione pelo menos um turno'
      });
      return;
    }

    try {
      setSaving(true);
      const { error } = await supabase
        .from('course_semesters')
        .update({ turno: selectedShifts })
        .eq('id', editingSemesterId);

      if (error) throw error;

      toast({ title: 'Turnos salvos com sucesso!' });
      setEditingSemesterId(null);
      onRefresh();
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Erro ao salvar turnos',
        description: error.message
      });
    } finally {
      setSaving(false);
    }
  };

  const semestersWithoutShifts = semesters.filter(s => !s.turno || s.turno.length === 0);

  return (
    <div className="space-y-6">
      {editingSemesterId && (
        <div className="border rounded-lg p-4 bg-primary/5">
          <h3 className="font-semibold mb-4">Configurar Turnos</h3>
          <div className="mb-4">
            {semesters.find(s => s.id === editingSemesterId) && (
              <p className="text-sm text-muted-foreground">
                {semesters.find(s => s.id === editingSemesterId)!.course_year?.year}º Ano - {' '}
                {semesters.find(s => s.id === editingSemesterId)!.semester}º Semestre
              </p>
            )}
          </div>
          <div className="space-y-3 mb-4">
            <p className="text-sm font-medium">Selecione os turnos disponíveis:</p>
            {AVAILABLE_SHIFTS.map(shift => (
              <div key={shift} className="flex items-center space-x-2">
                <Checkbox
                  id={shift}
                  checked={selectedShifts.includes(shift)}
                  onCheckedChange={() => handleToggleShift(shift)}
                />
                <label
                  htmlFor={shift}
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  {shift}
                </label>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <Button onClick={handleSave} disabled={saving || selectedShifts.length === 0}>
              {saving ? 'Salvando...' : 'Salvar Turnos'}
            </Button>
            <Button variant="outline" onClick={() => setEditingSemesterId(null)}>
              Cancelar
            </Button>
          </div>
        </div>
      )}

      <div>
        <h3 className="font-semibold mb-4">Todos os Semestres</h3>
        <div className="space-y-2">
          {semesters.length === 0 ? (
            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription>
                Adicione semestres primeiro para configurar turnos.
              </AlertDescription>
            </Alert>
          ) : (
            semesters
              .sort((a, b) => {
                const yearDiff = (a.course_year?.year || 0) - (b.course_year?.year || 0);
                return yearDiff !== 0 ? yearDiff : a.semester - b.semester;
              })
              .map(semester => (
                <div
                  key={semester.id}
                  className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-medium">
                      {semester.course_year?.year}º Ano - {semester.semester}º Sem
                    </span>
                    {semester.turno && semester.turno.length > 0 ? (
                      <div className="flex gap-1">
                        {semester.turno.map(t => (
                          <Badge key={t} variant="secondary">
                            {t}
                          </Badge>
                        ))}
                      </div>
                    ) : (
                      <Badge variant="destructive" className="flex items-center gap-1">
                        <AlertTriangle className="h-3 w-3" />
                        Nenhum turno
                      </Badge>
                    )}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEdit(semester)}
                  >
                    <Pencil className="h-4 w-4 mr-2" />
                    Editar
                  </Button>
                </div>
              ))
          )}
        </div>
      </div>

      {semestersWithoutShifts.length > 0 && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            {semestersWithoutShifts.length} semestre(s) sem turnos configurados. Configure todos antes de prosseguir.
          </AlertDescription>
        </Alert>
      )}

      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription>
          Cada semestre pode ter múltiplos turnos disponíveis.
        </AlertDescription>
      </Alert>
    </div>
  );
}
