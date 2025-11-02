import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Form, FormControl, FormField, FormItem, FormLabel } from '@/components/ui/form';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { InfoIcon } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface Module8FormProps {
  data: any;
  onSave: (data: any) => void;
  peiId: string;
}

export const Module8Form: React.FC<Module8FormProps> = ({ data, onSave, peiId }) => {
  const [disciplines, setDisciplines] = useState<any[]>([]);
  const [selectedDisciplines, setSelectedDisciplines] = useState<string[]>([]);
  const { toast } = useToast();

  const form = useForm({
    defaultValues: data || {
      disciplinas_selecionadas: []
    }
  });

  useEffect(() => {
    const fetchDisciplines = async () => {
      try {
        // Buscar o course_id do PEI
        const { data: peiData } = await supabase
          .from('peis')
          .select('course_id, turno')
          .eq('id', peiId)
          .single();

        if (peiData?.course_id) {
          // Buscar todos os períodos do curso
          const { data: periods } = await supabase
            .from('course_periods')
            .select('id, period_number, period_type')
            .eq('course_id', peiData.course_id)
            .eq('active', true)
            .order('period_number');

          if (periods && periods.length > 0) {
            const periodIds = periods.map(p => p.id);
            
            // Buscar todas as disciplinas de todos os períodos
            const { data: courseDisciplines, error } = await supabase
              .from('course_disciplines')
              .select(`
                id,
                course_period_id,
                discipline:disciplines(id, name)
              `)
              .in('course_period_id', periodIds);

            if (error) throw error;
            
            // Enriquecer com informações do período
            const enrichedDisciplines = courseDisciplines?.map(cd => {
              const period = periods.find(p => p.id === cd.course_period_id);
              return {
                ...cd,
                period_info: period
              };
            }) || [];
            
            setDisciplines(enrichedDisciplines);
          }
        }
      } catch (error: any) {
        toast({
          variant: "destructive",
          title: "Erro ao carregar disciplinas",
          description: error.message
        });
      }
    };

    fetchDisciplines();
  }, [peiId, toast]);

  useEffect(() => {
    if (data?.disciplinas_selecionadas) {
      setSelectedDisciplines(data.disciplinas_selecionadas);
    }
  }, [data]);

  const toggleDiscipline = (disciplineId: string) => {
    const newSelected = selectedDisciplines.includes(disciplineId)
      ? selectedDisciplines.filter(id => id !== disciplineId)
      : [...selectedDisciplines, disciplineId];
    
    setSelectedDisciplines(newSelected);
    onSave({ disciplinas_selecionadas: newSelected });
  };

  return (
    <Form {...form}>
      <div className="space-y-6">
        <Alert>
          <InfoIcon className="h-4 w-4" />
          <AlertDescription>
            Selecione as disciplinas que necessitam de adaptação curricular para este estudante.
          </AlertDescription>
        </Alert>

        <Card>
          <CardHeader>
            <CardTitle>Componentes Curriculares</CardTitle>
            <CardDescription>
              Marque as disciplinas que precisam de PEA (Plano Educacional de Adaptação) - Todas as disciplinas do curso
            </CardDescription>
          </CardHeader>
          <CardContent>
            {disciplines.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Nenhuma disciplina encontrada para este curso.
              </p>
            ) : (
              <div className="space-y-6">
                {/* Agrupar disciplinas por período */}
                {Array.from(new Set(disciplines.map(d => d.period_info?.period_number))).sort((a, b) => (a || 0) - (b || 0)).map(periodNum => {
                  const periodDisciplines = disciplines.filter(d => d.period_info?.period_number === periodNum);
                  const periodType = periodDisciplines[0]?.period_info?.period_type === 'year' ? 'Ano' : 'Período';
                  
                  return (
                    <div key={periodNum} className="space-y-3">
                      <h4 className="font-semibold text-sm text-muted-foreground border-b pb-2">
                        {periodNum}º {periodType}
                      </h4>
                      <div className="grid gap-3">
                        {periodDisciplines.map((courseDiscipline) => {
                          const discipline = courseDiscipline.discipline as any;
                          return (
                            <div
                              key={courseDiscipline.id}
                              className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-accent transition-colors cursor-pointer"
                              onClick={(e) => {
                                e.preventDefault();
                                toggleDiscipline(courseDiscipline.id);
                              }}
                            >
                              <Checkbox
                                id={courseDiscipline.id}
                                checked={selectedDisciplines.includes(courseDiscipline.id)}
                                onCheckedChange={(checked) => {
                                  toggleDiscipline(courseDiscipline.id);
                                }}
                              />
                              <div className="flex-1">
                                <p className="font-medium">{discipline.name}</p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <Alert>
          <InfoIcon className="h-4 w-4" />
          <AlertDescription>
            {selectedDisciplines.length} disciplina(s) selecionada(s) para adaptação
          </AlertDescription>
        </Alert>
      </div>
    </Form>
  );
};
