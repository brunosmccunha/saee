import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Form, FormControl, FormField, FormItem, FormLabel } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { InfoIcon } from 'lucide-react';
import { validateCPF, validateEmail } from '@/components/users/userUtils';

interface Module4FormProps {
  data: any;
  onSave: (data: any) => void;
}

const escolaridadeOptions = [
  'Fundamental Incompleto',
  'Fundamental Completo',
  'Médio Incompleto',
  'Médio Completo',
  'Superior Incompleto',
  'Superior Completo',
  'Pós-graduação'
];

const estadosBrasileiros = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA',
  'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'
];

export const Module4Form: React.FC<Module4FormProps> = ({ data, onSave }) => {
  const form = useForm({
    defaultValues: data || {
      // Pai
      pai_nao_declarado: false,
      pai_nome: '',
      pai_cpf: '',
      pai_rg: '',
      pai_data_nascimento: '',
      pai_profissao: '',
      pai_escolaridade: '',
      pai_telefone: '',
      pai_email: '',
      pai_mesmo_endereco: false,
      pai_cep: '',
      pai_logradouro: '',
      pai_numero: '',
      pai_complemento: '',
      pai_bairro: '',
      pai_cidade: '',
      pai_uf: '',
      // Mãe
      mae_nome: '',
      mae_cpf: '',
      mae_rg: '',
      mae_data_nascimento: '',
      mae_profissao: '',
      mae_escolaridade: '',
      mae_telefone: '',
      mae_email: '',
      mae_mesmo_endereco: false,
      mae_cep: '',
      mae_logradouro: '',
      mae_numero: '',
      mae_complemento: '',
      mae_bairro: '',
      mae_cidade: '',
      mae_uf: '',
      // Outro responsável
      outro_nome: '',
      outro_cpf: '',
      outro_rg: '',
      outro_data_nascimento: '',
      outro_profissao: '',
      outro_escolaridade: '',
      outro_telefone: '',
      outro_email: '',
      outro_mesmo_endereco: false,
      outro_cep: '',
      outro_logradouro: '',
      outro_numero: '',
      outro_complemento: '',
      outro_bairro: '',
      outro_cidade: '',
      outro_uf: ''
    }
  });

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

  const formatPhone = (value: string) => {
    return value
      .replace(/\D/g, '')
      .replace(/(\d{2})(\d)/, '($1) $2')
      .replace(/(\d{4,5})(\d{4})$/, '$1-$2');
  };

  const formatCEP = (value: string) => {
    return value
      .replace(/\D/g, '')
      .replace(/(\d{5})(\d)/, '$1-$2')
      .replace(/(-\d{3})\d+?$/, '$1');
  };

  const buscarCEP = async (cep: string, prefix: string) => {
    const cepLimpo = cep.replace(/\D/g, '');
    if (cepLimpo.length !== 8) return;

    try {
      const response = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);
      const data = await response.json();
      
      if (!data.erro) {
        form.setValue(`${prefix}_logradouro` as any, data.logradouro);
        form.setValue(`${prefix}_bairro` as any, data.bairro);
        form.setValue(`${prefix}_cidade` as any, data.localidade);
        form.setValue(`${prefix}_uf` as any, data.uf);
      }
    } catch (error) {
      console.error('Erro ao buscar CEP:', error);
    }
  };

  const renderPessoaFields = (prefix: 'pai' | 'mae' | 'outro', title: string) => {
    const mesmoEndereco = form.watch(`${prefix}_mesmo_endereco` as any);
    const naoDeclarado = prefix === 'pai' ? form.watch('pai_nao_declarado') : false;

    return (
      <div className="space-y-4">
        <h3 className="font-semibold">{title}</h3>

        {prefix === 'pai' && (
          <FormField
            control={form.control}
            name="pai_nao_declarado"
            render={({ field }) => (
              <FormItem className="flex items-center space-x-2 mb-4 p-3 bg-muted rounded-md">
                <FormControl>
                  <Checkbox 
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
                <Label className="font-normal cursor-pointer">
                  Pai não declarado
                </Label>
              </FormItem>
            )}
          />
        )}

        <fieldset disabled={naoDeclarado} className={naoDeclarado ? 'opacity-50' : ''}>
        <FormField
          control={form.control}
          name={`${prefix}_nome` as any}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nome completo</FormLabel>
              <FormControl>
                <Input {...field} placeholder="Digite o nome completo" />
              </FormControl>
            </FormItem>
          )}
        />

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name={`${prefix}_cpf` as any}
            render={({ field, fieldState }) => (
              <FormItem>
                <FormLabel>CPF</FormLabel>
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
            name={`${prefix}_rg` as any}
            render={({ field }) => (
              <FormItem>
                <FormLabel>RG</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Digite o RG" />
                </FormControl>
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name={`${prefix}_data_nascimento` as any}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Data de nascimento</FormLabel>
              <FormControl>
                <Input {...field} type="date" />
              </FormControl>
            </FormItem>
          )}
        />

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name={`${prefix}_profissao` as any}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Profissão</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Digite a profissão" />
                </FormControl>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name={`${prefix}_escolaridade` as any}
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
                    {escolaridadeOptions.map(option => (
                      <SelectItem key={option} value={option}>{option}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name={`${prefix}_telefone` as any}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Telefone</FormLabel>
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
            name={`${prefix}_email` as any}
            render={({ field, fieldState }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input {...field} type="email" placeholder="email@exemplo.com" />
                </FormControl>
                {field.value && !validateEmail(field.value) && (
                  <p className="text-sm text-destructive">E-mail inválido</p>
                )}
              </FormItem>
            )}
          />
        </div>

        <div className="pt-4 border-t">
          <h4 className="font-medium mb-3">Endereço</h4>
          
          <FormField
            control={form.control}
            name={`${prefix}_mesmo_endereco` as any}
            render={({ field }) => (
              <FormItem className="flex items-center space-x-2 mb-4">
                <FormControl>
                  <Checkbox 
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
                <Label className="font-normal cursor-pointer">
                  Mesmo endereço do estudante
                </Label>
              </FormItem>
            )}
          />

          {!mesmoEndereco && (
            <div className="space-y-4">
              <FormField
                control={form.control}
                name={`${prefix}_cep` as any}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>CEP</FormLabel>
                    <FormControl>
                      <Input 
                        {...field}
                        placeholder="00000-000"
                        maxLength={9}
                        onChange={(e) => {
                          const formatted = formatCEP(e.target.value);
                          field.onChange(formatted);
                          if (formatted.replace(/\D/g, '').length === 8) {
                            buscarCEP(formatted, prefix);
                          }
                        }}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name={`${prefix}_logradouro` as any}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Logradouro</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Rua, Avenida, etc." />
                    </FormControl>
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name={`${prefix}_numero` as any}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Número</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Nº" />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name={`${prefix}_complemento` as any}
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
                name={`${prefix}_bairro` as any}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Bairro</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Bairro" />
                    </FormControl>
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name={`${prefix}_cidade` as any}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Cidade</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Cidade" />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name={`${prefix}_uf` as any}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>UF</FormLabel>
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
            </div>
          )}
        </div>
        </fieldset>
      </div>
    );
  };

  return (
    <Form {...form}>
      <div className="space-y-6">
        <Alert>
          <InfoIcon className="h-4 w-4" />
          <AlertDescription>
            Complete os dados familiares do estudante nas abas abaixo.
          </AlertDescription>
        </Alert>

        <Tabs defaultValue="mae" className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-muted p-1 rounded-lg">
            <TabsTrigger 
              value="mae"
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md transition-all"
            >
              Dados da Mãe
            </TabsTrigger>
            <TabsTrigger 
              value="pai"
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md transition-all"
            >
              Dados do Pai
            </TabsTrigger>
            <TabsTrigger 
              value="outro"
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md transition-all"
            >
              Outro Responsável
            </TabsTrigger>
          </TabsList>

          <TabsContent value="mae" className="mt-4">
            {renderPessoaFields('mae', 'Informações da Mãe')}
          </TabsContent>

          <TabsContent value="pai" className="mt-4">
            {renderPessoaFields('pai', 'Informações do Pai')}
          </TabsContent>

          <TabsContent value="outro" className="mt-4">
            {renderPessoaFields('outro', 'Informações de Outro Responsável')}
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
