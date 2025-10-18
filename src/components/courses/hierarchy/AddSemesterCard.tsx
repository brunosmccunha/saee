import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface CourseYear {
  id: string;
  year: number;
  active: boolean;
  semesters?: any[];
}

interface AddSemesterCardProps {
  years: CourseYear[];
  onAdd: (courseYearId: string, semester: number, turno: string[] | null, copyFromPrevious: boolean, previousSemesterId?: string) => Promise<void>;
  loading?: boolean;
}

export const AddSemesterCard: React.FC<AddSemesterCardProps> = ({ years, onAdd, loading }) => {
  const [selectedYearId, setSelectedYearId] = useState('');
  const [semester, setSemester] = useState('');
  const [turnos, setTurnos] = useState<string[]>([]);
  const [copyFromPrevious, setCopyFromPrevious] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  const selectedYear = years.find(y => y.id === selectedYearId);
  const previousSemester = selectedYear?.semesters?.find(s => s.semester === (parseInt(semester) - 1));

  const handleSubmit = async () => {
    if (!selectedYearId || !semester || turnos.length === 0) {
      return;
    }

    setSubmitting(true);
    try {
      await onAdd(
        selectedYearId,
        parseInt(semester),
        turnos.length > 0 ? turnos : null,
        copyFromPrevious,
        copyFromPrevious ? previousSemester?.id : undefined
      );
      // Reset form
      setSemester('');
      setTurnos([]);
      setCopyFromPrevious(false);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao adicionar semestre",
        description: error.message || "Não foi possível adicionar o semestre",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const toggleTurno = (turno: string) => {
    setTurnos(prev => 
      prev.includes(turno) 
        ? prev.filter(t => t !== turno)
        : [...prev, turno]
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Adicionar Semestre</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="year-select">Ano *</Label>
            <Select value={selectedYearId} onValueChange={setSelectedYearId} disabled={loading || submitting}>
              <SelectTrigger id="year-select">
                <SelectValue placeholder="Selecione o ano" />
              </SelectTrigger>
              <SelectContent>
                {years.map(year => (
                  <SelectItem key={year.id} value={year.id}>
                    {year.year}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="semester-select">Semestre *</Label>
            <Select value={semester} onValueChange={setSemester} disabled={loading || submitting}>
              <SelectTrigger id="semester-select">
                <SelectValue placeholder="Selecione" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">1º Semestre</SelectItem>
                <SelectItem value="2">2º Semestre</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div>
          <Label>Turnos *</Label>
          <div className="flex gap-4 mt-2">
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="matutino" 
                checked={turnos.includes('Matutino')}
                onCheckedChange={() => toggleTurno('Matutino')}
                disabled={loading || submitting}
              />
              <Label htmlFor="matutino" className="font-normal cursor-pointer">
                Matutino
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="vespertino" 
                checked={turnos.includes('Vespertino')}
                onCheckedChange={() => toggleTurno('Vespertino')}
                disabled={loading || submitting}
              />
              <Label htmlFor="vespertino" className="font-normal cursor-pointer">
                Vespertino
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="noturno" 
                checked={turnos.includes('Noturno')}
                onCheckedChange={() => toggleTurno('Noturno')}
                disabled={loading || submitting}
              />
              <Label htmlFor="noturno" className="font-normal cursor-pointer">
                Noturno
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="integral" 
                checked={turnos.includes('Integral')}
                onCheckedChange={() => toggleTurno('Integral')}
                disabled={loading || submitting}
              />
              <Label htmlFor="integral" className="font-normal cursor-pointer">
                Integral
              </Label>
            </div>
          </div>
        </div>

        {previousSemester && (
          <div className="flex items-center space-x-2">
            <Checkbox 
              id="copy-previous" 
              checked={copyFromPrevious}
              onCheckedChange={(checked) => setCopyFromPrevious(checked as boolean)}
              disabled={loading || submitting}
            />
            <Label htmlFor="copy-previous" className="font-normal cursor-pointer">
              Copiar disciplinas do semestre anterior
            </Label>
          </div>
        )}

        <Button 
          onClick={handleSubmit} 
          disabled={!selectedYearId || !semester || turnos.length === 0 || loading || submitting}
          className="w-full"
        >
          <Plus className="h-4 w-4 mr-2" />
          Adicionar Semestre
        </Button>
      </CardContent>
    </Card>
  );
};
