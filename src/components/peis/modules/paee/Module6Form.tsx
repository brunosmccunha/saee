import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Form, FormControl, FormField, FormItem, FormLabel } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { InfoIcon } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface Module6FormProps {
  data: any;
  onSave: (data: any) => void;
}

const recursosAcessibilidade = [
  'Intérprete de Libras',
  'Ledor',
  'Transcritor',
  'Material ampliado',
  'Material em Braille',
  'Tecnologia assistiva',
  'Outro'
];

export const Module6Form: React.FC<Module6FormProps> = ({ data, onSave }) => {
  const [currentUser, setCurrentUser] = React.useState<string>('');

  const form = useForm({
    defaultValues: {
      historico_escolar: data?.historico_escolar || '',
      disciplinas_dificuldade: data?.disciplinas_dificuldade || '',
      disciplinas_desempenho: data?.disciplinas_desempenho || '',
      recursos_acessibilidade: data?.recursos_acessibilidade || [],
      recurso_outro: data?.recurso_outro || '',
      tecnologia_assistiva_especificar: data?.tecnologia_assistiva_especificar || '',
      observacoes_pedagogicas: data?.observacoes_pedagogicas || '',
      data_preenchimento: data?.data_preenchimento || new Date().toISOString().split('T')[0],
      responsavel_preenchimento: data?.responsavel_preenchimento || ''
    }
  });

  useEffect(() => {
    const fetchCurrentUser = async () => {
      const { data: userData } = await supabase.auth.getUser();
      if (userData.user?.email) {
        const { data: userRecord } = await supabase
          .from('users')
          .select('name')
          .eq('email', userData.user.email)
          .single();
        
        if (userRecord) {
          setCurrentUser(userRecord.name);
          form.setValue('responsavel_preenchimento', userRecord.name);
        }
      }
    };

    fetchCurrentUser();
  }, []);

  useEffect(() => {
    const subscription = form.watch((value) => {
      onSave(value);
    });
    return () => subscription.unsubscribe();
  }, [form.watch, onSave]);

  const recursosNecessarios = form.watch('recursos_acessibilidade') || [];

  return (
    <Form {...form}>
      <div className="space-y-6">
        <Alert>
          <InfoIcon className="h-4 w-4" />
          <AlertDescription>
            Informações sobre o histórico escolar e necessidades do estudante na instituição.
          </AlertDescription>
        </Alert>

        <FormField
          control={form.control}
          name="historico_escolar"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Histórico escolar na instituição</FormLabel>
              <FormControl>
                <Textarea 
                  {...field}
                  placeholder="Descreva o histórico do estudante na instituição..."
                  rows={4}
                />
              </FormControl>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="disciplinas_dificuldade"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Disciplinas com maior dificuldade</FormLabel>
              <FormControl>
                <Textarea 
                  {...field}
                  placeholder="Liste as disciplinas em que o estudante apresenta maior dificuldade..."
                  rows={3}
                />
              </FormControl>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="disciplinas_desempenho"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Disciplinas com melhor desempenho</FormLabel>
              <FormControl>
                <Textarea 
                  {...field}
                  placeholder="Liste as disciplinas em que o estudante apresenta melhor desempenho..."
                  rows={3}
                />
              </FormControl>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="recursos_acessibilidade"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Necessita de recursos de acessibilidade?</FormLabel>
              <div className="space-y-2 mt-2">
                {recursosAcessibilidade.map(recurso => (
                  <div key={recurso} className="flex items-center space-x-2">
                    <Checkbox
                      checked={field.value?.includes(recurso)}
                      onCheckedChange={(checked) => {
                        const newValue = checked
                          ? [...(field.value || []), recurso]
                          : field.value?.filter((v: string) => v !== recurso);
                        field.onChange(newValue);
                      }}
                    />
                    <Label className="font-normal cursor-pointer">{recurso}</Label>
                  </div>
                ))}
              </div>
            </FormItem>
          )}
        />

        {recursosNecessarios.includes('Tecnologia assistiva') && (
          <FormField
            control={form.control}
            name="tecnologia_assistiva_especificar"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Especifique a tecnologia assistiva</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Descreva qual tecnologia assistiva" />
                </FormControl>
              </FormItem>
            )}
          />
        )}

        {recursosNecessarios.includes('Outro') && (
          <FormField
            control={form.control}
            name="recurso_outro"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Especifique outro recurso</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Descreva o recurso" />
                </FormControl>
              </FormItem>
            )}
          />
        )}

        <FormField
          control={form.control}
          name="observacoes_pedagogicas"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Observações pedagógicas</FormLabel>
              <FormControl>
                <Textarea 
                  {...field}
                  placeholder="Informações adicionais relevantes sobre o estudante..."
                  rows={5}
                />
              </FormControl>
            </FormItem>
          )}
        />

        <div className="grid grid-cols-2 gap-4 bg-muted/50 p-4 rounded-lg">
          <FormField
            control={form.control}
            name="data_preenchimento"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Data de preenchimento</FormLabel>
                <FormControl>
                  <Input {...field} type="date" disabled className="bg-background" />
                </FormControl>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="responsavel_preenchimento"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Responsável pelo preenchimento</FormLabel>
                <FormControl>
                  <Input {...field} disabled className="bg-background" />
                </FormControl>
              </FormItem>
            )}
          />
        </div>

        <div className="pt-4 border-t">
          <Alert>
            <InfoIcon className="h-4 w-4" />
            <AlertDescription>
              Os dados são salvos automaticamente a cada alteração.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </Form>
  );
};
