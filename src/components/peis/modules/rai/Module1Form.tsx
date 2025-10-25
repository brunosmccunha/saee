import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Info } from 'lucide-react';

interface Module1FormProps {
  data: any;
  onSave: (data: any) => void;
}

export function Module1Form({ data, onSave }: Module1FormProps) {
  const form = useForm({
    defaultValues: {
      avancos_gerais: data?.avancos_gerais || '',
      dificuldades_aprendizagem: data?.dificuldades_aprendizagem || '',
      fatores_externos: data?.fatores_externos || '',
      parecer: data?.parecer || ''
    }
  });

  // Update form when data changes
  useEffect(() => {
    if (data) {
      form.reset({
        avancos_gerais: data.avancos_gerais || '',
        dificuldades_aprendizagem: data.dificuldades_aprendizagem || '',
        fatores_externos: data.fatores_externos || '',
        parecer: data.parecer || ''
      });
    }
  }, [data, form]);

  // Auto-save on form changes
  useEffect(() => {
    const subscription = form.watch((value) => {
      onSave(value);
    });
    return () => subscription.unsubscribe();
  }, [form, onSave]);

  return (
    <Form {...form}>
      <form className="space-y-6">
        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription>
            Este módulo documenta o relatório de avaliação da implementação do PEA, incluindo avanços, dificuldades e parecer final.
          </AlertDescription>
        </Alert>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Avanços e Progressos</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="avancos_gerais"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Avanços Gerais do Estudante</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Descreva os avanços e progressos observados no estudante durante a implementação do PEA..."
                      rows={6}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Dificuldades e Desafios</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="dificuldades_aprendizagem"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Dificuldades de Aprendizagem</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Descreva as dificuldades de aprendizagem identificadas durante a implementação do PEA..."
                      rows={6}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="fatores_externos"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Fatores Externos que Influenciaram</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Descreva fatores externos que influenciaram o processo de aprendizagem (família, saúde, contexto social, etc.)..."
                      rows={6}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Parecer Final</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="parecer"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Parecer do Docente</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Parecer final do docente sobre a implementação do PEA, incluindo recomendações para continuidade..."
                      rows={8}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>
      </form>
    </Form>
  );
}
