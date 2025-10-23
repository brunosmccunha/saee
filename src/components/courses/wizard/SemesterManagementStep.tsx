import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Trash2, Info, ArrowRight } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Year {
  id: string;
  year: number;
  active: boolean;
}

interface Semester {
  id: string;
  semester: number;
  active: boolean;
  course_year_id: string;
  course_year?: { year: number };
}

interface SemesterManagementStepProps {
  years: Year[];
  semesters: Semester[];
  onAddSemester: (yearId: string, semester: number) => Promise<void>;
  onRemoveSemester: (semesterId: string) => Promise<boolean>;
  onToggleSemesterStatus: (semesterId: string, active: boolean) => Promise<void>;
  onRefresh: () => void;
  onGoToNextStep?: () => void;
}

export function SemesterManagementStep({
  years,
  semesters,
  onAddSemester,
  onRemoveSemester,
  onToggleSemesterStatus,
  onRefresh,
  onGoToNextStep
}: SemesterManagementStepProps) {
  const [selectedYearId, setSelectedYearId] = useState<string>('');
  const [selectedSemester, setSelectedSemester] = useState<number>(1);
  const [adding, setAdding] = useState(false);
  const { toast } = useToast();

  const activeYears = years.filter(y => y.active);

  const handleAddSemester = async () => {
    if (!selectedYearId || !selectedSemester) return;

    try {
      setAdding(true);
      await onAddSemester(selectedYearId, selectedSemester);
      toast({ title: 'Semestre adicionado com sucesso!' });
      onRefresh();
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Erro ao adicionar semestre',
        description: error.message
      });
    } finally {
      setAdding(false);
    }
  };

  const handleRemoveSemester = async (semesterId: string) => {
    try {
      await onRemoveSemester(semesterId);
      toast({ title: 'Semestre removido com sucesso!' });
      onRefresh();
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Erro ao remover semestre',
        description: error.message
      });
    }
  };

  const handleToggleStatus = async (semesterId: string, currentStatus: boolean) => {
    try {
      await onToggleSemesterStatus(semesterId, !currentStatus);
      toast({ title: `Semestre ${!currentStatus ? 'ativado' : 'desativado'} com sucesso!` });
      onRefresh();
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Erro ao atualizar status',
        description: error.message
      });
    }
  };

  const groupedSemesters = years.map(year => ({
    year,
    semesters: semesters.filter(s => s.course_year_id === year.id)
  }));

  return (
    <div className="space-y-6">
      <div className="border rounded-lg p-4 bg-muted/30">
        <h3 className="font-semibold mb-4">Adicionar Novo Semestre</h3>
        <div className="space-y-3">
          <Select value={selectedYearId} onValueChange={setSelectedYearId}>
            <SelectTrigger>
              <SelectValue placeholder="Selecione o ano" />
            </SelectTrigger>
            <SelectContent>
              {activeYears.map(year => (
                <SelectItem key={year.id} value={year.id}>
                  {year.year}º Ano
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Select 
            value={selectedSemester.toString()} 
            onValueChange={(v) => setSelectedSemester(parseInt(v))}
          >
            <SelectTrigger>
              <SelectValue placeholder="Selecione o semestre" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">1º Semestre</SelectItem>
              <SelectItem value="2">2º Semestre</SelectItem>
            </SelectContent>
          </Select>

          <Button 
            onClick={handleAddSemester} 
            disabled={adding || !selectedYearId}
            className="w-full"
          >
            {adding ? 'Adicionando...' : '+ Adicionar Semestre'}
          </Button>
        </div>
      </div>

      <div>
        <h3 className="font-semibold mb-4">Semestres Cadastrados</h3>
        <div className="space-y-4">
          {activeYears.length === 0 ? (
            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription>
                Adicione anos ativos primeiro para criar semestres.
              </AlertDescription>
            </Alert>
          ) : groupedSemesters.every(g => g.semesters.length === 0) ? (
            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription>
                Nenhum semestre cadastrado ainda.
              </AlertDescription>
            </Alert>
          ) : (
            groupedSemesters.map(({ year, semesters: yearSemesters }) => (
              yearSemesters.length > 0 && (
                <div key={year.id}>
                  <h4 className="font-medium mb-2">{year.year}º Ano</h4>
                  <div className="space-y-2 ml-4">
                    {yearSemesters
                      .sort((a, b) => a.semester - b.semester)
                      .map(semester => (
                        <div
                          key={semester.id}
                          className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <span className="font-medium">{semester.semester}º Semestre</span>
                            <Badge variant={semester.active ? 'default' : 'secondary'}>
                              {semester.active ? 'Ativo' : 'Inativo'}
                            </Badge>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleToggleStatus(semester.id, semester.active)}
                            >
                              {semester.active ? 'Desativar' : 'Ativar'}
                            </Button>
                            {onGoToNextStep && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={onGoToNextStep}
                                title="Configurar turnos"
                              >
                                <ArrowRight className="h-4 w-4" />
                              </Button>
                            )}
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleRemoveSemester(semester.id)}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )
            ))
          )}
        </div>
      </div>

      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription>
          Use o botão "→" para configurar turnos de cada semestre.
        </AlertDescription>
      </Alert>
    </div>
  );
}
