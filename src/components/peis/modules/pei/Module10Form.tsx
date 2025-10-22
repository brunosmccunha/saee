import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Form, FormControl, FormField, FormItem, FormLabel, FormDescription } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { InfoIcon } from 'lucide-react';

interface Module10FormProps {
  data: any;
  onSave: (data: any) => void;
}

export const Module10Form: React.FC<Module10FormProps> = ({ data, onSave }) => {
  const form = useForm({
    defaultValues: data || {
      caracteristicas_gerais: '',
      potencialidades: '',
      necessidades_educacionais: '',
      interesses: '',
      estilo_aprendizagem: ''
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
          <InfoIcon className="h-4 w-4" />
          <AlertDescription>
            Descreva as características do estudante que são relevantes para o planejamento educacional.
          </AlertDescription>
        </Alert>

        <FormField
          control={form.control}
          name="caracteristicas_gerais"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Características Gerais do Estudante</FormLabel>
              <FormControl>
                <Textarea 
                  {...field} 
                  placeholder="Descreva as características gerais, comportamento, socialização..."
                  rows={5}
                />
              </FormControl>
              <FormDescription>
                Informações sobre personalidade, relações sociais, autonomia
              </FormDescription>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="potencialidades"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Potencialidades e Habilidades</FormLabel>
              <FormControl>
                <Textarea 
                  {...field} 
                  placeholder="Identifique os pontos fortes e habilidades do estudante..."
                  rows={4}
                />
              </FormControl>
              <FormDescription>
                O que o estudante faz bem? Quais são seus talentos?
              </FormDescription>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="necessidades_educacionais"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Necessidades Educacionais Específicas</FormLabel>
              <FormControl>
                <Textarea 
                  {...field} 
                  placeholder="Descreva as necessidades educacionais específicas..."
                  rows={5}
                />
              </FormControl>
              <FormDescription>
                Adaptações necessárias, recursos, apoios
              </FormDescription>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="interesses"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Interesses e Preferências</FormLabel>
              <FormControl>
                <Textarea 
                  {...field} 
                  placeholder="O que motiva o estudante? Quais são seus interesses?"
                  rows={4}
                />
              </FormControl>
              <FormDescription>
                Atividades, temas, áreas de interesse
              </FormDescription>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="estilo_aprendizagem"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Estilo de Aprendizagem</FormLabel>
              <FormControl>
                <Textarea 
                  {...field} 
                  placeholder="Como o estudante aprende melhor? Visual, auditivo, cinestésico..."
                  rows={4}
                />
              </FormControl>
              <FormDescription>
                Estratégias e métodos que funcionam melhor
              </FormDescription>
            </FormItem>
          )}
        />
      </div>
    </Form>
  );
};
