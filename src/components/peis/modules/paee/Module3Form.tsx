import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Form, FormControl, FormField, FormItem, FormLabel } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { InfoIcon } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { validateCPF, validateEmail } from '@/components/users/userUtils';

interface Module3FormProps {
  data: any;
  onSave: (data: any) => void;
  paeeId: string;
}

const estadosBrasileiros = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA',
  'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'
];

export const Module3Form: React.FC<Module3FormProps> = ({ data, onSave, paeeId }) => {
  const form = useForm({
    defaultValues: data || {
      data_nascimento: '',
      idade: '',
      sexo: '',
      cpf: '',
      rg: '',
      orgao_expedidor: '',
      naturalidade: '',
      uf_nascimento: '',
      cep: '',
      logradouro: '',
      numero: '',
      complemento: '',
      bairro: '',
      cidade: '',
      uf_endereco: '',
      telefone_residencial: '',
      celular: '',
      email_pessoal: '',
      email_institucional: ''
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
              birth_date,
              identifier
            )
          `)
          .eq('id', paeeId)
          .single();

        if (error) throw error;

        const student = paeeData.student as any;
        
        // Preencher data de nascimento e idade
        if (student?.birth_date) {
          form.setValue('data_nascimento', student.birth_date);
          form.setValue('idade', calcularIdade(student.birth_date));
        }

        // Buscar CPF do Módulo 2 (se maior de idade)
        const { data: module2Data } = await supabase
          .from('paee_modules')
          .select('module_data')
          .eq('paee_id', paeeId)
          .eq('module_number', 2)
          .maybeSingle();

        const cpfFromModule2 = (module2Data?.module_data as any)?.cpf_autorizador;

        // Priorizar CPF do Módulo 2, depois do identifier do usuário
        if (cpfFromModule2 && validateCPF(cpfFromModule2)) {
          form.setValue('cpf', cpfFromModule2);
        } else if (student?.identifier && validateCPF(student.identifier.replace(/\D/g, ''))) {
          form.setValue('cpf', formatCPF(student.identifier));
        }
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

  const formatCPF = (value: string) => {
    return value
      .replace(/\D/g, '')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})/, '$1-$2')
      .replace(/(-\d{2})\d+?$/, '$1');
  };

  const formatCEP = (value: string) => {
    return value
      .replace(/\D/g, '')
      .replace(/(\d{5})(\d)/, '$1-$2')
      .replace(/(-\d{3})\d+?$/, '$1');
  };

  const formatPhone = (value: string) => {
    return value
      .replace(/\D/g, '')
      .replace(/(\d{2})(\d)/, '($1) $2')
      .replace(/(\d{4,5})(\d{4})$/, '$1-$2');
  };

  const calcularIdade = (dataNascimento: string) => {
    if (!dataNascimento) return '';
    const hoje = new Date();
    const nascimento = new Date(dataNascimento);
    let idade = hoje.getFullYear() - nascimento.getFullYear();
    const mes = hoje.getMonth() - nascimento.getMonth();
    if (mes < 0 || (mes === 0 && hoje.getDate() < nascimento.getDate())) {
      idade--;
    }
    return idade.toString();
  };

  const buscarCEP = async (cep: string) => {
    const cepLimpo = cep.replace(/\D/g, '');
    if (cepLimpo.length !== 8) return;

    try {
      const response = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);
      const data = await response.json();
      
      if (!data.erro) {
        form.setValue('logradouro', data.logradouro);
        form.setValue('bairro', data.bairro);
        form.setValue('cidade', data.localidade);
        form.setValue('uf_endereco', data.uf);
      }
    } catch (error) {
      console.error('Erro ao buscar CEP:', error);
    }
  };

  return (
    <Form {...form}>
      <div className="space-y-6">
        <Alert>
          <InfoIcon className="h-4 w-4" />
          <AlertDescription>
            Complete os dados pessoais do estudante nas abas abaixo.
          </AlertDescription>
        </Alert>

        <Tabs defaultValue="pessoais" className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-muted p-1 rounded-lg">
            <TabsTrigger 
              value="pessoais"
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md transition-all"
            >
              Dados Pessoais
            </TabsTrigger>
            <TabsTrigger 
              value="endereco"
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md transition-all"
            >
              Endereço
            </TabsTrigger>
            <TabsTrigger 
              value="contato"
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md transition-all"
            >
              Contato
            </TabsTrigger>
          </TabsList>

          <TabsContent value="pessoais" className="space-y-4 mt-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="data_nascimento"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Data de nascimento *</FormLabel>
                    <FormControl>
                      <Input 
                        {...field} 
                        type="date"
                        onChange={(e) => {
                          field.onChange(e);
                          form.setValue('idade', calcularIdade(e.target.value));
                        }}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="idade"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Idade</FormLabel>
                    <FormControl>
                      <Input {...field} disabled className="bg-muted" />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="sexo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Sexo *</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="Masculino">Masculino</SelectItem>
                      <SelectItem value="Feminino">Feminino</SelectItem>
                      <SelectItem value="Outro">Outro</SelectItem>
                    </SelectContent>
                  </Select>
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="cpf"
                render={({ field, fieldState }) => (
                  <FormItem>
                    <FormLabel>CPF *</FormLabel>
                    <FormControl>
                      <Input 
                        {...field}
                        placeholder="000.000.000-00"
                        maxLength={14}
                        onChange={(e) => field.onChange(formatCPF(e.target.value))}
                      />
                    </FormControl>
                    {field.value && !validateCPF(field.value) && (
                      <p className="text-sm text-destructive">CPF inválido</p>
                    )}
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="rg"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>RG *</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Digite o RG" />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="orgao_expedidor"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Órgão expedidor *</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Ex: SSP" />
                    </FormControl>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="uf_nascimento"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>UF de nascimento *</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {estadosBrasileiros.map(uf => (
                          <SelectItem key={uf} value={uf}>{uf}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="naturalidade"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Naturalidade *</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Ex: João Pessoa" />
                  </FormControl>
                </FormItem>
              )}
            />
          </TabsContent>

          <TabsContent value="endereco" className="space-y-4 mt-4">
            <FormField
              control={form.control}
              name="cep"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>CEP *</FormLabel>
                  <FormControl>
                    <Input 
                      {...field}
                      placeholder="00000-000"
                      maxLength={9}
                      onChange={(e) => {
                        const formatted = formatCEP(e.target.value);
                        field.onChange(formatted);
                        if (formatted.replace(/\D/g, '').length === 8) {
                          buscarCEP(formatted);
                        }
                      }}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="logradouro"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Logradouro *</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Rua, Avenida, etc." />
                  </FormControl>
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="numero"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Número *</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Nº" />
                    </FormControl>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="complemento"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Complemento</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Apto, Bloco, etc." />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="bairro"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Bairro *</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Bairro" />
                  </FormControl>
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="cidade"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Cidade *</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Cidade" />
                    </FormControl>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="uf_endereco"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>UF *</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {estadosBrasileiros.map(uf => (
                          <SelectItem key={uf} value={uf}>{uf}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
            </div>
          </TabsContent>

          <TabsContent value="contato" className="space-y-4 mt-4">
            <FormField
              control={form.control}
              name="telefone_residencial"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Telefone residencial</FormLabel>
                  <FormControl>
                    <Input 
                      {...field}
                      placeholder="(00) 0000-0000"
                      maxLength={15}
                      onChange={(e) => field.onChange(formatPhone(e.target.value))}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="celular"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Celular *</FormLabel>
                  <FormControl>
                    <Input 
                      {...field}
                      placeholder="(00) 00000-0000"
                      maxLength={15}
                      onChange={(e) => field.onChange(formatPhone(e.target.value))}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="email_pessoal"
              render={({ field, fieldState }) => (
                <FormItem>
                  <FormLabel>Email pessoal</FormLabel>
                  <FormControl>
                    <Input {...field} type="email" placeholder="email@exemplo.com" />
                  </FormControl>
                  {field.value && !validateEmail(field.value) && (
                    <p className="text-sm text-destructive">E-mail inválido</p>
                  )}
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="email_institucional"
              render={({ field, fieldState }) => (
                <FormItem>
                  <FormLabel>Email institucional *</FormLabel>
                  <FormControl>
                    <Input {...field} type="email" placeholder="email@academico.ifpb.edu.br" />
                  </FormControl>
                  {field.value && !validateEmail(field.value) && (
                    <p className="text-sm text-destructive">E-mail inválido</p>
                  )}
                </FormItem>
              )}
            />
          </TabsContent>
        </Tabs>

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
