import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { InfoIcon, ShieldAlert, CheckCircle } from 'lucide-react';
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

  if (authStatus === 'denied') {
    return (
      <MainLayout>
        <Card>
          <CardHeader>
            <CardTitle>Autorização negada</CardTitle>
            <CardDescription>
              Este PAEE teve sua autorização negada anteriormente.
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

  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Autorização PAEE/PEI</h1>
          <p className="text-muted-foreground">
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
