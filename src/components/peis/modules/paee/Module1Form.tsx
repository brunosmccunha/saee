import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Form, FormControl, FormField, FormItem, FormLabel } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { InfoIcon } from 'lucide-react';
import { usePAEEData } from '@/hooks/usePAEEData';

interface Module1FormProps {
  data: any;
  onSave: (data: any) => void;
  paeeId: string;
}

const motivoOptions = [
  'Deficiência Física',
  'Deficiência Intelectual',
  'Baixa Visão',
  'Cegueira',
  'Visão Monocular',
  'Deficiência Auditiva',
  'Surdez',
  'Surdocegueira',
  'Transtorno do Espectro Autista — TEA',
  'Outra situação que ocasione defasagem na aprendizagem'
];

export const Module1Form: React.FC<Module1FormProps> = ({ data, onSave, paeeId }) => {
  const { paeeData, loading: loadingPAEE } = usePAEEData(paeeId);
  const form = useForm({
    defaultValues: data || {
      ano_ingresso: '',
      escolaridade_atual: '',
      situacao_academica: '',
      motivo_encaminhamento: [],
      motivo_outro: ''
    }
  });

  useEffect(() => {
    let timeoutId: NodeJS.Timeout;
    
    const subscription = form.watch((value) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        onSave(value);
      }, 1000);
    });
    
    return () => {
      clearTimeout(timeoutId);
      subscription.unsubscribe();
    };
  }, [form.watch, onSave]);

  if (loadingPAEE) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-muted-foreground">Carregando dados do estudante...</div>
      </div>
    );
  }

  return (
    <Form {...form}>
      <div className="space-y-6">
        <Alert>
          <InfoIcon className="h-4 w-4" />
          <AlertDescription>
            Os dados abaixo foram obtidos automaticamente do cadastro do estudante e não podem ser editados.
          </AlertDescription>
        </Alert>

        <div className="bg-muted/50 p-4 rounded-lg space-y-4">
          <div>
            <Label className="text-muted-foreground">Instituição de Ensino</Label>
            <Input 
              value="Instituto Federal da Paraíba - IFPB" 
              disabled 
              className="bg-background mt-2"
            />
          </div>

          <div>
            <Label className="text-muted-foreground">Nome Completo do Estudante</Label>
            <Input 
              value={paeeData?.student_name || ''} 
              disabled 
              className="bg-background mt-2"
            />
          </div>

        </div>

        <div className="space-y-4 pt-4 border-t">
          <h3 className="font-semibold">Informações a preencher</h3>

          <FormField
            control={form.control}
            name="ano_ingresso"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Ano de ingresso na Instituição *</FormLabel>
                <FormControl>
                  <Input {...field} type="number" placeholder="Ex: 2023" />
                </FormControl>
              </FormItem>
          )}
          />

          <FormField
            control={form.control}
            name="escolaridade_atual"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Escolaridade Atual *</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="Fundamental - Incompleto">Fundamental - Incompleto</SelectItem>
                    <SelectItem value="Fundamental - Completo">Fundamental - Completo</SelectItem>
                    <SelectItem value="Médio - Incompleto">Médio - Incompleto</SelectItem>
                    <SelectItem value="Médio - Completo">Médio - Completo</SelectItem>
                    <SelectItem value="Superior - Incompleto">Superior - Incompleto</SelectItem>
                    <SelectItem value="Superior - Completo">Superior - Completo</SelectItem>
                    <SelectItem value="Pós-graduação (Lato senso) - Incompleto">Pós-graduação (Lato senso) - Incompleto</SelectItem>
                    <SelectItem value="Pós-graduação (Lato senso) - Completo">Pós-graduação (Lato senso) - Completo</SelectItem>
                    <SelectItem value="Pós-graduação (Stricto sensu, nível mestrado) - Incompleto">Pós-graduação (Stricto sensu, nível mestrado) - Incompleto</SelectItem>
                    <SelectItem value="Pós-graduação (Stricto sensu, nível mestrado) - Completo">Pós-graduação (Stricto sensu, nível mestrado) - Completo</SelectItem>
                    <SelectItem value="Pós-graduação (Stricto sensu, nível doutor) - Incompleto">Pós-graduação (Stricto sensu, nível doutor) - Incompleto</SelectItem>
                    <SelectItem value="Pós-graduação (Stricto sensu, nível doutor) - Completo">Pós-graduação (Stricto sensu, nível doutor) - Completo</SelectItem>
                  </SelectContent>
                </Select>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="situacao_academica"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Situação Acadêmica *</FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                </FormControl>
            <SelectContent>
              <SelectItem value="Ativo">Ativo</SelectItem>
              <SelectItem value="Trancado">Trancado</SelectItem>
              <SelectItem value="Evadido">Evadido</SelectItem>
              <SelectItem value="Desligado">Desligado</SelectItem>
              <SelectItem value="Concluído">Concluído</SelectItem>
            </SelectContent>
              </Select>
            </FormItem>
          )}
          />

          <FormField
            control={form.control}
            name="motivo_encaminhamento"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Motivo do encaminhamento para o serviço da educação especial *</FormLabel>
              <div className="space-y-2 mt-2">
                {motivoOptions.map(option => (
                  <div key={option} className="flex items-center space-x-2">
                    <Checkbox
                      checked={field.value?.includes(option)}
                      onCheckedChange={(checked) => {
                        const newValue = checked
                          ? [...(field.value || []), option]
                          : field.value?.filter((v: string) => v !== option);
                        field.onChange(newValue);
                      }}
                    />
                    <Label className="font-normal cursor-pointer">{option}</Label>
                  </div>
                ))}
              </div>
            </FormItem>
          )}
          />

          {form.watch('motivo_encaminhamento')?.includes('Outra situação que ocasione defasagem na aprendizagem') && (
          <FormField
            control={form.control}
            name="motivo_outro"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Especifique a outra situação *</FormLabel>
                <FormControl>
                  <Textarea 
                    {...field}
                    placeholder="Descreva a situação..."
                    rows={3}
                  />
                </FormControl>
              </FormItem>
            )}
              />
            )}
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
