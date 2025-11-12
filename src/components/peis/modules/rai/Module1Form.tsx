import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Info, Plus } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { CheckboxGroupWithOther } from './CheckboxGroupWithOther';
import { HabilidadeDesenvolvida } from './HabilidadeDesenvolvida';
import { ConfirmDeleteDialog } from '@/components/ui/confirm-delete-dialog';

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

const relacionamentoOptions = [
  { value: 'afetivo', label: 'Afetivo' },
  { value: 'agressivo', label: 'Agressivo' },
  { value: 'socializado', label: 'Socializado' },
  { value: 'antissocial', label: 'Antissocial' },
  { value: 'outros', label: 'Outros' }
];

const habilidadesCognitivasOptions = [
  { value: 'foco', label: 'Foco' },
  { value: 'memoria', label: 'Memória' },
  { value: 'atencao', label: 'Atenção' },
  { value: 'compreensao_geral', label: 'Compreensão geral' },
  { value: 'criatividade', label: 'Criatividade' },
  { value: 'responsabilidades_sociais', label: 'Responsabilidades sociais' },
  { value: 'outros', label: 'Outros' }
];

const habilidadesSocioemocionaisOptions = [
  { value: 'empatia', label: 'Empatia' },
  { value: 'autoestima', label: 'Autoestima' },
  { value: 'etica', label: 'Ética' },
  { value: 'autoconhecimento', label: 'Autoconhecimento' },
  { value: 'confianca', label: 'Confiança' },
  { value: 'compromisso', label: 'Compromisso' },
  { value: 'autonomia', label: 'Autonomia' },
  { value: 'criatividade', label: 'Criatividade' },
  { value: 'paciencia', label: 'Paciência' },
  { value: 'outros', label: 'Outros' }
];

export function Module1Form({ data, onSave }: Module1FormProps) {
  const [habilidades, setHabilidades] = useState<Array<{
    descricao: string;
    nivel: 'satisfatorio' | 'bom' | 'otimo' | '';
    observacoes: string;
  }>>(data?.habilidades_desenvolvidas || []);
  const [habilidadeToDelete, setHabilidadeToDelete] = useState<number | null>(null);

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
    if (data?.habilidades_desenvolvidas) {
      setHabilidades(data.habilidades_desenvolvidas);
    }
  }, [data?.habilidades_desenvolvidas]);

  useEffect(() => {
    const subscription = form.watch((value) => {
      onSave({ ...value, habilidades_desenvolvidas: habilidades });
    });
    return () => subscription.unsubscribe();
  }, [form, onSave, habilidades]);

  const addHabilidade = () => {
    if (habilidades.length < 10) {
      setHabilidades([...habilidades, { descricao: '', nivel: '', observacoes: '' }]);
    }
  };

  const confirmRemoveHabilidade = () => {
    if (habilidadeToDelete !== null) {
      const newHabilidades = habilidades.filter((_, i) => i !== habilidadeToDelete);
      setHabilidades(newHabilidades);
      setHabilidadeToDelete(null);
    }
  };

  const updateHabilidade = (index: number, field: string, value: string) => {
    const newHabilidades = [...habilidades];
    newHabilidades[index] = { ...newHabilidades[index], [field]: value };
    setHabilidades(newHabilidades);
  };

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

        {/* SEÇÃO 4: ASPECTOS OBSERVADOS - Relacionamento */}
        <Card>
          <CardHeader>
            <CardTitle>ASPECTOS OBSERVADOS - Relacionamento</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="aspectos_relacionamento"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Relacionamento:</FormLabel>
                  <FormControl>
                    <CheckboxGroupWithOther
                      options={relacionamentoOptions}
                      value={field.value || {}}
                      outrosTexto={form.watch('aspectos_relacionamento_outros_texto') || ''}
                      onChange={(checkboxValue, outrosTexto) => {
                        field.onChange(checkboxValue);
                        form.setValue('aspectos_relacionamento_outros_texto', outrosTexto || '');
                      }}
                      groupName="relacionamento"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="aspectos_relacionamento_comentario"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Comentário (se necessário):</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Adicione comentários adicionais sobre o relacionamento..."
                      rows={3}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        {/* SEÇÃO 5: ASPECTOS OBSERVADOS - Principais Habilidades Cognitivas */}
        <Card>
          <CardHeader>
            <CardTitle>ASPECTOS OBSERVADOS - Principais Habilidades Cognitivas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="aspectos_cognitivas"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Principais habilidades cognitivas:</FormLabel>
                  <FormControl>
                    <CheckboxGroupWithOther
                      options={habilidadesCognitivasOptions}
                      value={field.value || {}}
                      outrosTexto={form.watch('aspectos_cognitivas_outros_texto') || ''}
                      onChange={(checkboxValue, outrosTexto) => {
                        field.onChange(checkboxValue);
                        form.setValue('aspectos_cognitivas_outros_texto', outrosTexto || '');
                      }}
                      groupName="cognitivas"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="aspectos_cognitivas_comentario"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Comentário (se necessário):</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Adicione comentários adicionais sobre as habilidades cognitivas..."
                      rows={3}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        {/* SEÇÃO 6: ASPECTOS OBSERVADOS - Principais Habilidades Socioemocionais */}
        <Card>
          <CardHeader>
            <CardTitle>ASPECTOS OBSERVADOS - Principais Habilidades Socioemocionais</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="aspectos_socioemocionais"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Principais habilidades socioemocionais:</FormLabel>
                  <FormControl>
                    <CheckboxGroupWithOther
                      options={habilidadesSocioemocionaisOptions}
                      value={field.value || {}}
                      outrosTexto={form.watch('aspectos_socioemocionais_outros_texto') || ''}
                      onChange={(checkboxValue, outrosTexto) => {
                        field.onChange(checkboxValue);
                        form.setValue('aspectos_socioemocionais_outros_texto', outrosTexto || '');
                      }}
                      groupName="socioemocionais"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="aspectos_socioemocionais_comentario"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Comentário (se necessário):</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Adicione comentários adicionais sobre as habilidades socioemocionais..."
                      rows={3}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        {/* SEÇÃO 7: Contexto e Desenvolvimento do Estudante */}
        <Card>
          <CardHeader>
            <CardTitle>Contexto e Desenvolvimento do Estudante</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="avancos_gerais"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Avanços gerais do(a) estudante no período *
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Esta informação deve contemplar sua formação integral e outros aspectos para além da aprendizagem de maneira geral, como de sociabilidade, amadurecimento intelectual, social e outros..."
                      rows={5}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="dificuldades_aprendizagem_observadas"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Relato das dificuldades de aprendizagem observadas *
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Descrever as dificuldades de aprendizagem observadas durante o período..."
                      rows={5}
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
                  <FormLabel>
                    Fatores externos que estejam influenciando no processo escolar
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Descrever fatores externos que possam estar influenciando o processo escolar (se houver)..."
                      rows={4}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        {/* SEÇÃO 8: Habilidades e Competências Desenvolvidas */}
        <Card>
          <CardHeader>
            <CardTitle>Habilidades e Competências Desenvolvidas no Componente Curricular</CardTitle>
            <CardDescription>
              Quais as habilidades desenvolvidas após as adaptações realizadas. Liste as habilidades por tópicos.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {habilidades.length === 0 && (
              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  Nenhuma habilidade adicionada ainda. Clique em "Adicionar Habilidade" para começar.
                </AlertDescription>
              </Alert>
            )}

            {habilidades.map((habilidade, index) => (
              <HabilidadeDesenvolvida
                key={index}
                index={index}
                value={habilidade}
                onChange={updateHabilidade}
                onRemove={setHabilidadeToDelete}
                canRemove={habilidades.length > 0}
              />
            ))}

            {habilidades.length < 10 && (
              <Button
                type="button"
                variant="outline"
                onClick={addHabilidade}
                className="w-full"
              >
                <Plus className="h-4 w-4 mr-2" />
                Adicionar Habilidade
              </Button>
            )}

            {habilidades.length >= 10 && (
              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  Limite máximo de 10 habilidades atingido.
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>

        {/* SEÇÃO 9: Considerações Finais */}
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

        {/* SEÇÃO 10: PARECER */}
        <Card>
          <CardHeader>
            <CardTitle>PARECER</CardTitle>
            <CardDescription>
              Descrever avanços do estudante, considerando os objetivos previstos para ele no Plano de Ensino Adaptado
              e principais dificuldades. Procurar mencionar as propostas que tiveram êxito e aquelas que não tiveram,
              o que se observou em ambos os casos. Pontuar o que pretende para a próxima etapa, em termos de objetivos
              específicos de atuação junto ao estudante. Também destacar aspectos do seu desenvolvimento social.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FormField
              control={form.control}
              name="parecer"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Parecer final *</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Descrever avanços, objetivos, propostas exitosas e não exitosas, dificuldades, próxima etapa, desenvolvimento social..."
                      rows={10}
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

        <ConfirmDeleteDialog
          open={habilidadeToDelete !== null}
          onOpenChange={(open) => !open && setHabilidadeToDelete(null)}
          onConfirm={confirmRemoveHabilidade}
          title="Excluir habilidade desenvolvida?"
          description="Esta ação removerá permanentemente esta habilidade e suas observações. Esta ação não pode ser desfeita."
        />
      </form>
    </Form>
  );
}
