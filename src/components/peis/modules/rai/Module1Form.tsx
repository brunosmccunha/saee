import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Info } from 'lucide-react';
import { Label } from '@/components/ui/label';

interface Module1FormProps {
  data: any;
  onSave: (data: any) => void;
}

const satisfactionOptions = [
  { value: 'muito_satisfeito', label: 'Muito satisfeito' },
  { value: 'satisfeito', label: 'Satisfeito' },
  { value: 'insatisfeito', label: 'Insatisfeito' },
  { value: 'muito_insatisfeito', label: 'Muito insatisfeito' }
];

export function Module1Form({ data, onSave }: Module1FormProps) {
  const form = useForm({
    defaultValues: data || {},
    values: data // FORÇAR re-render quando data mudar
  });

  useEffect(() => {
    if (data && Object.keys(data).length > 0) {
      console.log('[Module1Form] Populando form com:', data);
      
      // FORÇAR setValue em cada campo para garantir que os RadioGroups sejam atualizados
      Object.keys(data).forEach((key) => {
        if (data[key] !== undefined && data[key] !== null) {
          form.setValue(key, data[key], { 
            shouldValidate: false,
            shouldDirty: false
          });
        }
      });
    }
  }, [data, form]);

  useEffect(() => {
    const subscription = form.watch((value) => {
      onSave(value);
    });
    return () => subscription.unsubscribe();
  }, [form, onSave]);

  return (
    <Form {...form} key={Object.keys(data || {}).length > 0 ? 'populated' : 'empty'}>
      <form className="space-y-6">
        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription>
            Este relatório avalia a implementação do PEI. Preencha todos os campos com atenção.
            A assinatura e data serão registradas automaticamente ao concluir o RAI.
          </AlertDescription>
        </Alert>

        {/* SEÇÃO 1: Níveis de Satisfação */}
        <Card>
          <CardHeader>
            <CardTitle>Níveis de Satisfação da Aplicação do PEI</CardTitle>
            <CardDescription>
              Avalie cada aspecto da aplicação do PEI
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <FormField
              control={form.control}
              name="satisfacao_objetivos"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Alcance do(s) objetivo(s) de aprendizagem para o período letivo</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      value={field.value}
                      className="flex flex-col space-y-2"
                    >
                      {satisfactionOptions.map((option) => (
                        <div key={option.value} className="flex items-center space-x-2">
                          <RadioGroupItem value={option.value} id={`obj-${option.value}`} />
                          <Label htmlFor={`obj-${option.value}`} className="font-normal cursor-pointer">
                            {option.label}
                          </Label>
                        </div>
                      ))}
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="satisfacao_metodologia"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Adequação da metodologia para a necessidade específica do discente</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      value={field.value}
                      className="flex flex-col space-y-2"
                    >
                      {satisfactionOptions.map((option) => (
                        <div key={option.value} className="flex items-center space-x-2">
                          <RadioGroupItem value={option.value} id={`met-${option.value}`} />
                          <Label htmlFor={`met-${option.value}`} className="font-normal cursor-pointer">
                            {option.label}
                          </Label>
                        </div>
                      ))}
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="satisfacao_recursos"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Adequação dos recursos didáticos à necessidade específica do discente</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      value={field.value}
                      className="flex flex-col space-y-2"
                    >
                      {satisfactionOptions.map((option) => (
                        <div key={option.value} className="flex items-center space-x-2">
                          <RadioGroupItem value={option.value} id={`rec-${option.value}`} />
                          <Label htmlFor={`rec-${option.value}`} className="font-normal cursor-pointer">
                            {option.label}
                          </Label>
                        </div>
                      ))}
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        {/* SEÇÃO 2: Relatos */}
        <Card>
          <CardHeader>
            <CardTitle>Relatos de Aprendizagem</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="relato_avancos"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Relato dos avanços na aprendizagem
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Descrever avanços do discente, considerando os objetivos/metodologia/recursos didáticos aplicados no PEI. Mencionar as propostas que tiveram êxito e que poderão ser aplicadas nos próximos planos."
                      rows={5}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="relato_dificuldades"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Relato das dificuldades na aprendizagem
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Descrever dificuldades do discente, considerando os objetivos/metodologia/recursos didáticos aplicados no PEI. Mencionar as propostas que não tiveram êxito e que deverão ser repensadas nos próximos planos."
                      rows={5}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        {/* SEÇÃO 3: Habilidades Cognitivas/Socioemocionais */}
        <Card>
          <CardHeader>
            <CardTitle>Observação das Habilidades Cognitivas/Socioemocionais</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {[
              { name: 'habilidade_atencao', label: 'Atenção/concentração no desenvolvimento das atividades em sala de aula' },
              { name: 'habilidade_criatividade', label: 'Criatividade na solução de problema nas atividades e no processo de aprendizagem' },
              { name: 'habilidade_organizacao', label: 'Organização com materiais, horários e datas' },
              { name: 'habilidade_autonomia', label: 'Autonomia para tomar decisões e agir de forma independente' },
              { name: 'habilidade_proatividade', label: 'Proatividade para buscar soluções e oportunidades' },
              { name: 'habilidade_frustracao', label: 'Frustração frente a rotina de sala de aula, considerando o desempenho acadêmico do discente' },
              { name: 'habilidade_empatia', label: 'Empatia diante das experiências e sentimentos dos colegas' },
              { name: 'habilidade_autoestima', label: 'Autoestima (reconhecimento de qualidades)' },
              { name: 'habilidade_etica', label: 'Ética (reconhecimento de valores/regras/honestidade/respeito)' }
            ].map((item) => (
              <FormField
                key={item.name}
                control={form.control}
                name={item.name}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{item.label}</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        value={field.value}
                        className="flex flex-col space-y-2"
                      >
                        {satisfactionOptions.map((option) => (
                          <div key={option.value} className="flex items-center space-x-2">
                            <RadioGroupItem value={option.value} id={`${item.name}-${option.value}`} />
                            <Label htmlFor={`${item.name}-${option.value}`} className="font-normal cursor-pointer">
                              {option.label}
                            </Label>
                          </div>
                        ))}
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            ))}
          </CardContent>
        </Card>

        {/* SEÇÃO 4: Considerações Finais */}
        <Card>
          <CardHeader>
            <CardTitle>Considerações Finais</CardTitle>
          </CardHeader>
          <CardContent>
            <FormField
              control={form.control}
              name="consideracoes_finais"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Considerações e observações sobre desenvolvimento do PEI e das habilidades cognitivas/socioemocionais
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Descreva suas considerações..."
                      rows={6}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription>
            ℹ️ A assinatura do professor e a data serão registradas automaticamente ao concluir o RAI.
          </AlertDescription>
        </Alert>
      </form>
    </Form>
  );
}
