import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { InfoIcon, ShieldAlert, CheckCircle, XCircle } from 'lucide-react';
import { Module2Form } from '@/components/peis/modules/paee/Module2Form';
import { usePAEEData } from '@/hooks/usePAEEData';

const PAEEAuthorization: React.FC = () => {
  const { paee_id } = useParams<{ paee_id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { paeeData, loading: paeeLoading, error: paeeError } = usePAEEData(paee_id!);
  const [authStatus, setAuthStatus] = useState<string | null>(null);
  const [loadingStatus, setLoadingStatus] = useState(true);

  useEffect(() => {
    const checkAuthorizationStatus = async () => {
      if (!paee_id) return;
      
      try {
        const { data, error } = await supabase
          .from('paees')
          .select('authorization_status')
          .eq('id', paee_id)
          .maybeSingle();

        if (error) {
          console.error('Erro ao verificar status:', error);
          return;
        }

        setAuthStatus(data?.authorization_status || 'pending');
      } catch (err) {
        console.error('Erro:', err);
      } finally {
        setLoadingStatus(false);
      }
    };

    checkAuthorizationStatus();
  }, [paee_id]);

  const handleSaveAuthorization = async (data: any, completed?: boolean) => {
    try {
      const { error } = await supabase
        .from('paee_modules')
        .upsert({
          paee_id: paee_id,
          module_number: 2,
          module_data: data,
          completed: completed || false
        }, {
          onConflict: 'paee_id,module_number'
        });

      if (error) throw error;

      if (completed) {
        toast({
          title: 'Autorização concluída',
          description: 'Sua decisão foi registrada com sucesso.'
        });
        
        setTimeout(() => {
          navigate('/dashboard');
        }, 2000);
      }
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Erro ao salvar autorização',
        description: error.message
      });
    }
  };

  if (paeeLoading || loadingStatus) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Carregando...</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (paeeError || !paeeData) {
    return (
      <MainLayout>
        <Alert variant="destructive">
          <ShieldAlert className="h-4 w-4" />
          <AlertDescription>
            {paeeError || 'PAEE não encontrado'}
          </AlertDescription>
        </Alert>
      </MainLayout>
    );
  }

  if (authStatus === 'authorized') {
    return (
      <MainLayout>
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-6 w-6 text-green-600" />
              <CardTitle>Autorização já concedida</CardTitle>
            </div>
            <CardDescription>
              Este PAEE já foi autorizado anteriormente.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => navigate('/dashboard')}>
              Voltar ao Dashboard
            </Button>
          </CardContent>
        </Card>
      </MainLayout>
    );
  }

  if (authStatus === 'pending_authorization' || authStatus === 'authorization_draft') {
    return (
      <MainLayout>
        <div className="space-y-4 sm:space-y-6 py-6">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight">Autorização PAEE/PEI</h1>
            <p className="text-sm sm:text-base text-muted-foreground">
              Estudante: {paeeData.student_name} | Grupo: {paeeData.group_name}
            </p>
          </div>

          {authStatus === 'authorization_draft' ? (
            <Alert className="border-blue-200 bg-blue-50 dark:bg-blue-950 dark:border-blue-800">
              <InfoIcon className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              <AlertDescription>
                Sua resposta foi enviada e está aguardando confirmação do administrador. 
                Você pode revisar ou modificar sua decisão através do formulário abaixo.
              </AlertDescription>
            </Alert>
          ) : (
            <Alert className="border-amber-200 bg-amber-50 dark:bg-amber-950 dark:border-amber-800">
              <InfoIcon className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              <AlertDescription>
                A solicitação foi cancelada. Você pode enviar uma nova resposta usando o formulário abaixo.
              </AlertDescription>
            </Alert>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Módulo 2 - Autorização para Avaliação</CardTitle>
              <CardDescription>
                {authStatus === 'authorization_draft' 
                  ? 'Revise ou modifique sua resposta antes da confirmação final'
                  : 'Complete o formulário para enviar sua decisão de autorização'
                }
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Module2Form 
                data={{}}
                onSave={handleSaveAuthorization}
                paeeId={paee_id!}
              />
            </CardContent>
          </Card>
        </div>
      </MainLayout>
    );
  }

  if (authStatus === 'denied') {
    return (
      <MainLayout>
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <XCircle className="h-6 w-6 text-destructive" />
              <CardTitle>Autorização Anteriormente Negada</CardTitle>
            </div>
            <CardDescription>
              A autorização deste PAEE foi negada. Se mudou de ideia, você pode autorizar agora.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert variant="destructive">
              <XCircle className="h-4 w-4" />
              <AlertDescription>
                <strong>Última decisão:</strong> Negação registrada no sistema
              </AlertDescription>
            </Alert>

            <div className="space-y-2">
              <Button 
                onClick={async () => {
                  try {
                    // Resetar status para pending
                    const { error } = await supabase
                      .from('paees')
                      .update({
                        authorization_status: 'pending',
                        requires_reauthorization: false,
                        last_authorization_change: new Date().toISOString()
                      })
                      .eq('id', paee_id);
                    
                    if (error) throw error;

                    toast({
                      title: 'Status resetado',
                      description: 'Você pode agora autorizar o PAEE.'
                    });

                    // Recarregar página
                    window.location.reload();
                  } catch (error: any) {
                    toast({
                      variant: 'destructive',
                      title: 'Erro ao resetar status',
                      description: error.message
                    });
                  }
                }}
                className="w-full"
              >
                Mudar de Ideia / Autorizar Agora
              </Button>

              <Button 
                variant="outline" 
                onClick={() => navigate('/dashboard')}
                className="w-full"
              >
                Voltar ao Dashboard
              </Button>
            </div>
          </CardContent>
        </Card>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-4 sm:space-y-6 py-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight">Autorização PAEE/PEI</h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            Estudante: {paeeData.student_name} | Grupo: {paeeData.group_name}
          </p>
        </div>

        <Alert>
          <InfoIcon className="h-4 w-4" />
          <AlertDescription>
            Você precisa autorizar a avaliação e criação do PAEE/PEI para este estudante.
            Leia atentamente e registre sua decisão abaixo.
          </AlertDescription>
        </Alert>

        <Card>
          <CardHeader>
            <CardTitle>Módulo 2 - Autorização para Avaliação</CardTitle>
            <CardDescription>
              Complete o formulário abaixo para autorizar ou negar a avaliação do PAEE/PEI
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Module2Form 
              data={{}}
              onSave={handleSaveAuthorization}
              paeeId={paee_id!}
            />
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
};

export default PAEEAuthorization;
