import React, { useEffect, useState, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { Form, FormControl, FormField, FormItem, FormLabel } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { InfoIcon, AlertTriangle, CheckCircle, AlertCircle, XCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { validateCPF } from '@/components/users/userUtils';
import { useAuthorizationHistory } from '@/hooks/useAuthorizationHistory';
import { useAuthorizationRequests } from '@/hooks/useAuthorizationRequests';
import { AuthorizationTimeline } from './AuthorizationTimeline';
import { ReauthorizationAlert } from './ReauthorizationAlert';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { getCurrentDateBR, isValidAuthorizationDate, formatDateTimeBR, formatDateBR } from '@/lib/dateUtils';
import { DateInputBR } from '@/components/ui/date-input-br';
import { useQueryClient } from '@tanstack/react-query';
import { deleteAuthorizationNotifications } from '@/utils/notificationCleanup';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface Module2FormProps {
  data: any;
  onSave: (data: any, completed?: boolean) => void;
  paeeId: string;
}

export const Module2Form: React.FC<Module2FormProps> = ({ data, onSave, paeeId }) => {
  const [studentData, setStudentData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState<'creator' | 'authorizer' | null>(null);
  const [paeeData, setPaeeData] = useState<any>(null);
  const { toast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  
  const {
    history,
    requiresReauth,
    currentAge,
    studentBirthDate,
    loading: historyLoading,
    fetchHistory,
    checkMajorityTransition,
    addAuthorization,
  } = useAuthorizationHistory(paeeId);
  
  const {
    activeRequest,
    loading: requestLoading,
    sendRequest,
    cancelRequest,
    respondRequest,
    confirmResponse,
    reforwardAuthorization,
    refreshRequest,
  } = useAuthorizationRequests(paeeId);
  
  const form = useForm({
    defaultValues: data || {
      autoriza_avaliacao: '',
      nome_autorizador: '',
      cpf_autorizador: '',
      grau_parentesco: '',
      data_autorizacao: '',
      assinatura: '',
      notes: ''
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

  React.useEffect(() => {
    const checkUserRole = async () => {
      try {
        console.log('[Auth] ===== CHECK USER ROLE =====');
        console.log('[Auth] PAEE ID:', paeeId);
        
        const { data: { user } } = await supabase.auth.getUser();
        if (!user?.email) return;

        console.log('[Auth] User email:', user.email);

        const { data: userData } = await supabase
          .from('users')
          .select('id')
          .eq('email', user.email)
          .single();

        if (!userData) return;

        console.log('[Auth] User data:', userData);

        const { data: fetchedPaeeData } = await supabase
          .from('paees')
          .select(`
            created_by,
            student_id,
            authorization_status,
            requires_reauthorization,
            student:users!paees_student_id_fkey(
              id, 
              responsible_id,
              name,
              birth_date
            )
          `)
          .eq('id', paeeId)
          .single();

        if (!fetchedPaeeData) return;

        console.log('[Auth] PAEE Data fetched:', fetchedPaeeData);
        console.log('[Auth] Student responsible_id:', fetchedPaeeData?.student?.responsible_id);

        setPaeeData(fetchedPaeeData);

        const studentData = fetchedPaeeData.student;
        const responsibleId = studentData?.responsible_id;

        console.log('[Auth] User ID:', userData.id);
        console.log('[Auth] Responsible ID from student:', responsibleId);

        // Determine user role
        if (userData.id === fetchedPaeeData.student_id) {
          console.log('[Auth] User is STUDENT');
          setUserRole('authorizer');
        } else if (responsibleId && userData.id === responsibleId) {
          console.log('[Auth] User is RESPONSIBLE');
          setUserRole('authorizer');
        } else {
          console.log('[Auth] User is CREATOR');
          setUserRole('creator');
        }
        
        console.log('[Auth] User role determined:', userRole);
        console.log('[Auth] ==============================');
      } catch (error) {
        console.error('Erro ao verificar papel do usuário:', error);
      } finally {
        setLoading(false);
      }
    };

    checkUserRole();
  }, [paeeId]);

  // Realtime listener para atualizar automaticamente
  useEffect(() => {
    const channel = supabase
      .channel(`paee-auth-${paeeId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'paee_authorization_requests',
          filter: `paee_id=eq.${paeeId}`
        },
        (payload) => {
          console.log('[Realtime] Authorization request changed:', payload);
          refreshRequest();
          refreshPaeeData();
          fetchHistory(); // Atualizar histórico também
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'paee_authorization_history',
          filter: `paee_id=eq.${paeeId}`
        },
        (payload) => {
          console.log('[Realtime] Authorization history changed:', payload);
          fetchHistory(); // Atualizar histórico quando houver mudanças
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [paeeId, fetchHistory]);

  // FASE 3: Função para recarregar paeeData após negar/autorizar
  const refreshPaeeData = async () => {
    try {
      const { data: updatedData } = await supabase
        .from('paees')
        .select(`
          created_by,
          student_id,
          authorization_status,
          requires_reauthorization,
          student:users!paees_student_id_fkey(id, responsible_id, name, birth_date)
        `)
        .eq('id', paeeId)
        .single();
      
      if (updatedData) {
        console.log('[Auth] PAEE data refreshed:', updatedData);
        setPaeeData(updatedData);
      }
    } catch (error) {
      console.error('[Auth] Erro ao recarregar PAEE data:', error);
    }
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
        const isMinor = age < 18;

        // Se for menor e tiver responsável, buscar os dados do responsável
        if (isMinor && student?.responsible_id) {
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

        // Preencher formulário com dados existentes
        if (data) {
          const responsibleName = student?.responsible?.name || '';
          form.reset({
            ...data,
            nome_autorizador: data.nome_autorizador || responsibleName
          });
        }
      } catch (error: any) {
        toast({
          variant: "destructive",
          title: "Erro ao carregar dados",
          description: error.message,
        });
      } finally {
        setLoading(false);
      }
    };

    fetchStudentData();
  }, [paeeId]);

  // FASE 4 & 5: Debounced auto-save com melhorias
  const debouncedSave = useCallback(
    (() => {
      let timeoutId: NodeJS.Timeout;
      return (value: any) => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
          // Não salvar se for página de autorização standalone
          if (window.location.pathname.includes('/paee-authorization/')) {
            return;
          }
          onSave(value, false);
        }, 1000);
      };
    })(),
    [onSave]
  );

  useEffect(() => {
    const subscription = form.watch((value, { name }) => {
      // Ignorar mudanças durante autorização
      if (form.getValues('autoriza_avaliacao') === 'sim') {
        return;
      }
      debouncedSave(value);
    });
    return () => {
      subscription.unsubscribe();
    };
  }, [form, debouncedSave]);

  // CORREÇÃO 2: Auto-preencher nome e data ao fazer qualquer escolha (Autorizo ou Não autorizo)
  useEffect(() => {
    const subscription = form.watch((value, { name }) => {
      if (name === 'autoriza_avaliacao' && value.autoriza_avaliacao) {
        const isMinor = currentAge !== null && currentAge < 18;
        const autoFillName = isMinor 
          ? (studentData?.responsible?.name || '')
          : (studentData?.name || '');
        
        // Auto-preencher nome apenas se estiver vazio
        if (!form.getValues('nome_autorizador')) {
          form.setValue('nome_autorizador', autoFillName);
        }
        
        // CORREÇÃO 2: Auto-preencher data com a data atual no timezone brasileiro (sempre)
        form.setValue('data_autorizacao', getCurrentDateBR());
      }
    });
    return () => subscription.unsubscribe();
  }, [form, currentAge, studentData]);

  const formatCPF = (cpf: string): string => {
    const cleaned = cpf.replace(/\D/g, '');
    const match = cleaned.match(/^(\d{3})(\d{3})(\d{3})(\d{2})$/);
    if (match) {
      return `${match[1]}.${match[2]}.${match[3]}-${match[4]}`;
    }
    return cpf;
  };

  if (loading || historyLoading || requestLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Carregando...</p>
        </div>
      </div>
    );
  }

  const isMinor = currentAge !== null && currentAge < 18;
  const hasNoResponsible = isMinor && !studentData?.responsible_id;
  const currentAuthorization = history.find(h => h.authorized);

  return (
    <div className="space-y-6">
      {/* Informações do estudante */}
      <Card className="p-4 bg-muted/50">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h3 className="font-semibold">Estudante: {studentData?.name}</h3>
            <p className="text-sm text-muted-foreground">Matrícula: {studentData?.identifier}</p>
          </div>
          {currentAge !== null && (
            <Badge variant={isMinor ? "secondary" : "default"}>
              {currentAge} anos {isMinor ? '(Menor de idade)' : '(Maior de idade)'}
            </Badge>
          )}
        </div>
      </Card>

      {/* Alert de estudante menor sem responsável */}
      {hasNoResponsible && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <strong>Atenção!</strong> Este estudante é menor de 18 anos e não possui responsável cadastrado.
            É necessário vincular um responsável antes de prosseguir com a autorização.
          </AlertDescription>
        </Alert>
      )}



      {/* Interface para creator (Admin/CLAI) */}
      {userRole === 'creator' && (
        <>
          {/* CASO 1: DRAFT - Primeira solicitação */}
          {paeeData?.authorization_status === 'draft' && (
            <Alert className="border-blue-200 bg-blue-50">
              <InfoIcon className="h-4 w-4 text-blue-600" />
              <AlertDescription>
                <strong>Pronto para solicitar autorização?</strong>
                <br />
                Após clicar no botão abaixo, {isMinor ? 'o responsável' : 'o estudante'} receberá 
                uma notificação para autorizar o PAEE.
                <Button 
                  className="mt-3 w-full"
                  onClick={async () => {
                    const success = await sendRequest();
                    if (success) {
                      toast({
                        title: "✅ Solicitação Enviada",
                        description: isMinor 
                          ? "O responsável receberá uma notificação em breve" 
                          : "Você receberá uma notificação em breve",
                        duration: 5000
                      });
                      await refreshPaeeData();
                    }
                  }}
                >
                  Solicitar Autorização
                </Button>
              </AlertDescription>
            </Alert>
          )}

          {/* CASO 2: PENDING_AUTHORIZATION - Aguardando resposta */}
          {paeeData?.authorization_status === 'pending_authorization' && (
            <Alert className="border-amber-200 bg-amber-50">
              <AlertCircle className="h-4 w-4 text-amber-600" />
              <AlertDescription>
                <strong>Aguardando autorização...</strong>
                <br />
                {isMinor 
                  ? 'O responsável do estudante foi notificado e está analisando a solicitação.'
                  : 'O estudante foi notificado e está analisando a solicitação.'}
                <br />
                <span className="text-xs text-muted-foreground mt-2 block">
                  Você será notificado assim que houver uma resposta.
                </span>
                
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="mt-3 w-full"
                  onClick={async () => {
                    if (activeRequest?.id) {
                      const success = await cancelRequest(activeRequest.id, 'admin');
                      if (success) {
                        await refreshPaeeData();
                      }
                    }
                  }}
                >
                  Cancelar Solicitação
                </Button>
              </AlertDescription>
            </Alert>
          )}

          {/* CASO 3: AUTHORIZATION_DRAFT - Responsável respondeu, aguardando confirmação */}
          {paeeData?.authorization_status === 'authorization_draft' && activeRequest && (
            <Alert className="border-purple-200 bg-purple-50">
              <InfoIcon className="h-4 w-4 text-purple-600" />
              <AlertDescription>
                <strong>Resposta Recebida - Aguardando Confirmação</strong>
                <br />
                {isMinor ? 'O responsável' : 'O estudante'} respondeu: <strong>"{activeRequest.response}"</strong>
                <br />
                <div className="mt-3 p-3 bg-white rounded-md border">
                  <p className="text-sm"><strong>Nome:</strong> {activeRequest.response_data?.nome_autorizador}</p>
                  <p className="text-sm"><strong>CPF:</strong> {activeRequest.response_data?.cpf_autorizador}</p>
                  <p className="text-sm"><strong>Data da Autorização:</strong> {activeRequest.response_data?.data_autorizacao ? formatDateBR(activeRequest.response_data.data_autorizacao) : 'N/A'}</p>
                  <p className="text-sm"><strong>Enviado em:</strong> {activeRequest.responded_at ? formatDateTimeBR(activeRequest.responded_at) : 'N/A'}</p>
                  <p className="text-sm"><strong>Assinatura:</strong> {activeRequest.response_data?.assinatura}</p>
                  {activeRequest.response_data?.notes && (
                    <p className="text-sm mt-2"><strong>Observações:</strong> {activeRequest.response_data.notes}</p>
                  )}
                </div>
                
                <div className="flex gap-2 mt-3">
                  {activeRequest.response === 'Autorizo' && (
                    <Button 
                      className="flex-1"
                      onClick={async () => {
                        const success = await confirmResponse(activeRequest.id, 'follow');
                        if (success) {
                          await refreshPaeeData();
                          await fetchHistory(); // CORREÇÃO 3: Force history refresh
                          toast({
                            title: "PAEE Autorizado",
                            description: "Módulos 3-6 liberados!"
                          });
                        }
                      }}
                    >
                      SEGUIR (Liberar Módulos 3-6)
                    </Button>
                  )}
                  
                  {activeRequest.response === 'Não autorizo' && (
                    <Button 
                      variant="outline"
                      className="flex-1"
                      onClick={async () => {
                        const success = await confirmResponse(activeRequest.id, 'conclude');
                        if (success) {
                          await refreshPaeeData();
                          await fetchHistory(); // CORREÇÃO 3: Force history refresh
                          toast({
                            title: "PAEE Não Autorizado",
                            description: "Você pode reencaminhar a solicitação quando necessário."
                          });
                        }
                      }}
                    >
                      CONCLUIR (Não liberar módulos)
                    </Button>
                  )}
                </div>
              </AlertDescription>
            </Alert>
          )}

          {/* CASO 4: DENIED - Pode reencaminhar */}
          {paeeData?.authorization_status === 'denied' && (
            <Alert variant="destructive">
              <XCircle className="h-4 w-4" />
              <AlertDescription>
                <strong>Autorização Negada</strong>
                <br />
                A solicitação foi negada. Você pode reencaminhar quando necessário.
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="mt-2 w-full"
                  onClick={async () => {
                    const success = await reforwardAuthorization();
                    if (success) {
                      await refreshPaeeData();
                    }
                  }}
                >
                  Reencaminhar Autorização
                </Button>
              </AlertDescription>
            </Alert>
          )}

          {/* CASO 5: AUTHORIZED - Sucesso! */}
          {paeeData?.authorization_status === 'authorized' && (
            <Alert className="border-green-200 bg-green-50">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription>
                <strong>Autorização Concedida!</strong>
                <br />
                O PAEE foi autorizado. Módulos 3-6 estão liberados.
                
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="mt-3 w-full"
                  onClick={async () => {
                    const success = await reforwardAuthorization();
                    if (success) {
                      await refreshPaeeData();
                      toast({
                        title: "Reautorização Solicitada",
                        description: "Uma nova solicitação foi enviada."
                      });
                    }
                  }}
                >
                  Reencaminhar Autorização (se necessário)
                </Button>
              </AlertDescription>
            </Alert>
          )}

          {/* CASO 6: DEACTIVATED - PAEE desativado */}
          {paeeData?.authorization_status === 'deactivated' && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <strong>PAEE Desativado</strong>
                <br />
                Este PAEE foi desativado após reautorização negada.
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="mt-2 w-full"
                  onClick={async () => {
                    const success = await reforwardAuthorization();
                    if (success) {
                      await refreshPaeeData();
                      toast({
                        title: "Reativação Solicitada",
                        description: "Uma nova solicitação foi enviada."
                      });
                    }
                  }}
                >
                  Reativar PAEE
                </Button>
              </AlertDescription>
            </Alert>
          )}
        </>
      )}

      {/* Interface para authorizer (Responsável/Estudante) */}
      {userRole === 'authorizer' && !hasNoResponsible && (
        <div className="space-y-6">
          {/* CASO A: Sem solicitação ativa OU solicitação cancelada */}
          {(!activeRequest || activeRequest?.status === 'cancelled_by_admin' || activeRequest?.status === 'cancelled_by_authorizer') && paeeData?.authorization_status !== 'authorized' && (
            <Alert className="border-amber-200 bg-amber-50">
              <AlertCircle className="h-4 w-4 text-amber-600" />
              <AlertDescription>
                <strong>Solicitação Cancelada</strong>
                <br />
                {activeRequest?.status?.includes('cancelled') 
                  ? 'A solicitação anterior foi cancelada. Clique abaixo para criar uma nova solicitação e habilitar o formulário de autorização.'
                  : 'Você será notificado quando houver uma solicitação de autorização.'
                }
                {activeRequest?.status?.includes('cancelled') && (
                  <Button 
                    className="mt-3 w-full"
                    onClick={async () => {
                      const success = await sendRequest();
                      if (success) {
                        await refreshPaeeData();
                        await refreshRequest();
                        toast({
                          title: "Nova Solicitação Criada",
                          description: "Agora você pode preencher o formulário de autorização"
                        });
                      }
                    }}
                  >
                    Criar Nova Solicitação
                  </Button>
                )}
              </AlertDescription>
            </Alert>
          )}

          {/* CASO B: Solicitação PENDING - Formulário de Resposta */}
          {activeRequest?.status === 'pending_authorization' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-2">
                  Autorização de Avaliação
                </h3>
                <p className="text-sm text-muted-foreground">
                  {isMinor 
                    ? 'Como o estudante é menor de 18 anos, a autorização deve ser dada pelo responsável legal.'
                    : 'Como maior de idade, o próprio estudante pode autorizar a avaliação.'
                  }
                </p>
              </div>

              <Form {...form}>
                <div className="space-y-4">
                  <Alert>
                    <InfoIcon className="h-4 w-4" />
                    <AlertDescription className="text-sm">
                      {isMinor ? (
                        <>
                          <strong>Autorização do Responsável:</strong> É necessária a autorização do responsável legal 
                          para dar continuidade à elaboração do Plano de Atendimento Educacional Especializado (PAEE).
                        </>
                      ) : (
                        <>
                          <strong>Autorização do Estudante:</strong> Como você é maior de idade, pode autorizar 
                          pessoalmente a elaboração do seu Plano de Atendimento Educacional Especializado (PAEE).
                        </>
                      )}
                    </AlertDescription>
                  </Alert>

                  {/* Pergunta de autorização */}
                  <FormField
                    control={form.control}
                    name="autoriza_avaliacao"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-base font-semibold">
                          {isMinor 
                            ? 'O responsável autoriza a avaliação e elaboração do PAEE?' 
                            : 'Você autoriza a avaliação e elaboração do PAEE?'
                          }
                        </FormLabel>
                        <FormControl>
                          <RadioGroup
                            value={field.value}
                            onValueChange={field.onChange}
                            className="flex flex-col space-y-2"
                          >
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="Autorizo" id="autoriza-sim" />
                              <Label htmlFor="autoriza-sim">Autorizo</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="Não autorizo" id="autoriza-nao" />
                              <Label htmlFor="autoriza-nao">Não autorizo</Label>
                            </div>
                          </RadioGroup>
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  {/* CORREÇÃO 1: Campos obrigatórios para ambas as opções */}
                  {form.watch('autoriza_avaliacao') && (
                    <>
                      <FormField
                        control={form.control}
                        name="nome_autorizador"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Nome Completo do Autorizador *</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder={isMinor ? "Nome do responsável" : "Seu nome completo"} />
                            </FormControl>
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="cpf_autorizador"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>CPF do Autorizador *</FormLabel>
                            <FormControl>
                              <Input 
                                {...field} 
                                placeholder="000.000.000-00"
                                onChange={(e) => {
                                  const formatted = formatCPF(e.target.value);
                                  field.onChange(formatted);
                                }}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />

                      {isMinor && (
                        <FormField
                          control={form.control}
                          name="grau_parentesco"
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
                                  <SelectItem value="Pai">Pai</SelectItem>
                                  <SelectItem value="Mãe">Mãe</SelectItem>
                                  <SelectItem value="Avô">Avô</SelectItem>
                                  <SelectItem value="Avó">Avó</SelectItem>
                                  <SelectItem value="Tutor Legal">Tutor Legal</SelectItem>
                                  <SelectItem value="Outro">Outro</SelectItem>
                                </SelectContent>
                              </Select>
                            </FormItem>
                          )}
                        />
                      )}

                      <FormField
                        control={form.control}
                        name="data_autorizacao"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Data da Autorização *</FormLabel>
                            <FormControl>
                              <DateInputBR 
                                {...field} 
                                readOnly 
                                className="bg-muted"
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="assinatura"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Assinatura Digital *</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="Digite seu nome completo como assinatura" />
                            </FormControl>
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="notes"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Observações (opcional)</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="Observações adicionais" />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </>
                  )}

                  {/* Botões de Ação */}
                  <div className="flex gap-2 mt-4">
                    <Button 
                      type="button"
                      className="flex-1"
                      onClick={async () => {
                        const formValues = form.getValues();
                        
                        // Validações
                        if (!formValues.autoriza_avaliacao) {
                          toast({
                            variant: "destructive",
                            title: "Selecione uma opção",
                            description: "Por favor, escolha Autorizo ou Não autorizo"
                          });
                          return;
                        }

                        // CORREÇÃO 1: Validar campos obrigatórios para AMBAS as opções (Autorizo e Não autorizo)
                        if (!formValues.nome_autorizador?.trim()) {
                          toast({ variant: "destructive", title: "Nome obrigatório", description: "Por favor, preencha o nome do autorizador" });
                          return;
                        }
                        if (!validateCPF(formValues.cpf_autorizador)) {
                          toast({ variant: "destructive", title: "CPF inválido", description: "Por favor, insira um CPF válido" });
                          return;
                        }
                        if (!formValues.assinatura?.trim()) {
                          toast({ variant: "destructive", title: "Assinatura obrigatória", description: "Por favor, assine digitalmente" });
                          return;
                        }
                        if (!isValidAuthorizationDate(formValues.data_autorizacao)) {
                          toast({ variant: "destructive", title: "Data inválida", description: "Por favor, selecione uma data válida" });
                          return;
                        }

                        const success = await respondRequest(
                          activeRequest.id,
                          formValues.autoriza_avaliacao,
                          formValues
                        );

                        if (success) {
                          await refreshPaeeData();
                          await refreshRequest();
                        }
                      }}
                    >
                      Enviar Resposta
                    </Button>
                  </div>
                </div>
              </Form>
            </div>
          )}

          {/* CASO C: AUTHORIZATION_DRAFT - Responsável pode cancelar sua própria resposta */}
          {activeRequest?.status === 'authorization_draft' && (
            <Alert className="border-purple-200 bg-purple-50">
              <InfoIcon className="h-4 w-4 text-purple-600" />
              <AlertDescription>
                <strong>Sua Resposta Foi Enviada</strong>
                <br />
                Você respondeu: <strong>"{activeRequest.response}"</strong>
                <br />
                Aguardando confirmação do administrador.
                
                <div className="mt-3 p-3 bg-white rounded-md border">
                  <p className="text-sm"><strong>Nome:</strong> {activeRequest.response_data?.nome_autorizador}</p>
                  <p className="text-sm"><strong>Data:</strong> {activeRequest.responded_at ? formatDateTimeBR(activeRequest.responded_at) : 'N/A'}</p>
                </div>

                <div className="flex gap-2 mt-3">
                  <Button 
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={async () => {
                      const success = await cancelRequest(activeRequest.id, 'authorizer');
                      if (success) {
                        form.reset();
                        await refreshPaeeData();
                        await refreshRequest();
                        toast({
                          title: "Resposta Cancelada",
                          description: "Você pode enviar uma nova resposta."
                        });
                      }
                    }}
                  >
                    Cancelar Minha Resposta
                  </Button>
                </div>
              </AlertDescription>
            </Alert>
          )}

          {/* CASO D: AUTHORIZED - Mostrar confirmação */}
          {paeeData?.authorization_status === 'authorized' && (
            <Alert className="border-green-200 bg-green-50">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription>
                <strong>Autorização Confirmada!</strong>
                <br />
                O PAEE foi autorizado com sucesso.
              </AlertDescription>
            </Alert>
          )}
        </div>
      )}

      {/* Histórico de Autorizações - MOVIDO PARA BAIXO */}
      {history.length > 0 && (
        <>
          <Separator className="my-8" />
          <AuthorizationTimeline history={history} currentAge={currentAge} />
        </>
      )}

    </div>
  );
};
