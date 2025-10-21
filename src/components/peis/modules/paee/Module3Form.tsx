import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Form, FormControl, FormField, FormItem, FormLabel } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { InfoIcon, Plus, X } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';

interface Module3FormProps {
  data: any;
  onSave: (data: any) => void;
  paeeId: string;
}

export const Module3Form: React.FC<Module3FormProps> = ({ data, onSave, paeeId }) => {
  const form = useForm({
    defaultValues: data || {
      // Informações Pessoais Básicas
      nome_completo: '',
      data_nascimento: '',
      genero: '',
      genero_outro: '',
      telefone_contato: '',
      email: '',
      
      // Responsáveis/Familiares
      responsaveis: [],
      
      // Situação Familiar e Social
      possui_filhos: '',
      quantidade_filhos: '',
      beneficiario_programa_social: [],
      beneficiario_outro: '',
      trabalha: '',
      horario_trabalho: '',
      jornada_trabalho: '',
      dias_trabalho: [],
      
      // Mapa de Interesses
      eu_sou: '',
      me_sinto_melhor_quando: '',
      me_preocupa_atualmente: '',
      perco_calma_quando: '',
      fico_feliz_quando: '',
      tenho_medo_de: '',
      sinto_orgulho_quando: '',
      tres_palavras: '',
      gostaria_aprender: '',
      as_vezes_preocupado: '',
      gostaria_de_ser: '',
      fora_escola_gosto: '',
      faco_melhor: '',
      me_divirto_quando: '',
      penso_muito_em: '',
      aprendo_melhor_quando: '',
      nao_gosto_de: '',
      me_sinto_desafiado: '',
      objetivos_escola: '',
      meu_sonho: '',
      objetivo_profissional: '',
      
      // Autonomia - Comportamento
      comportamento_casa: [],
      comportamento_casa_outro: '',
      comportamento_responsaveis: [],
      comportamento_responsaveis_outro: '',
      comportamento_irmaos: [],
      comportamento_irmaos_outro: '',
      comportamento_outras_pessoas: [],
      comportamento_outras_pessoas_outro: '',
      comportamento_escola: [],
      comportamento_escola_outro: '',
      
      // Lazer e Sono
      preferencia_lazer: '',
      qual_lazer: '',
      qualidade_sono: '',
      
      // Independência nas AVDs
      alimentar_se: '',
      dormir: '',
      acordar: '',
      locomover_casa: '',
      utilizar_banheiro: '',
      escovar_dentes: '',
      tomar_banho: '',
      vestir_se: '',
      estudar: '',
      organizar_limpar_lar: '',
      organizar_material_escolar: '',
      sair_casa_sozinho: '',
      ir_casa_parentes: '',
      ir_passeios: '',
      ir_escola: '',
      interagir_pares: '',
      
      necessita_apoio_outra_atividade: '',
      qual_atividade_apoio: ''
    }
  });

  useEffect(() => {
    const fetchStudentData = async () => {
      try {
        const { data: paeeData, error } = await supabase
          .from('paees')
          .select(`
            student:users!paees_student_id_fkey(
              id,
              name,
              birth_date,
              email
            )
          `)
          .eq('id', paeeId)
          .single();

        if (error) throw error;

        const student = paeeData.student as any;
        
        if (student?.name) form.setValue('nome_completo', student.name);
        if (student?.birth_date) form.setValue('data_nascimento', student.birth_date);
        if (student?.email) form.setValue('email', student.email);
      } catch (error) {
        console.error('Erro ao carregar dados do estudante:', error);
      }
    };

    if (paeeId) {
      fetchStudentData();
    }
  }, [paeeId]);

  useEffect(() => {
    const subscription = form.watch((value) => {
      onSave(value);
    });
    return () => subscription.unsubscribe();
  }, [form.watch, onSave]);

  const comportamentoOpcoes = [
    'Tranquilo(a)', 'Agitado(a)', 'Concentrado(a)', 'Impaciente', 
    'Alegre', 'Triste', 'Chateado(a)', 'Com Medo', 'Com Vergonha', 'Outro'
  ];

  return (
    <Form {...form}>
      <div className="space-y-6">
        <Alert>
          <InfoIcon className="h-4 w-4" />
          <AlertDescription>
            Complete as informações do estudante nas abas abaixo. Os dados são salvos automaticamente.
          </AlertDescription>
        </Alert>

        <Tabs defaultValue="informacoes_pessoais" className="w-full">
          <TabsList className="grid w-full grid-cols-2 bg-muted p-1 rounded-lg">
            <TabsTrigger value="informacoes_pessoais">
              Informações Pessoais
            </TabsTrigger>
            <TabsTrigger value="autonomia_avd">
              Autonomia nas AVDs
            </TabsTrigger>
          </TabsList>

          {/* ABA 1: Informações Pessoais */}
          <TabsContent value="informacoes_pessoais" className="space-y-6 mt-4">
            {/* Dados Pessoais Básicos */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg border-b pb-2">
                Dados Pessoais do Estudante
              </h3>
              
              <FormField
                control={form.control}
                name="nome_completo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome completo *</FormLabel>
                    <FormControl>
                      <Input {...field} disabled className="bg-muted" />
                    </FormControl>
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="data_nascimento"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Data de nascimento *</FormLabel>
                      <FormControl>
                        <Input {...field} type="date" disabled className="bg-muted" />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="genero"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Gênero *</FormLabel>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Masculino">Masculino</SelectItem>
                          <SelectItem value="Feminino">Feminino</SelectItem>
                          <SelectItem value="Prefiro não informar">Prefiro não informar</SelectItem>
                          <SelectItem value="Outro">Outro</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />
                
                {form.watch('genero') === 'Outro' && (
                  <FormField
                    control={form.control}
                    name="genero_outro"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Especifique o gênero *</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="Digite o gênero" />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="telefone_contato"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Telefone para contato/Whatsapp *</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="(00) 00000-0000" />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>E-mail *</FormLabel>
                      <FormControl>
                        <Input {...field} type="email" disabled className="bg-muted" />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Responsáveis/Familiares */}
            <div className="space-y-4 pt-4 border-t">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-lg">Responsáveis/Familiares</h3>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const current = form.getValues('responsaveis') || [];
                    form.setValue('responsaveis', [
                      ...current,
                      {
                        grau_parentesco: '',
                        nome: '',
                        cpf: '',
                        telefone: '',
                        email: '',
                        profissao: '',
                        escolaridade: ''
                      }
                    ]);
                  }}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Adicionar Familiar
                </Button>
              </div>

              {(form.watch('responsaveis') || []).map((_, index) => (
                <div key={index} className="p-4 border rounded-lg space-y-4 relative">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute top-2 right-2"
                    onClick={() => {
                      const current = form.getValues('responsaveis') || [];
                      form.setValue('responsaveis', current.filter((_, i) => i !== index));
                    }}
                  >
                    <X className="h-4 w-4" />
                  </Button>

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name={`responsaveis.${index}.grau_parentesco`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Grau de Parentesco *</FormLabel>
                          <Select value={field.value} onValueChange={field.onChange}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Selecione" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="Mãe">Mãe</SelectItem>
                              <SelectItem value="Pai">Pai</SelectItem>
                              <SelectItem value="Avó">Avó</SelectItem>
                              <SelectItem value="Avô">Avô</SelectItem>
                              <SelectItem value="Tia">Tia</SelectItem>
                              <SelectItem value="Tio">Tio</SelectItem>
                              <SelectItem value="Irmã">Irmã</SelectItem>
                              <SelectItem value="Irmão">Irmão</SelectItem>
                              <SelectItem value="Outro">Outro</SelectItem>
                            </SelectContent>
                          </Select>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name={`responsaveis.${index}.nome`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nome Completo *</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name={`responsaveis.${index}.cpf`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>CPF *</FormLabel>
                          <FormControl>
                            <Input {...field} maxLength={14} />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name={`responsaveis.${index}.telefone`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Telefone *</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name={`responsaveis.${index}.email`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>E-mail</FormLabel>
                          <FormControl>
                            <Input {...field} type="email" />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name={`responsaveis.${index}.profissao`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Profissão</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name={`responsaveis.${index}.escolaridade`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Escolaridade</FormLabel>
                          <Select value={field.value} onValueChange={field.onChange}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Selecione" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="Fundamental Incompleto">Fundamental Incompleto</SelectItem>
                              <SelectItem value="Fundamental Completo">Fundamental Completo</SelectItem>
                              <SelectItem value="Médio Incompleto">Médio Incompleto</SelectItem>
                              <SelectItem value="Médio Completo">Médio Completo</SelectItem>
                              <SelectItem value="Superior Incompleto">Superior Incompleto</SelectItem>
                              <SelectItem value="Superior Completo">Superior Completo</SelectItem>
                              <SelectItem value="Pós-graduação">Pós-graduação</SelectItem>
                            </SelectContent>
                          </Select>
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              ))}

              {(!form.watch('responsaveis') || form.watch('responsaveis').length === 0) && (
                <Alert>
                  <InfoIcon className="h-4 w-4" />
                  <AlertDescription>
                    Clique em "Adicionar Familiar" para cadastrar os responsáveis do estudante.
                  </AlertDescription>
                </Alert>
              )}
            </div>

            {/* Situação Familiar e Social */}
            <div className="space-y-4 pt-4 border-t">
              <h3 className="font-semibold text-lg">Situação Familiar e Social</h3>
              
              <FormField
                control={form.control}
                name="possui_filhos"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Possui filhos(as)? *</FormLabel>
                    <RadioGroup value={field.value} onValueChange={field.onChange}>
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="sim" id="filhos-sim" />
                          <Label htmlFor="filhos-sim">Sim</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="nao" id="filhos-nao" />
                          <Label htmlFor="filhos-nao">Não</Label>
                        </div>
                      </div>
                    </RadioGroup>
                  </FormItem>
                )}
              />

              {form.watch('possui_filhos') === 'sim' && (
                <FormField
                  control={form.control}
                  name="quantidade_filhos"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Quantos? *</FormLabel>
                      <FormControl>
                        <Input {...field} type="number" min="1" />
                      </FormControl>
                    </FormItem>
                  )}
                />
              )}

              <FormField
                control={form.control}
                name="beneficiario_programa_social"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Beneficiário(a) de algum programa social?</FormLabel>
                    <div className="space-y-2 mt-2">
                      {['BPC', 'Auxílio Brasil', 'Outro'].map(option => (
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

              {form.watch('beneficiario_programa_social')?.includes('Outro') && (
                <FormField
                  control={form.control}
                  name="beneficiario_outro"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Especifique *</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Digite o nome do programa" />
                      </FormControl>
                    </FormItem>
                  )}
                />
              )}

              <FormField
                control={form.control}
                name="trabalha"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Você trabalha? *</FormLabel>
                    <RadioGroup value={field.value} onValueChange={field.onChange}>
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="sim" id="trabalha-sim" />
                          <Label htmlFor="trabalha-sim">Sim</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="nao" id="trabalha-nao" />
                          <Label htmlFor="trabalha-nao">Não</Label>
                        </div>
                      </div>
                    </RadioGroup>
                  </FormItem>
                )}
              />

              {form.watch('trabalha') === 'sim' && (
                <>
                  <FormField
                    control={form.control}
                    name="horario_trabalho"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Qual horário? *</FormLabel>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Selecione" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="Matutino">Matutino</SelectItem>
                            <SelectItem value="Vespertino">Vespertino</SelectItem>
                            <SelectItem value="Noturno">Noturno</SelectItem>
                          </SelectContent>
                        </Select>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="jornada_trabalho"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Jornada de trabalho *</FormLabel>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Selecione" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="20h/s">20h/s</SelectItem>
                            <SelectItem value="30h/s">30h/s</SelectItem>
                            <SelectItem value="40h/s">40h/s</SelectItem>
                            <SelectItem value="44h/s">44h/s</SelectItem>
                          </SelectContent>
                        </Select>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="dias_trabalho"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Quais dias? *</FormLabel>
                        <div className="grid grid-cols-4 gap-2 mt-2">
                          {['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'].map(dia => (
                            <div key={dia} className="flex items-center space-x-2">
                              <Checkbox
                                checked={field.value?.includes(dia)}
                                onCheckedChange={(checked) => {
                                  const newValue = checked
                                    ? [...(field.value || []), dia]
                                    : field.value?.filter((v: string) => v !== dia);
                                  field.onChange(newValue);
                                }}
                              />
                              <Label className="font-normal cursor-pointer text-sm">{dia}</Label>
                            </div>
                          ))}
                        </div>
                      </FormItem>
                    )}
                  />
                </>
              )}
            </div>

            {/* Mapa de Interesses */}
            <div className="space-y-4 pt-4 border-t">
              <h3 className="font-semibold text-lg">
                Perfil Sociocultural - MAPA DE INTERESSE
              </h3>
              <p className="text-sm text-muted-foreground">
                Complete as frases abaixo para nos ajudar a conhecer melhor você:
              </p>

              {[
                { name: 'eu_sou', label: 'Eu sou:' },
                { name: 'me_sinto_melhor_quando', label: 'Eu me sinto melhor quando as pessoas:' },
                { name: 'me_preocupa_atualmente', label: 'A coisa que mais me preocupa atualmente é:' },
                { name: 'perco_calma_quando', label: 'Eu perco a calma quando:' },
                { name: 'fico_feliz_quando', label: 'Fico feliz quando:' },
                { name: 'tenho_medo_de', label: 'Eu tenho medo de:' },
                { name: 'sinto_orgulho_quando', label: 'Eu sinto orgulho de mim quando:' },
                { name: 'tres_palavras', label: 'Três palavras que parecem comigo são:' },
                { name: 'gostaria_aprender', label: 'Eu gostaria de aprender mais sobre:' },
                { name: 'as_vezes_preocupado', label: 'Às vezes fico preocupado com:' },
                { name: 'gostaria_de_ser', label: 'Eu gostaria de ser:' },
                { name: 'fora_escola_gosto', label: 'Quando não estou na escola eu gosto de:' },
                { name: 'faco_melhor', label: 'O que eu faço melhor é:' },
                { name: 'me_divirto_quando', label: 'Eu me divirto quando:' },
                { name: 'penso_muito_em', label: 'Penso muito em:' },
                { name: 'aprendo_melhor_quando', label: 'Aprendo melhor quando:' },
                { name: 'nao_gosto_de', label: 'Eu não gosto de:' },
                { name: 'me_sinto_desafiado', label: 'Sinto-me desafiado(a) quando:' },
                { name: 'objetivos_escola', label: 'Meus objetivos na escola/curso são:' },
                { name: 'meu_sonho', label: 'Meu sonho é:' },
                { name: 'objetivo_profissional', label: 'Meu objetivo profissional é:' }
              ].map(({ name, label }) => (
                <FormField
                  key={name}
                  control={form.control}
                  name={name as any}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{label}</FormLabel>
                      <FormControl>
                        <Textarea {...field} rows={2} placeholder="Digite sua resposta..." />
                      </FormControl>
                    </FormItem>
                  )}
                />
              ))}
            </div>
          </TabsContent>

          {/* ABA 2: Autonomia nas AVDs */}
          <TabsContent value="autonomia_avd" className="space-y-6 mt-4">
            <Alert>
              <InfoIcon className="h-4 w-4" />
              <AlertDescription>
                Esta seção avalia seu nível de autonomia nas Atividades da Vida Diária (AVD).
              </AlertDescription>
            </Alert>

            {/* Comportamento */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg border-b pb-2">Comportamento</h3>

              {[
                { name: 'comportamento_casa', label: 'Considerando seu comportamento em casa você costuma ser:', outro: 'comportamento_casa_outro' },
                { name: 'comportamento_responsaveis', label: 'Considerando seu comportamento com seus responsáveis você costuma ser:', outro: 'comportamento_responsaveis_outro' },
                { name: 'comportamento_irmaos', label: 'Considerando seu comportamento com seus irmãos você costuma ser:', outro: 'comportamento_irmaos_outro' },
                { name: 'comportamento_outras_pessoas', label: 'Considerando seu comportamento com outras pessoas de sua convivência você costuma ser:', outro: 'comportamento_outras_pessoas_outro' },
                { name: 'comportamento_escola', label: 'Considerando seu comportamento na escola você costuma ser:', outro: 'comportamento_escola_outro' }
              ].map(({ name, label, outro }) => (
                <div key={name} className="space-y-2">
                  <FormField
                    control={form.control}
                    name={name as any}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{label}</FormLabel>
                        <div className="grid grid-cols-3 gap-2 mt-2">
                          {comportamentoOpcoes.map(opcao => (
                            <div key={opcao} className="flex items-center space-x-2">
                              <Checkbox
                                checked={field.value?.includes(opcao)}
                                onCheckedChange={(checked) => {
                                  const newValue = checked
                                    ? [...(field.value || []), opcao]
                                    : field.value?.filter((v: string) => v !== opcao);
                                  field.onChange(newValue);
                                }}
                              />
                              <Label className="font-normal cursor-pointer text-sm">{opcao}</Label>
                            </div>
                          ))}
                        </div>
                      </FormItem>
                    )}
                  />

                  {form.watch(name as any)?.includes('Outro') && (
                    <FormField
                      control={form.control}
                      name={outro as any}
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Input {...field} placeholder="Especifique..." className="ml-6" />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  )}
                </div>
              ))}
            </div>

            {/* Lazer e Sono */}
            <div className="space-y-4 pt-4 border-t">
              <h3 className="font-semibold text-lg">Lazer e Sono</h3>

              <FormField
                control={form.control}
                name="preferencia_lazer"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tem preferência por algum tipo de lazer?</FormLabel>
                    <RadioGroup value={field.value} onValueChange={field.onChange}>
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="sim" id="lazer-sim" />
                          <Label htmlFor="lazer-sim">Sim</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="nao" id="lazer-nao" />
                          <Label htmlFor="lazer-nao">Não</Label>
                        </div>
                      </div>
                    </RadioGroup>
                  </FormItem>
                )}
              />

              {form.watch('preferencia_lazer') === 'sim' && (
                <FormField
                  control={form.control}
                  name="qual_lazer"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Qual?</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Descreva suas preferências de lazer" />
                      </FormControl>
                    </FormItem>
                  )}
                />
              )}

              <FormField
                control={form.control}
                name="qualidade_sono"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Como é o seu sono durante a noite?</FormLabel>
                    <RadioGroup value={field.value} onValueChange={field.onChange}>
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="bom" id="sono-bom" />
                          <Label htmlFor="sono-bom">Bom</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="mais_ou_menos" id="sono-medio" />
                          <Label htmlFor="sono-medio">Mais ou menos</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="ruim" id="sono-ruim" />
                          <Label htmlFor="sono-ruim">Ruim</Label>
                        </div>
                      </div>
                    </RadioGroup>
                  </FormItem>
                )}
              />
            </div>

            {/* Independência nas AVDs */}
            <div className="space-y-4 pt-4 border-t">
              <h3 className="font-semibold text-lg">
                Independência nas Atividades da Vida Diária
              </h3>
              <p className="text-sm text-muted-foreground">
                Você tem independência (realiza sozinho(a)) em seus hábitos diários como:
              </p>

              <div className="space-y-3">
                {[
                  { name: 'alimentar_se', label: 'Alimentar-se' },
                  { name: 'dormir', label: 'Dormir' },
                  { name: 'acordar', label: 'Acordar' },
                  { name: 'locomover_casa', label: 'Locomover-se dentro de casa' },
                  { name: 'utilizar_banheiro', label: 'Utilizar o banheiro' },
                  { name: 'escovar_dentes', label: 'Escovar os dentes' },
                  { name: 'tomar_banho', label: 'Tomar banho' },
                  { name: 'vestir_se', label: 'Vestir-se' },
                  { name: 'estudar', label: 'Estudar' },
                  { name: 'organizar_limpar_lar', label: 'Organizar e limpar o seu lar' },
                  { name: 'organizar_material_escolar', label: 'Organizar seu material escolar' },
                  { name: 'sair_casa_sozinho', label: 'Sair de casa sozinho' },
                  { name: 'ir_casa_parentes', label: 'Ir à casa de parentes' },
                  { name: 'ir_passeios', label: 'Ir à passeios' },
                  { name: 'ir_escola', label: 'Ir à escola' },
                  { name: 'interagir_pares', label: 'Interagir com seus pares' }
                ].map(({ name, label }) => (
                  <FormField
                    key={name}
                    control={form.control}
                    name={name as any}
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex items-center justify-between">
                          <FormLabel className="w-1/2">{label}:</FormLabel>
                          <RadioGroup 
                            value={field.value} 
                            onValueChange={field.onChange}
                            className="flex space-x-4"
                          >
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="sim" id={`${name}-sim`} />
                              <Label htmlFor={`${name}-sim`} className="font-normal">Sim</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="nao" id={`${name}-nao`} />
                              <Label htmlFor={`${name}-nao`} className="font-normal">Não</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="as_vezes" id={`${name}-as-vezes`} />
                              <Label htmlFor={`${name}-as-vezes`} className="font-normal">Às vezes</Label>
                            </div>
                          </RadioGroup>
                        </div>
                      </FormItem>
                    )}
                  />
                ))}
              </div>
            </div>

            {/* Apoio adicional */}
            <div className="space-y-4 pt-4 border-t">
              <FormField
                control={form.control}
                name="necessita_apoio_outra_atividade"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Você necessita de apoio para realizar alguma atividade da vida diária não contemplada aqui?
                    </FormLabel>
                    <RadioGroup value={field.value} onValueChange={field.onChange}>
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="sim" id="apoio-sim" />
                          <Label htmlFor="apoio-sim">Sim</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="nao" id="apoio-nao" />
                          <Label htmlFor="apoio-nao">Não</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="as_vezes" id="apoio-as-vezes" />
                          <Label htmlFor="apoio-as-vezes">Às vezes</Label>
                        </div>
                      </div>
                    </RadioGroup>
                  </FormItem>
                )}
              />

              {(form.watch('necessita_apoio_outra_atividade') === 'sim' || 
                form.watch('necessita_apoio_outra_atividade') === 'as_vezes') && (
                <FormField
                  control={form.control}
                  name="qual_atividade_apoio"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Qual?</FormLabel>
                      <FormControl>
                        <Textarea {...field} rows={3} placeholder="Descreva as atividades..." />
                      </FormControl>
                    </FormItem>
                  )}
                />
              )}
            </div>
          </TabsContent>
        </Tabs>

        <Alert>
          <InfoIcon className="h-4 w-4" />
          <AlertDescription>
            Os dados são salvos automaticamente conforme você preenche.
          </AlertDescription>
        </Alert>
      </div>
    </Form>
  );
};
