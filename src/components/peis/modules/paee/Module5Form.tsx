import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Form, FormControl, FormField, FormItem, FormLabel } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { InfoIcon } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface Module5FormProps {
  data: any;
  onSave: (data: any) => void;
}

export const Module5Form: React.FC<Module5FormProps> = ({ data, onSave }) => {
  const form = useForm({
    defaultValues: data || {
      // Creche e Pré-escola
      frequentou_creche: '',
      creche_instituicao: '',
      creche_periodo_inicio: '',
      creche_periodo_fim: '',
      frequentou_preescola: '',
      preescola_instituicao: '',
      preescola_periodo_inicio: '',
      preescola_periodo_fim: '',
      
      // Alfabetização
      alfabetizado_onde: '',
      
      // Trajetória Escolar
      quantas_escolas: '',
      ultima_escola_nome: '',
      ultima_escola_endereco: '',
      ultima_escola_ano_ingresso: '',
      ultima_escola_idade_entrada: '',
      ultima_escola_periodo_permanencia: '',
      ultima_escola_ano_saida: '',
      
      // Reprovação
      ja_reprovou: '',
      reprovou_quantas_vezes: '',
      reprovou_serie_ano: '',
      retencao: '',
      retencao_quantas: '',
      retencao_anos: '',
      
      // AEE
      recebeu_aee: '',
      aee_onde: '',
      aee_periodo: '',
      
      // Sala de Recursos Multifuncionais
      usava_srm: '',
      srm_frequencia: '',
      srm_motivo_aee: '',
      srm_mudancas: '',
      
      // Acompanhamento em casa
      acompanhamento_escolar: '',
      professor_em_sala: '',
      estudava_sozinho: '',
      especialidade_acompanhamento: '',
      
      // Observações
      observacoes_familia: ''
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

  const frequentouCreche = form.watch('frequentou_creche');
  const frequentouPreescola = form.watch('frequentou_preescola');
  const jaReprovou = form.watch('ja_reprovou');
  const recebeuAee = form.watch('recebeu_aee');
  const retencao = form.watch('retencao');
  const usavaSrm = form.watch('usava_srm');
  const estudavaSozinho = form.watch('estudava_sozinho');

  return (
    <Form {...form}>
      <div className="space-y-6">
        <Alert>
          <InfoIcon className="h-4 w-4" />
          <AlertDescription>
            Informações sobre a trajetória escolar anterior do estudante.
          </AlertDescription>
        </Alert>

        <div className="space-y-6 pt-2">
          {/* Creche */}
          <div className="pb-4 border-b">
            <h3 className="font-semibold text-lg mb-4">Creche</h3>
            <FormField
              control={form.control}
              name="frequentou_creche"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Frequentou creche? *</FormLabel>
                  <FormControl>
                    <RadioGroup value={field.value} onValueChange={field.onChange}>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="sim" id="creche-sim" />
                        <Label htmlFor="creche-sim" className="font-normal cursor-pointer">Sim</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="nao" id="creche-nao" />
                        <Label htmlFor="creche-nao" className="font-normal cursor-pointer">Não</Label>
                      </div>
                    </RadioGroup>
                  </FormControl>
                </FormItem>
              )}
            />

            {frequentouCreche === 'sim' && (
              <div className="space-y-4 mt-4">
                <FormField
                  control={form.control}
                  name="creche_instituicao"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nome da instituição</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                    </FormItem>
                  )}
                />
                
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="creche_periodo_inicio"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Período início</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="Ex: 2018" />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="creche_periodo_fim"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Período fim</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="Ex: 2020" />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Pré-escola */}
          <div className="pb-4 border-b">
            <h3 className="font-semibold text-lg mb-4">Pré-escola</h3>
            <FormField
              control={form.control}
              name="frequentou_preescola"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Frequentou pré-escola? *</FormLabel>
                  <FormControl>
                    <RadioGroup value={field.value} onValueChange={field.onChange}>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="sim" id="preescola-sim" />
                        <Label htmlFor="preescola-sim" className="font-normal cursor-pointer">Sim</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="nao" id="preescola-nao" />
                        <Label htmlFor="preescola-nao" className="font-normal cursor-pointer">Não</Label>
                      </div>
                    </RadioGroup>
                  </FormControl>
                </FormItem>
              )}
            />

            {frequentouPreescola === 'sim' && (
              <div className="space-y-4 mt-4">
                <FormField
                  control={form.control}
                  name="preescola_instituicao"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nome da instituição</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                    </FormItem>
                  )}
                />
                
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="preescola_periodo_inicio"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Período início</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="Ex: 2020" />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="preescola_periodo_fim"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Período fim</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="Ex: 2022" />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Alfabetização */}
          <div className="pb-4 border-b">
            <h3 className="font-semibold text-lg mb-4">Alfabetização</h3>
            <FormField
              control={form.control}
              name="alfabetizado_onde"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Onde foi alfabetizado(a)?</FormLabel>
                  <FormControl>
                    <Textarea {...field} placeholder="Descreva onde e como ocorreu a alfabetização..." rows={3} />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>

          {/* Trajetória Escolar */}
          <div className="pb-4 border-b">
            <h3 className="font-semibold text-lg mb-4">Trajetória Escolar</h3>
            
            <FormField
              control={form.control}
              name="quantas_escolas"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Por quantas escolas passou?</FormLabel>
                  <FormControl>
                    <Input {...field} type="number" />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>

          {/* Última Escola */}
          <div className="pb-4 border-b">
            <h3 className="font-semibold text-lg mb-4">Última Escola</h3>
            
            <FormField
              control={form.control}
              name="ultima_escola_nome"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome da última escola</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="ultima_escola_endereco"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Endereço</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
            
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="ultima_escola_ano_ingresso"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ano de ingresso</FormLabel>
                    <FormControl>
                      <Input {...field} type="number" placeholder="Ex: 2020" />
                    </FormControl>
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="ultima_escola_idade_entrada"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Idade de entrada</FormLabel>
                    <FormControl>
                      <Input {...field} type="number" />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="ultima_escola_periodo_permanencia"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Período de permanência (anos)</FormLabel>
                    <FormControl>
                      <Input {...field} type="number" />
                    </FormControl>
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="ultima_escola_ano_saida"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ano de saída</FormLabel>
                    <FormControl>
                      <Input {...field} type="number" placeholder="Ex: 2023" />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>
          </div>

          {/* Sala de Recursos Multifuncionais (SRM) */}
          <div className="pb-4 border-b">
            <h3 className="font-semibold text-lg mb-4">Sala de Recursos Multifuncionais (SRM)</h3>
            
            <FormField
              control={form.control}
              name="usava_srm"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Usava Sala de Recursos Multifuncionais?</FormLabel>
                  <FormControl>
                    <RadioGroup value={field.value} onValueChange={field.onChange}>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="sim" id="srm-sim" />
                        <Label htmlFor="srm-sim" className="font-normal cursor-pointer">Sim</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="nao" id="srm-nao" />
                        <Label htmlFor="srm-nao" className="font-normal cursor-pointer">Não</Label>
                      </div>
                    </RadioGroup>
                  </FormControl>
                </FormItem>
              )}
            />

            {usavaSrm === 'sim' && (
              <div className="space-y-4 mt-4">
                <FormField
                  control={form.control}
                  name="srm_frequencia"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Frequência</FormLabel>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="diaria">Diária</SelectItem>
                          <SelectItem value="semanal">Semanal</SelectItem>
                          <SelectItem value="quinzenal">Quinzenal</SelectItem>
                          <SelectItem value="mensal">Mensal</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="srm_motivo_aee"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Qual o motivo do encaminhamento para o AEE?</FormLabel>
                      <FormControl>
                        <Textarea {...field} rows={3} />
                      </FormControl>
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="srm_mudancas"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Quais as mudanças percebidas após o AEE?</FormLabel>
                      <FormControl>
                        <Textarea {...field} rows={3} />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
            )}
          </div>

          {/* Acompanhamento em Casa */}
          <div className="pb-4 border-b">
            <h3 className="font-semibold text-lg mb-4">Acompanhamento em Casa</h3>
            
            <FormField
              control={form.control}
              name="acompanhamento_escolar"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tinha acompanhamento escolar em casa?</FormLabel>
                  <FormControl>
                    <RadioGroup value={field.value} onValueChange={field.onChange}>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="sim" id="acomp-sim" />
                        <Label htmlFor="acomp-sim" className="font-normal cursor-pointer">Sim</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="nao" id="acomp-nao" />
                        <Label htmlFor="acomp-nao" className="font-normal cursor-pointer">Não</Label>
                      </div>
                    </RadioGroup>
                  </FormControl>
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="professor_em_sala"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tinha professor de apoio em sala de aula?</FormLabel>
                  <FormControl>
                    <RadioGroup value={field.value} onValueChange={field.onChange}>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="sim" id="prof-sim" />
                        <Label htmlFor="prof-sim" className="font-normal cursor-pointer">Sim</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="nao" id="prof-nao" />
                        <Label htmlFor="prof-nao" className="font-normal cursor-pointer">Não</Label>
                      </div>
                    </RadioGroup>
                  </FormControl>
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="estudava_sozinho"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Estudava sozinho(a)?</FormLabel>
                  <FormControl>
                    <RadioGroup value={field.value} onValueChange={field.onChange}>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="sim" id="sozinho-sim" />
                        <Label htmlFor="sozinho-sim" className="font-normal cursor-pointer">Sim</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="nao" id="sozinho-nao" />
                        <Label htmlFor="sozinho-nao" className="font-normal cursor-pointer">Não</Label>
                      </div>
                    </RadioGroup>
                  </FormControl>
                </FormItem>
              )}
            />

            {estudavaSozinho === 'nao' && (
              <FormField
                control={form.control}
                name="especialidade_acompanhamento"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Qual a especialidade de quem fazia o acompanhamento?</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                  </FormItem>
                )}
              />
            )}
          </div>

          {/* Reprovação */}
          <div className="pb-4 border-b">
            <h3 className="font-semibold text-lg mb-4">Reprovação</h3>
            
            <FormField
              control={form.control}
              name="ja_reprovou"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Já reprovou alguma vez? *</FormLabel>
                  <FormControl>
                    <RadioGroup value={field.value} onValueChange={field.onChange}>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="sim" id="reprovou-sim" />
                        <Label htmlFor="reprovou-sim" className="font-normal cursor-pointer">Sim</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="nao" id="reprovou-nao" />
                        <Label htmlFor="reprovou-nao" className="font-normal cursor-pointer">Não</Label>
                      </div>
                    </RadioGroup>
                  </FormControl>
                </FormItem>
              )}
            />

            {jaReprovou === 'sim' && (
              <div className="space-y-4 mt-4">
                <FormField
                  control={form.control}
                  name="reprovou_quantas_vezes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Quantas vezes?</FormLabel>
                      <FormControl>
                        <Input {...field} type="number" />
                      </FormControl>
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="reprovou_serie_ano"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Em qual(is) série(s)/ano(s)?</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Ex: 5º ano, 8º ano" />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
            )}
            
            <FormField
              control={form.control}
              name="retencao"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Teve retenção?</FormLabel>
                  <FormControl>
                    <RadioGroup value={field.value} onValueChange={field.onChange}>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="sim" id="retencao-sim" />
                        <Label htmlFor="retencao-sim" className="font-normal cursor-pointer">Sim</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="nao" id="retencao-nao" />
                        <Label htmlFor="retencao-nao" className="font-normal cursor-pointer">Não</Label>
                      </div>
                    </RadioGroup>
                  </FormControl>
                </FormItem>
              )}
            />

            {retencao === 'sim' && (
              <div className="space-y-4 mt-4">
                <FormField
                  control={form.control}
                  name="retencao_quantas"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Quantas vezes?</FormLabel>
                      <FormControl>
                        <Input {...field} type="number" />
                      </FormControl>
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="retencao_anos"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Em quais anos?</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Ex: 2019, 2021" />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
            )}
          </div>

          {/* Atendimento Educacional Especializado (AEE) */}
          <div className="pb-4 border-b">
            <h3 className="font-semibold text-lg mb-4">Atendimento Educacional Especializado (AEE)</h3>
            
            <FormField
              control={form.control}
              name="recebeu_aee"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Recebeu Atendimento Educacional Especializado anteriormente? *</FormLabel>
                  <FormControl>
                    <RadioGroup value={field.value} onValueChange={field.onChange}>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="sim" id="aee-sim" />
                        <Label htmlFor="aee-sim" className="font-normal cursor-pointer">Sim</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="nao" id="aee-nao" />
                        <Label htmlFor="aee-nao" className="font-normal cursor-pointer">Não</Label>
                      </div>
                    </RadioGroup>
                  </FormControl>
                </FormItem>
              )}
            />

            {recebeuAee === 'sim' && (
              <div className="space-y-4 mt-4">
                <FormField
                  control={form.control}
                  name="aee_onde"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Onde?</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="aee_periodo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Por quanto tempo?</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Ex: 2 anos" />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
            )}
          </div>

          {/* Observações da Família */}
          <div className="pb-4">
            <h3 className="font-semibold text-lg mb-4">Observações da Família</h3>
            
            <FormField
              control={form.control}
              name="observacoes_familia"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Observações adicionais da família sobre o processo educacional</FormLabel>
                  <FormControl>
                    <Textarea 
                      {...field}
                      placeholder="Digite observações relevantes da família..."
                      rows={4}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>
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