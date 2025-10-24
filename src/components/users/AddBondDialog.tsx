import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';

interface AddBondDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (type: string, identifier: string, coursePeriodId?: string, turno?: string, schoolYear?: number) => Promise<boolean>;
  isSubmitting: boolean;
}

interface CoursePeriod {
  id: string;
  period_number: number;
  period_type: 'year' | 'period';
  course: {
    id: string;
    name: string;
    turnos?: string[];
  };
}

export const AddBondDialog: React.FC<AddBondDialogProps> = ({
  open,
  onOpenChange,
  onAdd,
  isSubmitting
}) => {
  const [type, setType] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [coursePeriodId, setCoursePeriodId] = useState('');
  const [turno, setTurno] = useState('');
  const [schoolYear, setSchoolYear] = useState<number>(new Date().getFullYear());
  const [coursePeriods, setCoursePeriods] = useState<CoursePeriod[]>([]);
  const [availableTurnos, setAvailableTurnos] = useState<string[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(false);

  useEffect(() => {
    if (type === 'Estudante') {
      fetchCoursePeriods();
    }
  }, [type]);

  useEffect(() => {
    if (coursePeriodId) {
      const selected = coursePeriods.find(cp => cp.id === coursePeriodId);
      setAvailableTurnos(selected?.course?.turnos || []);
      setTurno('');
    }
  }, [coursePeriodId, coursePeriods]);

  const fetchCoursePeriods = async () => {
    setLoadingCourses(true);
    try {
      const { data, error } = await supabase
        .from('course_periods')
        .select(`
          id,
          period_number,
          period_type,
          course:courses!inner(id, name, turnos)
        `)
        .eq('active', true)
        .order('period_number');

      if (error) throw error;
      setCoursePeriods((data || []) as CoursePeriod[]);
    } catch (error) {
      console.error('Error fetching course periods:', error);
    } finally {
      setLoadingCourses(false);
    }
  };

  const handleSubmit = async () => {
    if (!type || !identifier) return;
    
    if (type === 'Estudante' && (!coursePeriodId || !turno || !schoolYear)) {
      return;
    }
    
    const success = await onAdd(
      type, 
      identifier, 
      type === 'Estudante' ? coursePeriodId : undefined,
      type === 'Estudante' ? turno : undefined,
      type === 'Estudante' ? schoolYear : undefined
    );
    
    if (success) {
      setType('');
      setIdentifier('');
      setCoursePeriodId('');
      setTurno('');
      setSchoolYear(new Date().getFullYear());
      onOpenChange(false);
    }
  };

  const getIdentifierLabel = () => {
    if (type === 'Estudante' || type === 'Docente' || type === 'Técnico Administrativo em Educação') {
      return 'Matrícula';
    }
    return 'CPF';
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Adicionar Novo Vínculo</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="type">Tipo de Vínculo</Label>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione o tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Docente">Docente</SelectItem>
                <SelectItem value="Técnico Administrativo em Educação">Técnico Administrativo em Educação</SelectItem>
                <SelectItem value="Estudante">Estudante</SelectItem>
                <SelectItem value="Responsável">Responsável</SelectItem>
                <SelectItem value="Colaborador externo">Colaborador externo</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="identifier">{getIdentifierLabel()}</Label>
            <Input
              id="identifier"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder={`Digite ${getIdentifierLabel().toLowerCase()}`}
            />
          </div>

          {type === 'Estudante' && (
            <>
              <div className="space-y-2">
                <Label>Curso/Período</Label>
                <Select value={coursePeriodId} onValueChange={setCoursePeriodId} disabled={loadingCourses}>
                  <SelectTrigger>
                    <SelectValue placeholder={loadingCourses ? "Carregando..." : "Selecione o curso e período"} />
                  </SelectTrigger>
                  <SelectContent>
                    {coursePeriods.map((cp) => (
                      <SelectItem key={cp.id} value={cp.id}>
                        {cp.course.name} - {cp.period_number}º {cp.period_type === 'year' ? 'Ano' : 'Período'}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {coursePeriodId && availableTurnos.length > 0 && (
                <div className="space-y-2">
                  <Label>Turno</Label>
                  <Select value={turno} onValueChange={setTurno}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o turno" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableTurnos.map((t) => (
                        <SelectItem key={t} value={t}>
                          {t}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="schoolYear">Ano de Ingresso</Label>
                <Input
                  id="schoolYear"
                  type="number"
                  value={schoolYear}
                  onChange={(e) => setSchoolYear(parseInt(e.target.value))}
                  placeholder="Ex: 2025"
                  min={2000}
                  max={2100}
                />
              </div>
            </>
          )}
        </div>

        <DialogFooter>
          <Button 
            variant="outline" 
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
          >
            Cancelar
          </Button>
          <Button 
            onClick={handleSubmit}
            disabled={isSubmitting || !type || !identifier || (type === 'Estudante' && (!coursePeriodId || !turno || !schoolYear))}
            className="bg-brasil-green hover:bg-brasil-green/90"
          >
            {isSubmitting ? "Adicionando..." : "Adicionar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};