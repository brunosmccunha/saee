import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Form, FormControl, FormField, FormItem, FormLabel } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { DateInputBR } from '@/components/ui/date-input-br';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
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

const formasComunicacao = [
  'Oralidade',
  'LIBRAS',
  'Gestos',
  'Comunicação Alternativa',
  'Não comunicava',
  'Outros'
];

export const Module6Form: React.FC<Module6FormProps> = ({ data, onSave }) => {
  const [currentUser, setCurrentUser] = React.useState<string>('');

  const form = useForm({
    defaultValues: data || {
      historico_escolar: '',
      disciplinas_dificuldade: '',
      disciplinas_desempenho: '',
      recursos_acessibilidade: [],
      recurso_outro: '',
      tecnologia_assistiva_especificar: '',
      observacoes_pedagogicas: '',
      data_preenchimento: new Date().toISOString().split('T')[0],
      responsavel_preenchimento: '',
      
      // Novos campos - Desenvolvimento e Avanços
      registrou_desenvolvimento: '',
      dificuldades_facilidades_professores: '',
      
      // Tecnologia Assistiva
      escola_dispunha_ta: '',
      teve_apoio_ta: '',
      recurso_nao_adaptado: '',
      recurso_nao_adaptado_qual: '',
      ta_relevantes: '',
      
      // Atividades em Sala
      mesmas_atividades: '',
      motivo_diferente: '',
      onde_realizava: '',
      atividades_adaptadas: '',
      
      // Comportamento
      demonstrava_interesse: '',
      bom_relacionamento: '',
      participava_eventos: '',
      compartilhava_espacos: '',
      interesses_comportamento: '',
      
      // Comunicação
      forma_comunicacao: [],
      linguagem_receptiva: '',
      linguagem_expressiva: '',
      
      // Avaliações
      precisava_prova_adaptada: '',
      adaptacoes_feitas: '',
      adaptacoes_feitas_quais: '',
      
      // Relatórios e Família
      ha_relatorios_anteriores: '',
      envolvimento_familia: '',
      informacao_relevante: '',
      informacao_relevante_qual: ''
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
          
          // Se data_preenchimento estiver vazia, preencher com data atual
          if (!data.data_preenchimento) {
            form.setValue('data_preenchimento', new Date().toISOString().split('T')[0]);
          }
        }
      }
    };

    fetchCurrentUser();
  }, []);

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

  const recursosNecessarios = form.watch('recursos_acessibilidade') || [];
  const mesmasAtividades = form.watch('mesmas_atividades');
  const recursoNaoAdaptado = form.watch('recurso_nao_adaptado');
  const adaptacoesFeitas = form.watch('adaptacoes_feitas');
  const informacaoRelevante = form.watch('informacao_relevante');

  return (
    <Form {...form}>
      <div className="space-y-6">
        <Alert>
          <InfoIcon className="h-4 w-4" />
          <AlertDescription>
            Informações sobre o histórico escolar e desenvolvimento do estudante na última instituição.
          </AlertDescription>
        </Alert>

        {/* Histórico Escolar */}
        <div className="space-y-4 border-b pb-6">
          <h3 className="text-lg font-semibold">Histórico Escolar</h3>
          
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
                <FormLabel>Disciplinas com dificuldade acadêmica</FormLabel>
                <FormControl>
                  <Textarea 
                    {...field}
                    placeholder="Liste as disciplinas em que o estudante apresentou dificuldades..."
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
                <FormLabel>Disciplinas com melhor desempenho acadêmico</FormLabel>
                <FormControl>
                  <Textarea 
                    {...field}
                    placeholder="Liste as disciplinas em que o estudante teve melhor desempenho..."
                    rows={3}
                  />
                </FormControl>
              </FormItem>
            )}
          />
        </div>

        {/* Desenvolvimento e Avanços */}
        <div className="space-y-4 border-b pb-6">
          <h3 className="text-lg font-semibold">Desenvolvimento e Avanços</h3>
          
          <FormField
            control={form.control}
            name="registrou_desenvolvimento"
            render={({ field }) => (
              <FormItem>
                <FormLabel>A escola anterior registrou desenvolvimento do estudante?</FormLabel>
                <FormControl>
                  <RadioGroup value={field.value} onValueChange={field.onChange}>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="sim" id="registrou-sim" />
                      <Label htmlFor="registrou-sim" className="font-normal cursor-pointer">Sim</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="nao" id="registrou-nao" />
                      <Label htmlFor="registrou-nao" className="font-normal cursor-pointer">Não</Label>
                    </div>
                  </RadioGroup>
                </FormControl>
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="dificuldades_facilidades_professores"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Quais as dificuldades e facilidades que os professores relataram?</FormLabel>
                <FormControl>
                  <Textarea {...field} rows={4} />
                </FormControl>
              </FormItem>
            )}
          />
        </div>

        {/* Tecnologia Assistiva */}
        <div className="space-y-4 border-b pb-6">
          <h3 className="text-lg font-semibold">Tecnologia Assistiva</h3>
          
          <FormField
            control={form.control}
            name="escola_dispunha_ta"
            render={({ field }) => (
              <FormItem>
                <FormLabel>A escola dispunha de tecnologia assistiva?</FormLabel>
                <FormControl>
                  <RadioGroup value={field.value} onValueChange={field.onChange}>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="sim" id="dispunha-sim" />
                      <Label htmlFor="dispunha-sim" className="font-normal cursor-pointer">Sim</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="nao" id="dispunha-nao" />
                      <Label htmlFor="dispunha-nao" className="font-normal cursor-pointer">Não</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="as_vezes" id="dispunha-as-vezes" />
                      <Label htmlFor="dispunha-as-vezes" className="font-normal cursor-pointer">Às vezes</Label>
                    </div>
                  </RadioGroup>
                </FormControl>
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="teve_apoio_ta"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Teve apoio de tecnologia assistiva?</FormLabel>
                <FormControl>
                  <RadioGroup value={field.value} onValueChange={field.onChange}>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="sim" id="apoio-sim" />
                      <Label htmlFor="apoio-sim" className="font-normal cursor-pointer">Sim</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="nao" id="apoio-nao" />
                      <Label htmlFor="apoio-nao" className="font-normal cursor-pointer">Não</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="as_vezes" id="apoio-as-vezes" />
                      <Label htmlFor="apoio-as-vezes" className="font-normal cursor-pointer">Às vezes</Label>
                    </div>
                  </RadioGroup>
                </FormControl>
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="recurso_nao_adaptado"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Algum recurso não foi adaptado?</FormLabel>
                <FormControl>
                  <RadioGroup value={field.value} onValueChange={field.onChange}>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="sim" id="nao-adapt-sim" />
                      <Label htmlFor="nao-adapt-sim" className="font-normal cursor-pointer">Sim</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="nao" id="nao-adapt-nao" />
                      <Label htmlFor="nao-adapt-nao" className="font-normal cursor-pointer">Não</Label>
                    </div>
                  </RadioGroup>
                </FormControl>
              </FormItem>
            )}
          />

          {recursoNaoAdaptado === 'sim' && (
            <FormField
              control={form.control}
              name="recurso_nao_adaptado_qual"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Qual recurso não foi adaptado?</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
          )}
          
          <FormField
            control={form.control}
            name="recursos_acessibilidade"
            render={() => (
              <FormItem>
                <FormLabel>Recursos de acessibilidade utilizados</FormLabel>
                <div className="grid grid-cols-2 gap-3 mt-2">
                  {recursosAcessibilidade.map((recurso) => (
                    <FormField
                      key={recurso}
                      control={form.control}
                      name="recursos_acessibilidade"
                      render={({ field }) => (
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            checked={field.value?.includes(recurso)}
                            onCheckedChange={(checked) => {
                              const updatedValue = checked
                                ? [...(field.value || []), recurso]
                                : (field.value || []).filter((value: string) => value !== recurso);
                              field.onChange(updatedValue);
                            }}
                          />
                          <Label className="font-normal cursor-pointer">{recurso}</Label>
                        </div>
                      )}
                    />
                  ))}
                </div>
              </FormItem>
            )}
          />

          {recursosNecessarios.includes('Outro') && (
            <FormField
              control={form.control}
              name="recurso_outro"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Especifique o outro recurso</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
          )}

          {recursosNecessarios.includes('Tecnologia assistiva') && (
            <FormField
              control={form.control}
              name="tecnologia_assistiva_especificar"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Especifique a tecnologia assistiva</FormLabel>
                  <FormControl>
                    <Textarea {...field} rows={3} />
                  </FormControl>
                </FormItem>
              )}
            />
          )}
          
          <FormField
            control={form.control}
            name="ta_relevantes"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Informações relevantes sobre tecnologia assistiva</FormLabel>
                <FormControl>
                  <Textarea {...field} rows={3} />
                </FormControl>
              </FormItem>
            )}
          />
        </div>

        {/* Atividades em Sala */}
        <div className="space-y-4 border-b pb-6">
          <h3 className="text-lg font-semibold">Atividades em Sala</h3>
          
          <FormField
            control={form.control}
            name="mesmas_atividades"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Realizava as mesmas atividades que os colegas?</FormLabel>
                <FormControl>
                  <RadioGroup value={field.value} onValueChange={field.onChange}>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="sim" id="mesmas-sim" />
                      <Label htmlFor="mesmas-sim" className="font-normal cursor-pointer">Sim</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="nao" id="mesmas-nao" />
                      <Label htmlFor="mesmas-nao" className="font-normal cursor-pointer">Não</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="as_vezes" id="mesmas-as-vezes" />
                      <Label htmlFor="mesmas-as-vezes" className="font-normal cursor-pointer">Às vezes</Label>
                    </div>
                  </RadioGroup>
                </FormControl>
              </FormItem>
            )}
          />

          {(mesmasAtividades === 'nao' || mesmasAtividades === 'as_vezes') && (
            <>
              <FormField
                control={form.control}
                name="motivo_diferente"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Por que eram diferentes?</FormLabel>
                    <FormControl>
                      <Textarea {...field} rows={3} />
                    </FormControl>
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="onde_realizava"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Onde realizava as atividades?</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                  </FormItem>
                )}
              />
            </>
          )}
          
          <FormField
            control={form.control}
            name="atividades_adaptadas"
            render={({ field }) => (
              <FormItem>
                <FormLabel>As atividades eram adaptadas?</FormLabel>
                <FormControl>
                  <RadioGroup value={field.value} onValueChange={field.onChange}>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="sim" id="adapt-sim" />
                      <Label htmlFor="adapt-sim" className="font-normal cursor-pointer">Sim</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="nao" id="adapt-nao" />
                      <Label htmlFor="adapt-nao" className="font-normal cursor-pointer">Não</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="as_vezes" id="adapt-as-vezes" />
                      <Label htmlFor="adapt-as-vezes" className="font-normal cursor-pointer">Às vezes</Label>
                    </div>
                  </RadioGroup>
                </FormControl>
              </FormItem>
            )}
          />
        </div>

        {/* Comportamento */}
        <div className="space-y-4 border-b pb-6">
          <h3 className="text-lg font-semibold">Comportamento</h3>
          
          <FormField
            control={form.control}
            name="demonstrava_interesse"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Demonstrava interesse pelas atividades escolares?</FormLabel>
                <FormControl>
                  <RadioGroup value={field.value} onValueChange={field.onChange}>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="sim" id="interesse-sim" />
                      <Label htmlFor="interesse-sim" className="font-normal cursor-pointer">Sim</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="nao" id="interesse-nao" />
                      <Label htmlFor="interesse-nao" className="font-normal cursor-pointer">Não</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="as_vezes" id="interesse-as-vezes" />
                      <Label htmlFor="interesse-as-vezes" className="font-normal cursor-pointer">Às vezes</Label>
                    </div>
                  </RadioGroup>
                </FormControl>
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="bom_relacionamento"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tinha bom relacionamento com os colegas e professores?</FormLabel>
                <FormControl>
                  <RadioGroup value={field.value} onValueChange={field.onChange}>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="sim" id="relac-sim" />
                      <Label htmlFor="relac-sim" className="font-normal cursor-pointer">Sim</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="nao" id="relac-nao" />
                      <Label htmlFor="relac-nao" className="font-normal cursor-pointer">Não</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="as_vezes" id="relac-as-vezes" />
                      <Label htmlFor="relac-as-vezes" className="font-normal cursor-pointer">Às vezes</Label>
                    </div>
                  </RadioGroup>
                </FormControl>
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="participava_eventos"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Participava dos eventos da escola?</FormLabel>
                <FormControl>
                  <RadioGroup value={field.value} onValueChange={field.onChange}>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="sim" id="eventos-sim" />
                      <Label htmlFor="eventos-sim" className="font-normal cursor-pointer">Sim</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="nao" id="eventos-nao" />
                      <Label htmlFor="eventos-nao" className="font-normal cursor-pointer">Não</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="as_vezes" id="eventos-as-vezes" />
                      <Label htmlFor="eventos-as-vezes" className="font-normal cursor-pointer">Às vezes</Label>
                    </div>
                  </RadioGroup>
                </FormControl>
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="compartilhava_espacos"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Compartilhava espaços comuns (refeitório, biblioteca, etc.)?</FormLabel>
                <FormControl>
                  <RadioGroup value={field.value} onValueChange={field.onChange}>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="sim" id="espacos-sim" />
                      <Label htmlFor="espacos-sim" className="font-normal cursor-pointer">Sim</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="nao" id="espacos-nao" />
                      <Label htmlFor="espacos-nao" className="font-normal cursor-pointer">Não</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="as_vezes" id="espacos-as-vezes" />
                      <Label htmlFor="espacos-as-vezes" className="font-normal cursor-pointer">Às vezes</Label>
                    </div>
                  </RadioGroup>
                </FormControl>
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="interesses_comportamento"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Observações sobre interesses e comportamento</FormLabel>
                <FormControl>
                  <Textarea {...field} rows={4} />
                </FormControl>
              </FormItem>
            )}
          />
        </div>

        {/* Comunicação */}
        <div className="space-y-4 border-b pb-6">
          <h3 className="text-lg font-semibold">Comunicação</h3>
          
          <FormField
            control={form.control}
            name="forma_comunicacao"
            render={() => (
              <FormItem>
                <FormLabel>Forma de comunicação</FormLabel>
                <div className="grid grid-cols-2 gap-3 mt-2">
                  {formasComunicacao.map((forma) => (
                    <FormField
                      key={forma}
                      control={form.control}
                      name="forma_comunicacao"
                      render={({ field }) => (
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            checked={field.value?.includes(forma)}
                            onCheckedChange={(checked) => {
                              const updatedValue = checked
                                ? [...(field.value || []), forma]
                                : (field.value || []).filter((value: string) => value !== forma);
                              field.onChange(updatedValue);
                            }}
                          />
                          <Label className="font-normal cursor-pointer">{forma}</Label>
                        </div>
                      )}
                    />
                  ))}
                </div>
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="linguagem_receptiva"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Linguagem receptiva (capacidade de compreender)</FormLabel>
                <FormControl>
                  <RadioGroup value={field.value} onValueChange={field.onChange}>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="boa" id="recept-boa" />
                      <Label htmlFor="recept-boa" className="font-normal cursor-pointer">Boa</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="razoavel" id="recept-razoavel" />
                      <Label htmlFor="recept-razoavel" className="font-normal cursor-pointer">Razoável</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="ruim" id="recept-ruim" />
                      <Label htmlFor="recept-ruim" className="font-normal cursor-pointer">Ruim</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="inexistente" id="recept-inexistente" />
                      <Label htmlFor="recept-inexistente" className="font-normal cursor-pointer">Inexistente</Label>
                    </div>
                  </RadioGroup>
                </FormControl>
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="linguagem_expressiva"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Linguagem expressiva (capacidade de se expressar)</FormLabel>
                <FormControl>
                  <RadioGroup value={field.value} onValueChange={field.onChange}>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="boa" id="expr-boa" />
                      <Label htmlFor="expr-boa" className="font-normal cursor-pointer">Boa</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="razoavel" id="expr-razoavel" />
                      <Label htmlFor="expr-razoavel" className="font-normal cursor-pointer">Razoável</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="ruim" id="expr-ruim" />
                      <Label htmlFor="expr-ruim" className="font-normal cursor-pointer">Ruim</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="inexistente" id="expr-inexistente" />
                      <Label htmlFor="expr-inexistente" className="font-normal cursor-pointer">Inexistente</Label>
                    </div>
                  </RadioGroup>
                </FormControl>
              </FormItem>
            )}
          />
        </div>

        {/* Avaliações */}
        <div className="space-y-4 border-b pb-6">
          <h3 className="text-lg font-semibold">Avaliações</h3>
          
          <FormField
            control={form.control}
            name="precisava_prova_adaptada"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Precisava de prova adaptada?</FormLabel>
                <FormControl>
                  <RadioGroup value={field.value} onValueChange={field.onChange}>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="sim" id="prova-sim" />
                      <Label htmlFor="prova-sim" className="font-normal cursor-pointer">Sim</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="nao" id="prova-nao" />
                      <Label htmlFor="prova-nao" className="font-normal cursor-pointer">Não</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="as_vezes" id="prova-as-vezes" />
                      <Label htmlFor="prova-as-vezes" className="font-normal cursor-pointer">Às vezes</Label>
                    </div>
                  </RadioGroup>
                </FormControl>
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="adaptacoes_feitas"
            render={({ field }) => (
              <FormItem>
                <FormLabel>As adaptações foram feitas?</FormLabel>
                <FormControl>
                  <RadioGroup value={field.value} onValueChange={field.onChange}>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="sim" id="adapt-feitas-sim" />
                      <Label htmlFor="adapt-feitas-sim" className="font-normal cursor-pointer">Sim</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="nao" id="adapt-feitas-nao" />
                      <Label htmlFor="adapt-feitas-nao" className="font-normal cursor-pointer">Não</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="as_vezes" id="adapt-feitas-as-vezes" />
                      <Label htmlFor="adapt-feitas-as-vezes" className="font-normal cursor-pointer">Às vezes</Label>
                    </div>
                  </RadioGroup>
                </FormControl>
              </FormItem>
            )}
          />

          {(adaptacoesFeitas === 'sim' || adaptacoesFeitas === 'as_vezes') && (
            <FormField
              control={form.control}
              name="adaptacoes_feitas_quais"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Quais adaptações foram feitas?</FormLabel>
                  <FormControl>
                    <Textarea {...field} rows={3} />
                  </FormControl>
                </FormItem>
              )}
            />
          )}
        </div>

        {/* Relatórios e Família */}
        <div className="space-y-4 border-b pb-6">
          <h3 className="text-lg font-semibold">Relatórios e Família</h3>
          
          <FormField
            control={form.control}
            name="ha_relatorios_anteriores"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Há relatórios anteriores da escola?</FormLabel>
                <FormControl>
                  <RadioGroup value={field.value} onValueChange={field.onChange}>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="sim" id="relat-sim" />
                      <Label htmlFor="relat-sim" className="font-normal cursor-pointer">Sim</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="nao" id="relat-nao" />
                      <Label htmlFor="relat-nao" className="font-normal cursor-pointer">Não</Label>
                    </div>
                  </RadioGroup>
                </FormControl>
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="envolvimento_familia"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Havia envolvimento da família com a escola?</FormLabel>
                <FormControl>
                  <RadioGroup value={field.value} onValueChange={field.onChange}>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="sim" id="fam-sim" />
                      <Label htmlFor="fam-sim" className="font-normal cursor-pointer">Sim</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="nao" id="fam-nao" />
                      <Label htmlFor="fam-nao" className="font-normal cursor-pointer">Não</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="as_vezes" id="fam-as-vezes" />
                      <Label htmlFor="fam-as-vezes" className="font-normal cursor-pointer">Às vezes</Label>
                    </div>
                  </RadioGroup>
                </FormControl>
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="informacao_relevante"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Há alguma informação relevante adicional?</FormLabel>
                <FormControl>
                  <RadioGroup value={field.value} onValueChange={field.onChange}>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="sim" id="info-sim" />
                      <Label htmlFor="info-sim" className="font-normal cursor-pointer">Sim</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="nao" id="info-nao" />
                      <Label htmlFor="info-nao" className="font-normal cursor-pointer">Não</Label>
                    </div>
                  </RadioGroup>
                </FormControl>
              </FormItem>
            )}
          />

          {informacaoRelevante === 'sim' && (
            <FormField
              control={form.control}
              name="informacao_relevante_qual"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Qual informação?</FormLabel>
                  <FormControl>
                    <Textarea {...field} rows={4} />
                  </FormControl>
                </FormItem>
              )}
            />
          )}
        </div>

        {/* Observações Pedagógicas */}
        <div className="space-y-4 border-b pb-6">
          <h3 className="text-lg font-semibold">Observações Pedagógicas</h3>
          
          <FormField
            control={form.control}
            name="observacoes_pedagogicas"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Observações pedagógicas adicionais</FormLabel>
                <FormControl>
                  <Textarea 
                    {...field}
                    placeholder="Digite observações pedagógicas relevantes..."
                    rows={5}
                  />
                </FormControl>
              </FormItem>
            )}
          />
        </div>

        {/* Data e Responsável */}
        <div className="grid grid-cols-2 gap-4 bg-muted p-4 rounded-lg">
          <FormField
            control={form.control}
            name="data_preenchimento"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Data de preenchimento</FormLabel>
                <FormControl>
                  <DateInputBR {...field} disabled className="bg-background" />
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