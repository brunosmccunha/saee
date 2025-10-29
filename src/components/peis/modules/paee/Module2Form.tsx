import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Form, FormControl, FormField, FormItem, FormLabel } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { InfoIcon, AlertTriangle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { validateCPF } from '@/components/users/userUtils';

interface Module2FormProps {
  data: any;
  onSave: (data: any, completed?: boolean) => void;
  paeeId: string;
}

export const Module2Form: React.FC<Module2FormProps> = ({ data, onSave, paeeId }) => {
  const [studentData, setStudentData] = useState<any>(null);
  const [isMinor, setIsMinor] = useState(false);
  const [loading, setLoading] = useState(true);
  const [authorizerName, setAuthorizerName] = useState('');
  const [viewMode, setViewMode] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();
  
  const form = useForm({
    defaultValues: data || {
      autoriza_avaliacao: '',
      nome_autorizador: '',
      cpf_autorizador: '',
      grau_parentesco: '',
      data_autorizacao: '',
      assinatura: ''
    }
  });

  const calculateAge = (birthDate: string) => {
    if (!birthDate) return 18;
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  useEffect(() => {
    const fetchStudentData = async () => {
      try {
        const { data: paeeData, error } = await supabase
          .from('paees')
          .select(`
            student:users!paees_student_id_fkey(
              id,
              name,
              identifier,
              birth_date,
              responsible_id
            )
          `)
          .eq('id', paeeId)
          .single();

        if (error) throw error;

        const student = paeeData.student as any;
        const age = calculateAge(student?.birth_date);
        const minor = age < 18;

        setIsMinor(minor);

        // Se for menor e tiver responsável, buscar os dados do responsável
        if (minor && student?.responsible_id) {
          const { data: responsibleData } = await supabase
            .from('users')
            .select('id, name, identifier, email, birth_date')
            .eq('id', student.responsible_id)
            .single();

          if (responsibleData) {
            student.responsible = responsibleData;
          }
        }

        setStudentData(student);

        // Verificar se já está completo no banco de dados
        const { data: moduleData } = await supabase
          .from('paee_modules')
          .select('completed')
          .eq('paee_id', paeeId)
          .eq('module_number', 2)
          .maybeSingle();

        // Se já foi autorizado, marcar como concluído automaticamente
        if (data?.autoriza_avaliacao === 'sim' && data?.assinatura) {
          console.log('Módulo 2 - Autorização detectada:', {
            autoriza: data.autoriza_avaliacao,
            assinatura: !!data.assinatura,
          });
          
          setViewMode(true);
          
          // Garantir que está marcado como completed no banco
          console.log('Módulo 2 - Status no banco:', {
            completed: moduleData?.completed,
          });
          
          if (moduleData && !moduleData.completed) {
            console.log('Módulo 2 - Marcando como completo...');
            const { error: updateError } = await supabase
              .from('paee_modules')
              .update({ completed: true })
              .eq('paee_id', paeeId)
              .eq('module_number', 2);
            
            if (updateError) {
              console.error('Erro ao marcar módulo 2 como completo:', updateError);
            } else {
              console.log('Módulo 2 - Marcado como completo com sucesso');
            }
          }
        } else if (moduleData?.completed) {
          setViewMode(true);
        }

        // Preencher formulário com dados salvos
        if (data) {
          Object.keys(data).forEach((key) => {
            form.setValue(key as any, data[key]);
          });
        }
        
        // SEMPRE preencher autorizador se estiver vazio
        if (!data?.nome_autorizador || data.nome_autorizador === '') {
          if (minor && student?.responsible) {
            setAuthorizerName(student.responsible.name);
            form.setValue('nome_autorizador', student.responsible.name);
            form.setValue('cpf_autorizador', formatCPF(student.responsible.identifier || ''));
            form.setValue('grau_parentesco', 'Responsável legal');
          } else if (!minor) {
            setAuthorizerName(student?.name || '');
            form.setValue('nome_autorizador', student?.name || '');
            form.setValue('cpf_autorizador', formatCPF(student?.identifier || ''));
            form.setValue('grau_parentesco', 'Próprio estudante (maior de idade)');
          }
        } else {
          setAuthorizerName(data.nome_autorizador || '');
        }

        setLoading(false);
      } catch (error: any) {
        toast({
          variant: "destructive",
          title: "Erro ao carregar dados do estudante",
          description: error.message
        });
        setLoading(false);
      }
    };

    if (paeeId) {
      fetchStudentData();
    }
  }, [paeeId]);

  useEffect(() => {
    const subscription = form.watch((value) => {
      // Não sobrescrever o completed se já estiver confirmado
      const shouldKeepCompleted = data?.completed === true || viewMode;
      onSave(value, shouldKeepCompleted ? true : false);
    });
    return () => subscription.unsubscribe();
  }, [form.watch, onSave, data?.completed, viewMode]);

  const formatCPF = (value: string) => {
    return value
      .replace(/\D/g, '')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})/, '$1-$2')
      .replace(/(-\d{2})\d+?$/, '$1');
  };

  const autorizaAvaliacao = form.watch('autoriza_avaliacao');

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <p className="text-muted-foreground">Carregando dados do estudante...</p>
      </div>
    );
  }

  if (isMinor && !studentData.responsible) {
    return (
      <Alert variant="destructive">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          Este estudante é menor de 18 anos, mas não possui responsável cadastrado.
          É necessário cadastrar um responsável antes de prosseguir com o PAEE.
          <br />
          <br />
          Por favor, acesse a página de Usuários e vincule um responsável a este estudante.
        </AlertDescription>
      </Alert>
    );
  }

  // Modo de visualização quando já autorizado
  if (viewMode) {
    return (
      <div className="space-y-6">
        <Alert>
          <InfoIcon className="h-4 w-4" />
          <AlertDescription>
            A autorização já foi confirmada anteriormente.
          </AlertDescription>
        </Alert>

        <div className="bg-muted/50 p-6 rounded-lg space-y-4">
          <h3 className="font-semibold text-lg">Dados da Autorização Confirmada</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Nome do autorizador</p>
              <p className="font-medium">{data.nome_autorizador}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">CPF</p>
              <p className="font-medium">{data.cpf_autorizador}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Grau de parentesco</p>
              <p className="font-medium">{data.grau_parentesco}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Data da autorização</p>
              <p className="font-medium">{new Date(data.data_autorizacao).toLocaleDateString('pt-BR')}</p>
            </div>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Assinatura</p>
            <p className="font-medium italic">{data.assinatura}</p>
          </div>
        </div>

        <div className="flex justify-end">
          <Button 
            variant="outline" 
            onClick={() => setViewMode(false)}
          >
            Editar Autorização
          </Button>
        </div>
      </div>
    );
  }

  return (
    <Form {...form}>
      <div className="space-y-6">
        <Alert>
          <InfoIcon className="h-4 w-4" />
          <AlertDescription>
            {isMinor ? (
              <>
                <strong>{studentData?.name}</strong> é menor de 18 anos. 
                A autorização deve ser fornecida pelo responsável <strong>{studentData?.responsible?.name}</strong>.
              </>
            ) : (
              <>
                <strong>{studentData?.name}</strong> é maior de 18 anos e pode autorizar sua própria avaliação.
              </>
            )}
          </AlertDescription>
        </Alert>

        <FormField
          control={form.control}
          name="autoriza_avaliacao"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                {isMinor ? 'O responsável autoriza a coleta de dados para criação do PAEE/PEI?' : 'Você autoriza a coleta de dados para criação do PAEE/PEI?'} *
              </FormLabel>
              <FormControl>
                <RadioGroup value={field.value} onValueChange={field.onChange}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="sim" id="sim" />
                    <Label htmlFor="sim" className="font-normal cursor-pointer">Sim</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="nao" id="nao" />
                    <Label htmlFor="nao" className="font-normal cursor-pointer">Não</Label>
                  </div>
                </RadioGroup>
              </FormControl>
            </FormItem>
          )}
        />

        {autorizaAvaliacao === 'nao' && (
          <>
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <strong>Atenção:</strong> Ao negar a autorização, este PAEE será encerrado
                e não poderá prosseguir com os módulos seguintes.
              </AlertDescription>
            </Alert>
            <div className="flex justify-end pt-4">
              <Button
                variant="destructive"
                onClick={async () => {
                  try {
                    await onSave(form.getValues());
                    
                    const { error } = await supabase
                      .from('paees')
                      .update({ 
                        status: 'Não autorizado',
                        updated_at: new Date().toISOString()
                      })
                      .eq('id', paeeId);

                    if (error) throw error;

                    toast({
                      variant: "destructive",
                      title: "PAEE encerrado",
                      description: "O PAEE foi encerrado porque a autorização foi negada."
                    });

                    setTimeout(() => navigate('/peis'), 2000);
                  } catch (error: any) {
                    toast({
                      variant: "destructive",
                      title: "Erro ao encerrar PAEE",
                      description: error.message
                    });
                  }
                }}
              >
                Salvar e Encerrar PAEE
              </Button>
            </div>
          </>
        )}

        {autorizaAvaliacao === 'sim' && (
          <div className="space-y-4 pt-4 border-t">
            <h3 className="font-semibold">Dados da Autorização</h3>

            <FormField
              control={form.control}
              name="nome_autorizador"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome completo do autorizador *</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Digite o nome completo" value={authorizerName} disabled />
                  </FormControl>
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="cpf_autorizador"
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
                name="grau_parentesco"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Grau de parentesco *</FormLabel>
                    <FormControl>
                      <Input {...field} disabled />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="data_autorizacao"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Data da autorização *</FormLabel>
                  <FormControl>
                    <Input {...field} type="date" />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="assinatura"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Assinatura digital (nome completo) *</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Digite o nome completo como assinatura" />
                  </FormControl>
                </FormItem>
              )}
            />

            <div className="flex justify-end pt-4">
              <Button
                onClick={async () => {
                  const formData = form.getValues();
                  
                  if (!formData.data_autorizacao || !formData.assinatura) {
                    toast({
                      variant: "destructive",
                      title: "Campos obrigatórios",
                      description: "Preencha a data e a assinatura para confirmar a autorização."
                    });
                    return;
                  }
                  
                  // Validar se a assinatura corresponde ao nome (com 80% de similaridade)
                  const calcularSimilaridade = (str1: string, str2: string): number => {
                    const s1 = str1.toLowerCase().trim();
                    const s2 = str2.toLowerCase().trim();
                    
                    if (s1 === s2) return 100;
                    
                    const longer = s1.length > s2.length ? s1 : s2;
                    const shorter = s1.length > s2.length ? s2 : s1;
                    
                    if (longer.length === 0) return 100;
                    
                    const editDistance = [...longer].reduce((acc, char, i) => 
                      acc + (char !== shorter[i] ? 1 : 0), 0
                    );
                    
                    return ((longer.length - editDistance) / longer.length) * 100;
                  };
                  
                  const nomeNormalizado = formData.nome_autorizador.trim();
                  const assinaturaNormalizada = formData.assinatura.trim();
                  const similaridade = calcularSimilaridade(nomeNormalizado, assinaturaNormalizada);
                  
                  if (similaridade < 80) {
                    toast({
                      variant: "destructive",
                      title: "Assinatura inválida",
                      description: "A assinatura digital deve corresponder ao nome do autorizador."
                    });
                    return;
                  }
                  
                  // Validar CPF
                  if (!validateCPF(formData.cpf_autorizador)) {
                    toast({
                      variant: "destructive",
                      title: "CPF inválido",
                      description: "Por favor, verifique o CPF informado."
                    });
                    return;
                  }
                  
                  // Salvar com completed: true
                  console.log('Módulo 2 - Confirmando autorização, salvando com completed: true');
                  await onSave(formData, true);
                  
                  // Garantir explicitamente que está marcado como completed no banco
                  console.log('Módulo 2 - Atualizando banco para completed: true');
                  const { error: updateError } = await supabase
                    .from('paee_modules')
                    .update({ completed: true })
                    .eq('paee_id', paeeId)
                    .eq('module_number', 2);
                  
                  if (updateError) {
                    console.error('Erro ao marcar módulo 2 como completo:', updateError);
                  } else {
                    console.log('Módulo 2 - Confirmação salva com completed: true');
                  }
                  
                  // Atualizar status do PAEE para "Autorizado"
                  await supabase
                    .from('paees')
                    .update({ status: 'Autorizado' })
                    .eq('id', paeeId);
                  
                  // Aguardar o banco atualizar antes de ativar viewMode
                  setTimeout(() => {
                    setViewMode(true);
                  }, 300);
                  
                  toast({
                    title: "Autorização confirmada",
                    description: "Os módulos 3 a 6 foram liberados para preenchimento."
                  });
                }}
              >
                Confirmar Autorização
              </Button>
            </div>
          </div>
        )}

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
