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
      // Campos existentes
      frequentou_creche: '',
      creche_instituicao: '',
      creche_periodo_inicio: '',
      creche_periodo_fim: '',
      frequentou_preescola: '',
      preescola_instituicao: '',
      preescola_periodo_inicio: '',
      preescola_periodo_fim: '',
      ja_reprovou: '',
      reprovou_quantas_vezes: '',
      reprovou_serie_ano: '',
      recebeu_aee: '',
      aee_onde: '',
      aee_periodo: '',
      possui_diagnostico: '',
      diagnostico_descricao: '',
      observacoes_familia: '',
      // Novos campos
      alfabetizado_onde: '',
      quantas_escolas: '',
      ultima_escola_nome: '',
      ultima_escola_endereco: '',
      ultima_escola_ano_ingresso: '',
      ultima_escola_idade_entrada: '',
      ultima_escola_periodo_permanencia: '',
      ultima_escola_ano_saida: '',
      retencao: '',
      retencao_quantas: '',
      retencao_anos: '',
      acompanhamento_escolar: '',
      usava_srm: '',
      srm_frequencia: '',
      srm_motivo_aee: '',
      srm_mudancas: '',
      professor_em_sala: '',
      estudava_sozinho: '',
      especialidade_acompanhamento: ''
    }
  });

  useEffect(() => {
    const subscription = form.watch((value) => {
      onSave(value);
    });
    return () => subscription.unsubscribe();
  }, [form.watch, onSave]);

  const frequentouCreche = form.watch('frequentou_creche');
  const frequentouPreescola = form.watch('frequentou_preescola');
  const jaReprovou = form.watch('ja_reprovou');
  const recebeuAee = form.watch('recebeu_aee');
  const possuiDiagnostico = form.watch('possui_diagnostico');
  const retencao = form.watch('retencao');
  const usavaSrm = form.watch('usava_srm');
  const estudavaSozinho = form.watch('estudava_sozinho');

  return (
    <Form {...form}>
      <div className="space-y-6">
        <Alert>
          <InfoIcon className="h-4 w-4" />
          <AlertDescription>
            Informações sobre a escolarização prévia do estudante.
          </AlertDescription>
        </Alert>

        <div className="space-y-6 pt-2">
          {/* Seção: Creche (existente) */}
          <div className="pb-4 border-b">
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
              <div className="mt-4 space-y-4 pl-6 border-l-2">
                <FormField
                  control={form.control}
                  name="creche_instituicao"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nome da instituição</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Digite o nome da creche" />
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
                        <FormLabel>Período (de)</FormLabel>
                        <FormControl>
                          <Input {...field} type="number" placeholder="Ex: 2015" />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="creche_periodo_fim"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Período (até)</FormLabel>
                        <FormControl>
                          <Input {...field} type="number" placeholder="Ex: 2018" />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Seção: Pré-escola (existente) */}
          <div className="pb-4 border-b">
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
              <div className="mt-4 space-y-4 pl-6 border-l-2">
                <FormField
                  control={form.control}
                  name="preescola_instituicao"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nome da instituição</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Digite o nome da pré-escola" />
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
                        <FormLabel>Período (de)</FormLabel>
                        <FormControl>
                          <Input {...field} type="number" placeholder="Ex: 2018" />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="preescola_periodo_fim"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Período (até)</FormLabel>
                        <FormControl>
                          <Input {...field} type="number" placeholder="Ex: 2020" />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            )}
          </div>

          {/* NOVA SEÇÃO: Alfabetização */}
          <div className="pb-4 border-b">
            <h3 className="text-lg font-semibold mb-4">Alfabetização</h3>
            
            <FormField
              control={form.control}
              name="alfabetizado_onde"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Onde o estudante foi alfabetizado?</FormLabel>
                  <FormControl>
                    <RadioGroup value={field.value} onValueChange={field.onChange}>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="nao_alfabetizado" id="alfa-nao" />
                        <Label htmlFor="alfa-nao" className="font-normal cursor-pointer">Não é alfabetizado</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="escola_regular" id="alfa-regular" />
                        <Label htmlFor="alfa-regular" className="font-normal cursor-pointer">Escola regular</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="escola_especial" id="alfa-especial" />
                        <Label htmlFor="alfa-especial" className="font-normal cursor-pointer">Escola especial</Label>
                      </div>
                    </RadioGroup>
                  </FormControl>
                </FormItem>
              )}
            />
          </div>

          {/* NOVA SEÇÃO: Quantidade de Escolas */}
          <div className="pb-4 border-b">
            <h3 className="text-lg font-semibold mb-4">Trajetória Escolar</h3>
            
            <FormField
              control={form.control}
              name="quantas_escolas"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Em quantas escolas o estudante já estudou?</FormLabel>
                  <FormControl>
                    <RadioGroup value={field.value} onValueChange={field.onChange}>
                      <div className="flex flex-wrap gap-4">
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="1" id="escolas-1" />
                          <Label htmlFor="escolas-1" className="font-normal cursor-pointer">1</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="2" id="escolas-2" />
                          <Label htmlFor="escolas-2" className="font-normal cursor-pointer">2</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="3" id="escolas-3" />
                          <Label htmlFor="escolas-3" className="font-normal cursor-pointer">3</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="4" id="escolas-4" />
                          <Label htmlFor="escolas-4" className="font-normal cursor-pointer">4</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="5+" id="escolas-5" />
                          <Label htmlFor="escolas-5" className="font-normal cursor-pointer">5 ou mais</Label>
                        </div>
                      </div>
                    </RadioGroup>
                  </FormControl>
                </FormItem>
              )}
            />
          </div>

          {/* NOVA SEÇÃO: Última Escola */}
          <div className="pb-4 border-b">
            <h3 className="text-lg font-semibold mb-4">Última Escola (antes da atual)</h3>
            
            <FormField
              control={form.control}
              name="ultima_escola_nome"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome da instituição</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Digite o nome da escola" />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="ultima_escola_endereco"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Endereço/Contato</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Endereço ou telefone de contato" />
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
                      <Input {...field} type="number" placeholder="Ex: 2018" />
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
                      <Input {...field} type="number" placeholder="Ex: 6" />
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
                    <FormLabel>Período de permanência</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Ex: 3 anos" />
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
                      <Input {...field} type="number" placeholder="Ex: 2021" />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="retencao"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Houve retenção (repetência)?</FormLabel>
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
              <div className="mt-4 space-y-4 pl-6 border-l-2">
                <FormField
                  control={form.control}
                  name="retencao_quantas"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Quantas vezes? *</FormLabel>
                      <FormControl>
                        <Input {...field} type="number" placeholder="Ex: 2" />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="retencao_anos"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Em quais anos/séries? *</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Ex: 3º ano, 5º ano" />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
            )}

            <FormField
              control={form.control}
              name="acompanhamento_escolar"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Acompanhamento escolar</FormLabel>
                  <FormControl>
                    <Textarea 
                      {...field}
                      placeholder="Descreva como era o acompanhamento na escola anterior..."
                      rows={3}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>

          {/* NOVA SEÇÃO: Sala de Recursos Multifuncionais (SRM) */}
          <div className="pb-4 border-b">
            <h3 className="text-lg font-semibold mb-4">Sala de Recursos Multifuncionais (SRM)</h3>
            
            <FormField
              control={form.control}
              name="usava_srm"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>O estudante frequentava Sala de Recursos Multifuncionais?</FormLabel>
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
              <div className="mt-4 space-y-4 pl-6 border-l-2">
                <FormField
                  control={form.control}
                  name="srm_frequencia"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Frequência semanal</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="cinco">5 vezes por semana</SelectItem>
                          <SelectItem value="quatro">4 vezes por semana</SelectItem>
                          <SelectItem value="tres">3 vezes por semana</SelectItem>
                          <SelectItem value="duas">2 vezes por semana</SelectItem>
                          <SelectItem value="uma">1 vez por semana</SelectItem>
                          <SelectItem value="quinzenal">Quinzenal</SelectItem>
                          <SelectItem value="nenhuma">Nenhuma</SelectItem>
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
                      <FormLabel>Motivo do atendimento no AEE</FormLabel>
                      <FormControl>
                        <Textarea 
                          {...field}
                          placeholder="Descreva o motivo do atendimento..."
                          rows={3}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="srm_mudancas"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Houve mudanças significativas após o AEE?</FormLabel>
                      <FormControl>
                        <RadioGroup value={field.value} onValueChange={field.onChange}>
                          <div className="flex flex-wrap gap-4">
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="sim" id="mudanca-sim" />
                              <Label htmlFor="mudanca-sim" className="font-normal cursor-pointer">Sim</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="nao" id="mudanca-nao" />
                              <Label htmlFor="mudanca-nao" className="font-normal cursor-pointer">Não</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="pouca" id="mudanca-pouca" />
                              <Label htmlFor="mudanca-pouca" className="font-normal cursor-pointer">Pouca</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="muita" id="mudanca-muita" />
                              <Label htmlFor="mudanca-muita" className="font-normal cursor-pointer">Muita</Label>
                            </div>
                          </div>
                        </RadioGroup>
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
            )}
          </div>

          {/* NOVA SEÇÃO: Acompanhamento em Casa */}
          <div className="pb-4 border-b">
            <h3 className="text-lg font-semibold mb-4">Acompanhamento em Casa</h3>
            
            <FormField
              control={form.control}
              name="professor_em_sala"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Havia professor de apoio em sala?</FormLabel>
                  <FormControl>
                    <RadioGroup value={field.value} onValueChange={field.onChange}>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="sim" id="prof-sala-sim" />
                        <Label htmlFor="prof-sala-sim" className="font-normal cursor-pointer">Sim</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="nao" id="prof-sala-nao" />
                        <Label htmlFor="prof-sala-nao" className="font-normal cursor-pointer">Não</Label>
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
                  <FormLabel>O estudante estudava em casa:</FormLabel>
                  <FormControl>
                    <RadioGroup value={field.value} onValueChange={field.onChange}>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="sozinho" id="estudo-sozinho" />
                        <Label htmlFor="estudo-sozinho" className="font-normal cursor-pointer">Sozinho</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="acompanhado" id="estudo-acomp" />
                        <Label htmlFor="estudo-acomp" className="font-normal cursor-pointer">Acompanhado</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="nao_estuda" id="estudo-nao" />
                        <Label htmlFor="estudo-nao" className="font-normal cursor-pointer">Não estudava em casa</Label>
                      </div>
                    </RadioGroup>
                  </FormControl>
                </FormItem>
              )}
            />

            {estudavaSozinho === 'acompanhado' && (
              <FormField
                control={form.control}
                name="especialidade_acompanhamento"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Especialidade de quem acompanhava</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Ex: Psicopedagogo, Professor particular, Familiar" />
                    </FormControl>
                  </FormItem>
                )}
              />
            )}
          </div>

          {/* Seções existentes: Reprovação, AEE, Diagnóstico */}
          <div className="pb-4 border-b">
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
              <div className="mt-4 space-y-4 pl-6 border-l-2">
                <FormField
                  control={form.control}
                  name="reprovou_quantas_vezes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Quantas vezes?</FormLabel>
                      <FormControl>
                        <Input {...field} type="number" placeholder="Ex: 2" />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="reprovou_serie_ano"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Em que série/ano?</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Ex: 5º ano, 1º ano do Ensino Médio" />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
            )}
          </div>

          <div className="pb-4 border-b">
            <FormField
              control={form.control}
              name="recebeu_aee"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Recebeu atendimento educacional especializado antes? *</FormLabel>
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
              <div className="mt-4 space-y-4 pl-6 border-l-2">
                <FormField
                  control={form.control}
                  name="aee_onde"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Onde?</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Nome da instituição ou local" />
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
                        <Input {...field} placeholder="Ex: 2 anos, 6 meses" />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
            )}
          </div>

          <div className="pb-4 border-b">
            <FormField
              control={form.control}
              name="possui_diagnostico"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Possui diagnóstico médico? *</FormLabel>
                  <FormControl>
                    <RadioGroup value={field.value} onValueChange={field.onChange}>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="sim" id="diagnostico-sim" />
                        <Label htmlFor="diagnostico-sim" className="font-normal cursor-pointer">Sim</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="nao" id="diagnostico-nao" />
                        <Label htmlFor="diagnostico-nao" className="font-normal cursor-pointer">Não</Label>
                      </div>
                    </RadioGroup>
                  </FormControl>
                </FormItem>
              )}
            />

            {possuiDiagnostico === 'sim' && (
              <div className="mt-4 space-y-4 pl-6 border-l-2">
                <FormField
                  control={form.control}
                  name="diagnostico_descricao"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Descrição do diagnóstico</FormLabel>
                      <FormControl>
                        <Textarea 
                          {...field}
                          placeholder="Descreva o diagnóstico médico e anexe laudos quando possível..."
                          rows={4}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
            )}
          </div>

          <FormField
            control={form.control}
            name="observacoes_familia"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Observações da família</FormLabel>
                <FormControl>
                  <Textarea 
                    {...field}
                    placeholder="Informações adicionais que a família gostaria de compartilhar..."
                    rows={5}
                  />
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