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
        // Buscar disciplinas do período do PEI
        const { data: peiData } = await supabase
          .from('peis')
          .select('course_period_id, turno')
          .eq('id', peiId)
          .single();

        if (peiData?.course_period_id) {
          let query = supabase
            .from('course_disciplines')
            .select(`
              id,
              turno,
              discipline:disciplines(id, name)
            `)
            .eq('course_period_id', peiData.course_period_id);
          
          // Filtrar pelo turno se especificado
          if (peiData.turno) {
            query = query.eq('turno', peiData.turno);
          }

          const { data: courseDisciplines, error } = await query;

          if (error) throw error;
          setDisciplines(courseDisciplines || []);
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
              Marque as disciplinas que precisam de PEA (Plano Educacional de Adaptação)
            </CardDescription>
          </CardHeader>
          <CardContent>
            {disciplines.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Nenhuma disciplina encontrada para este curso/semestre.
              </p>
            ) : (
              <div className="grid gap-4">
                {disciplines.map((courseDiscipline) => {
                  const discipline = courseDiscipline.discipline as any;
                  return (
                    <div
                      key={courseDiscipline.id}
                      className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-accent transition-colors"
                    >
                      <Checkbox
                        id={courseDiscipline.id}
                        checked={selectedDisciplines.includes(courseDiscipline.id)}
                        onCheckedChange={() => toggleDiscipline(courseDiscipline.id)}
                      />
                      <label
                        htmlFor={courseDiscipline.id}
                        className="flex-1 cursor-pointer"
                      >
                        <p className="font-medium">{discipline.name}</p>
                      </label>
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
