import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Form, FormControl, FormField, FormItem, FormLabel, FormDescription } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { InfoIcon } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Input } from '@/components/ui/input';

interface Module1FormProps {
  data: any;
  onSave: (data: any) => void;
}

export const Module1Form: React.FC<Module1FormProps> = ({ data, onSave }) => {
  const form = useForm({
    defaultValues: data || {
      objetivo_geral: '',
      objetivos_especificos: '',
      conteudos_programaticos: '',
      metodologia: '',
      avaliacao: '',
      bibliografia_basica: '',
      bibliografia_complementar: '',
      periodicidade_avaliacao: '',
      dias_aviso_antecipado: 7
    }
  });

  // Watch para detectar mudanças nos campos
  const formValues = form.watch();

  // Sincronizar dados externos com o formulário
  useEffect(() => {
    if (data) {
      Object.keys(data).forEach((key) => {
        form.setValue(key as any, data[key]);
      });
    }
  }, [data, form]);

  // Propagar mudanças para o componente pai com debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      // Preservar campos de conclusão se existirem
      const dataToSave = {
        ...formValues,
        // Manter assinaturas e data de conclusão se já existirem
        ...(data?.assinaturas && { assinaturas: data.assinaturas }),
        ...(data?.data_conclusao && { data_conclusao: data.data_conclusao }),
        ...(data?.concluido_por && { concluido_por: data.concluido_por })
      };
      onSave(dataToSave);
    }, 300); // Debounce de 300ms

    return () => clearTimeout(timer);
  }, [formValues, onSave, data?.assinaturas, data?.data_conclusao, data?.concluido_por]);

  return (
    <Form {...form}>
      <div className="space-y-6">
        <Alert>
          <InfoIcon className="h-4 w-4" />
          <AlertDescription>
            Preencha o plano de ensino adaptado da disciplina considerando as necessidades específicas do estudante.
          </AlertDescription>
        </Alert>

        <FormField
          control={form.control}
          name="objetivo_geral"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Objetivo Geral</FormLabel>
              <FormControl>
                <Textarea 
                  {...field} 
                  placeholder="Descreva o objetivo geral da disciplina..."
                  rows={3}
                />
              </FormControl>
              <FormDescription>
                Objetivo amplo que se pretende alcançar com a disciplina
              </FormDescription>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="objetivos_especificos"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Objetivos Específicos</FormLabel>
              <FormControl>
                <Textarea 
                  {...field} 
                  placeholder="Liste os objetivos específicos..."
                  rows={4}
                />
              </FormControl>
              <FormDescription>
                Objetivos detalhados e mensuráveis
              </FormDescription>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="conteudos_programaticos"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Conteúdos Programáticos</FormLabel>
              <FormControl>
                <Textarea 
                  {...field} 
                  placeholder="Liste os conteúdos que serão abordados..."
                  rows={5}
                />
              </FormControl>
              <FormDescription>
                Conteúdos adaptados às necessidades do estudante
              </FormDescription>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="metodologia"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Metodologia</FormLabel>
              <FormControl>
                <Textarea 
                  {...field} 
                  placeholder="Descreva as metodologias e estratégias de ensino..."
                  rows={4}
                />
              </FormControl>
              <FormDescription>
                Métodos e recursos que serão utilizados
              </FormDescription>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="avaliacao"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Avaliação</FormLabel>
              <FormControl>
                <Textarea 
                  {...field} 
                  placeholder="Descreva os critérios e instrumentos de avaliação..."
                  rows={4}
                />
              </FormControl>
              <FormDescription>
                Como o aprendizado será avaliado
              </FormDescription>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="bibliografia_basica"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Bibliografia Básica</FormLabel>
              <FormControl>
                <Textarea 
                  {...field} 
                  placeholder="Liste as referências bibliográficas básicas..."
                  rows={3}
                />
              </FormControl>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="bibliografia_complementar"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Bibliografia Complementar</FormLabel>
              <FormControl>
                <Textarea 
                  {...field} 
                  placeholder="Liste as referências bibliográficas complementares..."
                  rows={3}
                />
              </FormControl>
            </FormItem>
          )}
        />

        <Card>
          <CardHeader>
            <CardTitle>Prazo para Conclusão do PEA</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="periodicidade_avaliacao"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Periodicidade de Avaliação</FormLabel>
                  <FormControl>
                    <RadioGroup onValueChange={field.onChange} value={field.value}>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="mensal" id="pea_mensal" />
                        <label htmlFor="pea_mensal">Mensal</label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="bimestral" id="pea_bimestral" />
                        <label htmlFor="pea_bimestral">Bimestral</label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="trimestral" id="pea_trimestral" />
                        <label htmlFor="pea_trimestral">Trimestral</label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="semestral" id="pea_semestral" />
                        <label htmlFor="pea_semestral">Semestral</label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="anual" id="pea_anual" />
                        <label htmlFor="pea_anual">Anual</label>
                      </div>
                    </RadioGroup>
                  </FormControl>
                  <FormDescription>
                    A periodicidade não pode ser maior que a definida no PEI
                  </FormDescription>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="dias_aviso_antecipado"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Avisar com quantos dias de antecedência?</FormLabel>
                  <FormControl>
                    <Input 
                      type="number" 
                      min="1" 
                      max="30" 
                      {...field}
                      onChange={(e) => field.onChange(parseInt(e.target.value))}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </CardContent>
        </Card>
      </div>
    </Form>
  );
};
