import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Form, FormControl, FormField, FormItem, FormLabel, FormDescription } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { InfoIcon, Target } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface Module11FormProps {
  data: any;
  onSave: (data: any) => void;
}

export const Module11Form: React.FC<Module11FormProps> = ({ data, onSave }) => {
  const form = useForm({
    defaultValues: data || {
      objetivos_educacionais: '',
      estrategias_metodologicas: '',
      recursos_necessarios: '',
      criterios_avaliacao: '',
      responsaveis_execucao: ''
    }
  });

  useEffect(() => {
    if (data) {
      Object.keys(data).forEach((key) => {
        form.setValue(key as any, data[key]);
      });
    }
  }, [data, form]);

  useEffect(() => {
    const subscription = form.watch((value) => {
      onSave(value);
    });
    return () => subscription.unsubscribe();
  }, [form.watch, onSave]);

  return (
    <Form {...form}>
      <div className="space-y-6">
        <Alert>
          <Target className="h-4 w-4" />
          <AlertDescription>
            <strong>Plano de Ação:</strong> Defina os objetivos, estratégias e recursos necessários para o desenvolvimento do estudante.
          </AlertDescription>
        </Alert>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Objetivos e Metas</CardTitle>
          </CardHeader>
          <CardContent>
            <FormField
              control={form.control}
              name="objetivos_educacionais"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Objetivos Educacionais</FormLabel>
                  <FormControl>
                    <Textarea 
                      {...field} 
                      placeholder="Liste os objetivos de aprendizagem para o período..."
                      rows={6}
                    />
                  </FormControl>
                  <FormDescription>
                    Objetivos específicos, mensuráveis e alcançáveis
                  </FormDescription>
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Estratégias e Recursos</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="estrategias_metodologicas"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Estratégias Metodológicas</FormLabel>
                  <FormControl>
                    <Textarea 
                      {...field} 
                      placeholder="Descreva as metodologias e abordagens pedagógicas..."
                      rows={5}
                    />
                  </FormControl>
                  <FormDescription>
                    Como os objetivos serão alcançados? Quais métodos serão usados?
                  </FormDescription>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="recursos_necessarios"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Recursos Necessários</FormLabel>
                  <FormControl>
                    <Textarea 
                      {...field} 
                      placeholder="Liste os recursos materiais, tecnológicos e humanos..."
                      rows={4}
                    />
                  </FormControl>
                  <FormDescription>
                    Materiais adaptados, tecnologias assistivas, apoios
                  </FormDescription>
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Avaliação e Responsabilidades</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="criterios_avaliacao"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Critérios de Avaliação</FormLabel>
                  <FormControl>
                    <Textarea 
                      {...field} 
                      placeholder="Como o progresso será avaliado?"
                      rows={4}
                    />
                  </FormControl>
                  <FormDescription>
                    Indicadores de progresso, instrumentos de avaliação
                  </FormDescription>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="responsaveis_execucao"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Responsáveis pela Execução</FormLabel>
                  <FormControl>
                    <Textarea 
                      {...field} 
                      placeholder="Quem será responsável por cada ação?"
                      rows={4}
                    />
                  </FormControl>
                  <FormDescription>
                    Professores, coordenadores, família, profissionais de apoio
                  </FormDescription>
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <Alert>
          <InfoIcon className="h-4 w-4" />
          <AlertDescription>
            Após completar todos os módulos, o PEI estará pronto para ser implementado e acompanhado.
          </AlertDescription>
        </Alert>
      </div>
    </Form>
  );
};
