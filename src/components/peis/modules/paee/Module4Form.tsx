import { useForm } from "react-hook-form";
import { useEffect } from "react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { InfoIcon } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

interface Module4FormProps {
  data: any;
  onSave: (data: any) => void;
}

export const Module4Form = ({ data, onSave }: Module4FormProps) => {
  const form = useForm({
    defaultValues: data || {
      // Aba 1: Perfil Sociocultural da Família
      responsavel1_nome: "",
      responsavel1_escolaridade: "",
      responsavel1_ocupacao: "",
      responsavel1_telefone1: "",
      responsavel1_telefone2: "",
      responsavel1_email: "",
      membros_convivem: [],
      possui_irmaos: "",
      quantidade_irmaos: "",
      irmaos_mais_velhos: "",
      irmaos_mais_novos: "",
      irmao_afinidade_nome: "",
      irmao_afinidade_data_nascimento: "",
      irmao_afinidade_genero: "",
      identificacao_familiar: "",
      identificacao_quem: "",
      relacao_negativa: "",
      relacao_negativa_quem: "",
      convivencia_pais: "",
      acompanhamento_psicologico: "",
      acompanhamento_grau_parentesco: "",
      acompanhamento_concluido: "",
      outras_deficiencias: "",
      outras_deficiencias_qual: "",
      outras_deficiencias_grau_parentesco: "",
      falecimento_recente: "",
      falecimento_causa: "",
      falecimento_grau_parentesco: "",
      expectativa_realizacoes: "",
      postura_desafios: "",
      atencao_autonomia: "",
      relacionamento_irmaos: "",
      renda_familiar: "",
      acesso_livros: "",
      acesso_internet: "",
      acesso_televisao: "",
      acesso_outras_fontes: "",
      acesso_outras_qual: "",
      saneamento_basico: "",
      banheiro: "",
      computadores: "",
      celulares: "",
      // Aba 2: Desenvolvimento do Estudante
      alteracao_desenvolvimento: "",
      alteracao_idade: "",
      alteracao_qual: "",
      acompanhamento_desenvolvimento: "",
      responsavel_higiene: "",
      responsavel_alimentacao: "",
      responsavel_saude: "",
      responsavel_estudos: "",
      responsavel_locomocao: "",
      diagnostico_deficiencia_tea: "",
      tipo_deficiencia: [],
      profissional_atestou: [],
      hipotese_diagnostica: "",
      hipotese_qual: "",
      usa_medicamento: "",
      medicamentos_quais: "",
      medicamento_efeitos_conduta: "",
      medicamento_efeitos_concentracao: "",
      cuidados_instituicao: "",
      cuidados_quais: "",
      alergias: "",
      alergias_quais: "",
      faz_acompanhamento: "",
      acompanhamento_quais: "",
      acompanhamento_profissional: "",
      acompanhamento_especificidade: "",
      acompanhamento_local: "",
      acompanhamento_inicio: "",
      acompanhamento_termino: "",
      acompanhamento_contato: "",
      // Aba 3: Considerações sobre Escolarização
      expectativas_desenvolvimento: "",
      nivel_participacao: "",
      envolvimento_projetos: "",
      participa_reunioes: "",
      participa_comemorações: "",
      faz_visitas: "",
      consciencia_direitos: "",
      exige_garantia: "",
      interesse_artistico: "",
      interesse_artistico_qual: "",
      sair_sozinho: "",
      atividade_fisica: "",
      atividade_fisica_qual: "",
      maior_desejo: "",
      objetivos_educacionais: "",
      dificuldades_facilidades: "",
      recursos_apoio: "",
      sugestao_auxiliar: ""
    }
  });

  useEffect(() => {
    const subscription = form.watch((value) => {
      onSave(value);
    });
    return () => subscription.unsubscribe();
  }, [form, onSave]);

  return (
    <Form {...form}>
      <form className="space-y-6">
        <Alert>
          <InfoIcon className="h-4 w-4" />
          <AlertDescription>
            Preencha as informações sobre a família e o desenvolvimento do estudante. Todos os dados são salvos automaticamente.
          </AlertDescription>
        </Alert>

        <Tabs defaultValue="tab1" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="tab1">Perfil Sociocultural da Família</TabsTrigger>
            <TabsTrigger value="tab2">Desenvolvimento do Estudante</TabsTrigger>
            <TabsTrigger value="tab3">Considerações sobre Escolarização</TabsTrigger>
          </TabsList>

          <TabsContent value="tab1" className="space-y-6 mt-6">
            {/* Seção 1: Dados do Responsável 1 */}
            <div className="space-y-4 border-b pb-6">
              <h3 className="text-lg font-semibold">Dados do Responsável 1</h3>
              
              <FormField
                control={form.control}
                name="responsavel1_nome"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome Completo *</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="responsavel1_escolaridade"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Escolaridade</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="fundamental_incompleto">Fundamental Incompleto</SelectItem>
                        <SelectItem value="fundamental_completo">Fundamental Completo</SelectItem>
                        <SelectItem value="medio_incompleto">Médio Incompleto</SelectItem>
                        <SelectItem value="medio_completo">Médio Completo</SelectItem>
                        <SelectItem value="superior_incompleto">Superior Incompleto</SelectItem>
                        <SelectItem value="superior_completo">Superior Completo</SelectItem>
                        <SelectItem value="pos_graduacao">Pós-graduação</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="responsavel1_ocupacao"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ocupação</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="responsavel1_telefone1"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Telefone 1</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="(00) 00000-0000" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="responsavel1_telefone2"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Telefone 2</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="(00) 00000-0000" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="responsavel1_email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>E-mail</FormLabel>
                    <FormControl>
                      <Input {...field} type="email" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Seção 2: Convivência Familiar */}
            <div className="space-y-4 border-b pb-6">
              <h3 className="text-lg font-semibold">Convivência Familiar</h3>
              
              <FormField
                control={form.control}
                name="membros_convivem"
                render={() => (
                  <FormItem>
                    <FormLabel>Membros que convivem com o estudante</FormLabel>
                    <div className="grid grid-cols-2 gap-3 mt-2">
                      {['Mãe', 'Pai', 'Madrasta', 'Padrasto', 'Irmãos', 'Avó', 'Avô', 'Outros'].map((membro) => (
                        <FormField
                          key={membro}
                          control={form.control}
                          name="membros_convivem"
                          render={({ field }) => (
                            <FormItem className="flex items-center space-x-2 space-y-0">
                              <FormControl>
                                <Checkbox
                                  checked={field.value?.includes(membro)}
                                  onCheckedChange={(checked) => {
                                    const current = field.value || [];
                                    field.onChange(
                                      checked
                                        ? [...current, membro]
                                        : current.filter((v) => v !== membro)
                                    );
                                  }}
                                />
                              </FormControl>
                              <FormLabel className="font-normal cursor-pointer">{membro}</FormLabel>
                            </FormItem>
                          )}
                        />
                      ))}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="possui_irmaos"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Possui irmãos? *</FormLabel>
                    <FormControl>
                      <RadioGroup onValueChange={field.onChange} value={field.value}>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="sim" id="irmaos-sim" />
                          <Label htmlFor="irmaos-sim">Sim</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="nao" id="irmaos-nao" />
                          <Label htmlFor="irmaos-nao">Não</Label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {form.watch('possui_irmaos') === 'sim' && (
                <>
                  <FormField
                    control={form.control}
                    name="quantidade_irmaos"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Quantos irmãos? *</FormLabel>
                        <FormControl>
                          <Input {...field} type="number" min="1" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="irmaos_mais_velhos"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Quantos irmãos mais velhos?</FormLabel>
                        <FormControl>
                          <Input {...field} type="number" min="0" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="irmaos_mais_novos"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Quantos irmãos mais novos?</FormLabel>
                        <FormControl>
                          <Input {...field} type="number" min="0" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-3 gap-4">
                    <FormField
                      control={form.control}
                      name="irmao_afinidade_nome"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nome do irmão com maior afinidade</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="irmao_afinidade_data_nascimento"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Data de Nascimento</FormLabel>
                          <FormControl>
                            <Input {...field} type="date" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="irmao_afinidade_genero"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Gênero</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Selecione" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="masculino">Masculino</SelectItem>
                              <SelectItem value="feminino">Feminino</SelectItem>
                              <SelectItem value="outro">Outro</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </>
              )}

              <FormField
                control={form.control}
                name="identificacao_familiar"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>O estudante se identifica com algum familiar específico?</FormLabel>
                    <FormControl>
                      <RadioGroup onValueChange={field.onChange} value={field.value}>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="sim" id="identificacao-sim" />
                          <Label htmlFor="identificacao-sim">Sim</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="nao" id="identificacao-nao" />
                          <Label htmlFor="identificacao-nao">Não</Label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {form.watch('identificacao_familiar') === 'sim' && (
                <FormField
                  control={form.control}
                  name="identificacao_quem"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Com quem? *</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              <FormField
                control={form.control}
                name="relacao_negativa"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Há algum familiar com quem o estudante não se dá bem?</FormLabel>
                    <FormControl>
                      <RadioGroup onValueChange={field.onChange} value={field.value}>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="sim" id="negativa-sim" />
                          <Label htmlFor="negativa-sim">Sim</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="nao" id="negativa-nao" />
                          <Label htmlFor="negativa-nao">Não</Label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {form.watch('relacao_negativa') === 'sim' && (
                <FormField
                  control={form.control}
                  name="relacao_negativa_quem"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Com quem? *</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              <FormField
                control={form.control}
                name="convivencia_pais"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Como é a convivência dos pais?</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="otima">Ótima</SelectItem>
                        <SelectItem value="boa">Boa</SelectItem>
                        <SelectItem value="satisfatoria">Satisfatória</SelectItem>
                        <SelectItem value="dificil">Difícil</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Seção 3: Histórico de Saúde Familiar */}
            <div className="space-y-4 border-b pb-6">
              <h3 className="text-lg font-semibold">Histórico de Saúde Familiar</h3>

              <FormField
                control={form.control}
                name="acompanhamento_psicologico"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Algum familiar faz ou já fez acompanhamento psicológico/psiquiátrico?</FormLabel>
                    <FormControl>
                      <RadioGroup onValueChange={field.onChange} value={field.value}>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="sim" id="acomp-sim" />
                          <Label htmlFor="acomp-sim">Sim</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="nao" id="acomp-nao" />
                          <Label htmlFor="acomp-nao">Não</Label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {form.watch('acompanhamento_psicologico') === 'sim' && (
                <>
                  <FormField
                    control={form.control}
                    name="acompanhamento_grau_parentesco"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Grau de parentesco *</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="acompanhamento_concluido"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>O acompanhamento foi concluído?</FormLabel>
                        <FormControl>
                          <RadioGroup onValueChange={field.onChange} value={field.value}>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="sim" id="concluido-sim" />
                              <Label htmlFor="concluido-sim">Sim</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="nao" id="concluido-nao" />
                              <Label htmlFor="concluido-nao">Não</Label>
                            </div>
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </>
              )}

              <FormField
                control={form.control}
                name="outras_deficiencias"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Há outras pessoas com deficiência na família?</FormLabel>
                    <FormControl>
                      <RadioGroup onValueChange={field.onChange} value={field.value}>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="sim" id="defic-sim" />
                          <Label htmlFor="defic-sim">Sim</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="nao" id="defic-nao" />
                          <Label htmlFor="defic-nao">Não</Label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {form.watch('outras_deficiencias') === 'sim' && (
                <>
                  <FormField
                    control={form.control}
                    name="outras_deficiencias_qual"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Qual deficiência? *</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="outras_deficiencias_grau_parentesco"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Grau de parentesco *</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </>
              )}

              <FormField
                control={form.control}
                name="falecimento_recente"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Houve falecimento recente na família?</FormLabel>
                    <FormControl>
                      <RadioGroup onValueChange={field.onChange} value={field.value}>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="sim" id="falec-sim" />
                          <Label htmlFor="falec-sim">Sim</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="nao" id="falec-nao" />
                          <Label htmlFor="falec-nao">Não</Label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {form.watch('falecimento_recente') === 'sim' && (
                <>
                  <FormField
                    control={form.control}
                    name="falecimento_causa"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Causa do falecimento</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="falecimento_grau_parentesco"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Grau de parentesco</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </>
              )}
            </div>

            {/* Seção 4: Perfil Sociocultural */}
            <div className="space-y-4 border-b pb-6">
              <h3 className="text-lg font-semibold">Perfil Sociocultural</h3>

              <FormField
                control={form.control}
                name="expectativa_realizacoes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Expectativa da família sobre realizações do estudante</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="muita">Muita</SelectItem>
                        <SelectItem value="media">Média</SelectItem>
                        <SelectItem value="pouca">Pouca</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="postura_desafios"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Postura frente aos desafios</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="otimismo">Otimismo</SelectItem>
                        <SelectItem value="normalidade">Normalidade</SelectItem>
                        <SelectItem value="pessimismo">Pessimismo</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="atencao_autonomia"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Atenção dada ao desenvolvimento da autonomia</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="muita">Muita</SelectItem>
                        <SelectItem value="media">Média</SelectItem>
                        <SelectItem value="pouca">Pouca</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="relacionamento_irmaos"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Relacionamento entre os irmãos</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="muito_bom">Muito bom</SelectItem>
                        <SelectItem value="razoavel">Razoável</SelectItem>
                        <SelectItem value="ruim">Ruim</SelectItem>
                        <SelectItem value="filho_unico">Filho único</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="renda_familiar"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Renda familiar (em salários mínimos)</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="menos_de_1">Menos de 1</SelectItem>
                        <SelectItem value="1">1 salário mínimo</SelectItem>
                        <SelectItem value="1_a_2">1 a 2</SelectItem>
                        <SelectItem value="2_a_3">2 a 3</SelectItem>
                        <SelectItem value="3_a_5">3 a 5</SelectItem>
                        <SelectItem value="5_a_10">5 a 10</SelectItem>
                        <SelectItem value="mais_de_10">Mais de 10</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Seção 5: Acesso à Informação */}
            <div className="space-y-4 border-b pb-6">
              <h3 className="text-lg font-semibold">Acesso à Informação</h3>

              {[
                { name: 'acesso_livros', label: 'Livros' },
                { name: 'acesso_internet', label: 'Internet' },
                { name: 'acesso_televisao', label: 'Televisão' },
                { name: 'acesso_outras_fontes', label: 'Outras fontes' }
              ].map((item) => (
                <FormField
                  key={item.name}
                  control={form.control}
                  name={item.name}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{item.label}</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="muito">Muito</SelectItem>
                          <SelectItem value="pouco">Pouco</SelectItem>
                          <SelectItem value="raramente">Raramente</SelectItem>
                          <SelectItem value="nunca">Nunca</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ))}

              {(form.watch('acesso_outras_fontes') && form.watch('acesso_outras_fontes') !== 'nunca') && (
                <FormField
                  control={form.control}
                  name="acesso_outras_qual"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Especifique quais outras fontes *</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
            </div>

            {/* Seção 6: Condições de Moradia */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Condições de Moradia</h3>

              <FormField
                control={form.control}
                name="saneamento_basico"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Possui saneamento básico?</FormLabel>
                    <FormControl>
                      <RadioGroup onValueChange={field.onChange} value={field.value}>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="sim" id="sanea-sim" />
                          <Label htmlFor="sanea-sim">Sim</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="nao" id="sanea-nao" />
                          <Label htmlFor="sanea-nao">Não</Label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="banheiro"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Possui banheiro?</FormLabel>
                    <FormControl>
                      <RadioGroup onValueChange={field.onChange} value={field.value}>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="sim" id="banh-sim" />
                          <Label htmlFor="banh-sim">Sim</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="nao" id="banh-nao" />
                          <Label htmlFor="banh-nao">Não</Label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="computadores"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quantidade de computadores/notebooks</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="0">Nenhum</SelectItem>
                        <SelectItem value="1">1</SelectItem>
                        <SelectItem value="2">2</SelectItem>
                        <SelectItem value="3+">3 ou mais</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="celulares"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quantidade de celulares/tablets</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="0">Nenhum</SelectItem>
                        <SelectItem value="1">1</SelectItem>
                        <SelectItem value="2">2</SelectItem>
                        <SelectItem value="3+">3 ou mais</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </TabsContent>

          <TabsContent value="tab2" className="space-y-6 mt-6">
            {/* Conteúdo do Tab 2: Desenvolvimento do Estudante */}
            <div className="space-y-4">
              <FormField
                control={form.control}
                name="alteracao_desenvolvimento"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Houve alguma alteração no desenvolvimento?</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="sim">Sim</SelectItem>
                        <SelectItem value="nao">Não</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {form.watch('alteracao_desenvolvimento') === 'sim' && (
                <>
                  <FormField
                    control={form.control}
                    name="alteracao_idade"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Idade em que ocorreu a alteração</FormLabel>
                        <FormControl>
                          <Input {...field} type="number" min="0" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="alteracao_qual"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Qual alteração?</FormLabel>
                        <FormControl>
                          <Textarea {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </>
              )}

              <FormField
                control={form.control}
                name="acompanhamento_desenvolvimento"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Está em acompanhamento para desenvolvimento?</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="sim">Sim</SelectItem>
                        <SelectItem value="nao">Não</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Campos de responsáveis */}
              {['higiene', 'alimentacao', 'saude', 'estudos', 'locomocao'].map((campo) => (
                <FormField
                  key={campo}
                  control={form.control}
                  name={`responsavel_${campo}`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Responsável por {campo}</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ))}

              <FormField
                control={form.control}
                name="diagnostico_deficiencia_tea"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Possui diagnóstico de deficiência ou TEA?</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="sim">Sim</SelectItem>
                        <SelectItem value="nao">Não</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="tipo_deficiencia"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo de deficiência (se houver)</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value} multiple>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="visual">Visual</SelectItem>
                        <SelectItem value="auditiva">Auditiva</SelectItem>
                        <SelectItem value="fisica">Física</SelectItem>
                        <SelectItem value="intelectual">Intelectual</SelectItem>
                        <SelectItem value="multipla">Múltipla</SelectItem>
                        <SelectItem value="tea">TEA</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="profissional_atestou"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Profissional que atestou</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value} multiple>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="medico">Médico</SelectItem>
                        <SelectItem value="psicologo">Psicólogo</SelectItem>
                        <SelectItem value="fonoaudiologo">Fonoaudiólogo</SelectItem>
                        <SelectItem value="terapeuta_ocupacional">Terapeuta Ocupacional</SelectItem>
                        <SelectItem value="outro">Outro</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="hipotese_diagnostica"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Hipótese diagnóstica</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="sim">Sim</SelectItem>
                        <SelectItem value="nao">Não</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {form.watch('hipotese_diagnostica') === 'sim' && (
                <FormField
                  control={form.control}
                  name="hipotese_qual"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Qual hipótese?</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              <FormField
                control={form.control}
                name="usa_medicamento"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Usa medicamento?</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="sim">Sim</SelectItem>
                        <SelectItem value="nao">Não</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {form.watch('usa_medicamento') === 'sim' && (
                <>
                  <FormField
                    control={form.control}
                    name="medicamentos_quais"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Quais medicamentos?</FormLabel>
                        <FormControl>
                          <Textarea {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="medicamento_efeitos_conduta"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Efeitos na conduta</FormLabel>
                        <FormControl>
                          <Textarea {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="medicamento_efeitos_concentracao"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Efeitos na concentração</FormLabel>
                        <FormControl>
                          <Textarea {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </>
              )}

              <FormField
                control={form.control}
                name="cuidados_instituicao"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Recebe cuidados na instituição?</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="sim">Sim</SelectItem>
                        <SelectItem value="nao">Não</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {form.watch('cuidados_instituicao') === 'sim' && (
                <FormField
                  control={form.control}
                  name="cuidados_quais"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Quais cuidados?</FormLabel>
                      <FormControl>
                        <Textarea {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              <FormField
                control={form.control}
                name="alergias"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Possui alergias?</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="sim">Sim</SelectItem>
                        <SelectItem value="nao">Não</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {form.watch('alergias') === 'sim' && (
                <FormField
                  control={form.control}
                  name="alergias_quais"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Quais alergias?</FormLabel>
                      <FormControl>
                        <Textarea {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              <FormField
                control={form.control}
                name="faz_acompanhamento"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Faz acompanhamento?</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="sim">Sim</SelectItem>
                        <SelectItem value="nao">Não</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {form.watch('faz_acompanhamento') === 'sim' && (
                <>
                  <FormField
                    control={form.control}
                    name="acompanhamento_quais"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Quais acompanhamentos?</FormLabel>
                        <FormControl>
                          <Textarea {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="acompanhamento_profissional"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Profissional responsável</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="acompanhamento_especificidade"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Especificidade do acompanhamento</FormLabel>
                        <FormControl>
                          <Textarea {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="acompanhamento_local"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Local do acompanhamento</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="acompanhamento_inicio"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Data de início</FormLabel>
                        <FormControl>
                          <Input {...field} type="date" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="acompanhamento_termino"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Data de término</FormLabel>
                        <FormControl>
                          <Input {...field} type="date" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="acompanhamento_contato"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Contato do acompanhamento</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </>
              )}
            </div>
          </TabsContent>

          <TabsContent value="tab3" className="space-y-6 mt-6">
            {/* Conteúdo do Tab 3: Considerações sobre Escolarização */}
            <div className="space-y-4">
              <FormField
                control={form.control}
                name="expectativas_desenvolvimento"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Expectativas sobre o desenvolvimento</FormLabel>
                    <Textarea {...field} />
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="nivel_participacao"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nível de participação</FormLabel>
                    <Textarea {...field} />
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="envolvimento_projetos"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Envolvimento em projetos</FormLabel>
                    <Textarea {...field} />
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="participa_reunioes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Participa de reuniões?</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="sim">Sim</SelectItem>
                        <SelectItem value="nao">Não</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="participa_comemoracoes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Participa de comemorações?</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="sim">Sim</SelectItem>
                        <SelectItem value="nao">Não</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="faz_visitas"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Faz visitas?</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="sim">Sim</SelectItem>
                        <SelectItem value="nao">Não</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="consciencia_direitos"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Consciência dos direitos</FormLabel>
                    <Textarea {...field} />
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="exige_garantia"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Exige garantia de direitos?</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="sim">Sim</SelectItem>
                        <SelectItem value="nao">Não</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="interesse_artistico"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Interesse artístico</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="sim">Sim</SelectItem>
                        <SelectItem value="nao">Não</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {form.watch('interesse_artistico') === 'sim' && (
                <FormField
                  control={form.control}
                  name="interesse_artistico_qual"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Qual interesse artístico?</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              <FormField
                control={form.control}
                name="sair_sozinho"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Sai sozinho?</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="sim">Sim</SelectItem>
                        <SelectItem value="nao">Não</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="atividade_fisica"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Pratica atividade física?</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="sim">Sim</SelectItem>
                        <SelectItem value="nao">Não</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {form.watch('atividade_fisica') === 'sim' && (
                <FormField
                  control={form.control}
                  name="atividade_fisica_qual"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Qual atividade física?</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              <FormField
                control={form.control}
                name="maior_desejo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Maior desejo</FormLabel>
                    <Textarea {...field} />
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="objetivos_educacionais"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Objetivos educacionais</FormLabel>
                    <Textarea {...field} />
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="dificuldades_facilidades"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Dificuldades e facilidades</FormLabel>
                    <Textarea {...field} />
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="recursos_apoio"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Recursos de apoio</FormLabel>
                    <Textarea {...field} />
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="sugestao_auxiliar"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Sugestão para auxiliar</FormLabel>
                    <Textarea {...field} />
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </TabsContent>
        </Tabs>

        <Alert>
          <InfoIcon className="h-4 w-4" />
          <AlertDescription>
            Os dados são salvos automaticamente conforme você preenche.
          </AlertDescription>
        </Alert>
      </form>
    </Form>
  );
};
