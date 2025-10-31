import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, CheckCircle, XCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useStudentAuthorization } from '@/hooks/useStudentAuthorization';
import { supabase } from '@/integrations/supabase/client';

export const AuthorizationAlertCard: React.FC = () => {
  const navigate = useNavigate();
  const [studentId, setStudentId] = React.useState<string | null>(null);

  React.useEffect(() => {
    const fetchCurrentStudent = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from('users')
        .select('id, type')
        .eq('email', user.email)
        .single();

      if (data && (data.type === 'Estudante' || data.type === 'Responsável')) {
        setStudentId(data.id);
      }
    };

    fetchCurrentStudent();
  }, []);

  const { pendingAuthorizations, loading } = useStudentAuthorization(studentId || undefined);

  if (loading || !studentId || pendingAuthorizations.length === 0) {
    return null;
  }

  return (
    <Card className="border-amber-200 bg-amber-50 dark:bg-amber-950 dark:border-amber-800">
      <CardHeader>
        <div className="flex items-center gap-2">
          <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
          <CardTitle>Autorização Pendente</CardTitle>
        </div>
        <CardDescription>
          Você tem {pendingAuthorizations.length} {pendingAuthorizations.length === 1 ? 'autorização pendente' : 'autorizações pendentes'} para PAEE
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {pendingAuthorizations.map((paee) => (
          <div key={paee.id} className="flex items-center justify-between p-3 bg-background rounded-lg border">
            <div>
              <p className="font-medium">{paee.student?.name}</p>
              <p className="text-sm text-muted-foreground">{paee.group?.name}</p>
              {paee.requires_reauthorization && (
                <Badge variant="outline" className="mt-1">
                  <CheckCircle className="mr-1 h-3 w-3" />
                  Reautorização necessária
                </Badge>
              )}
            </div>
            <Button
              size="sm"
              onClick={() => navigate(`/paee-authorization/${paee.id}`)}
            >
              Autorizar
            </Button>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};
