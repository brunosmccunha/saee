import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
import { PermissionType } from '@/types/permissionGroups';

interface PermissionTestPanelProps {
  hasPermission: (permission: PermissionType) => boolean;
  isAdministracaoGeral: boolean;
}

export const PermissionTestPanel = ({ hasPermission, isAdministracaoGeral }: PermissionTestPanelProps) => {
  const [testPermission, setTestPermission] = useState('');
  const [testResult, setTestResult] = useState<{ permission: string; hasAccess: boolean; reason: string } | null>(null);

  const handleTest = () => {
    if (!testPermission.trim()) return;

    const hasAccess = hasPermission(testPermission as PermissionType);
    let reason = '';

    if (hasAccess) {
      if (isAdministracaoGeral) {
        reason = 'Acesso concedido por Override de Administração Geral';
      } else {
        reason = 'Acesso concedido por permissão específica do perfil';
      }
    } else {
      reason = 'Sem acesso - permissão não encontrada no perfil';
    }

    setTestResult({
      permission: testPermission,
      hasAccess,
      reason
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Teste de Permissões</CardTitle>
        <CardDescription>
          Digite o nome de uma permissão para verificar se você tem acesso
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Input
            placeholder="Ex: view_user, add_course, menu_dashboard"
            value={testPermission}
            onChange={(e) => setTestPermission(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleTest()}
          />
          <Button onClick={handleTest}>Testar</Button>
        </div>

        {testResult && (
          <Alert className={testResult.hasAccess ? 'border-green-500' : 'border-destructive'}>
            {testResult.hasAccess ? (
              <CheckCircle2 className="h-4 w-4 text-green-600" />
            ) : (
              <XCircle className="h-4 w-4 text-destructive" />
            )}
            <AlertDescription>
              <div className="font-medium mb-1">
                Permissão: <code className="bg-muted px-1.5 py-0.5 rounded">{testResult.permission}</code>
              </div>
              <div className="text-sm text-muted-foreground">{testResult.reason}</div>
            </AlertDescription>
          </Alert>
        )}

        <div className="text-xs text-muted-foreground space-y-1">
          <div className="font-medium">Exemplos de permissões:</div>
          <div className="grid grid-cols-2 gap-1">
            <code className="bg-muted px-1.5 py-0.5 rounded">view_user</code>
            <code className="bg-muted px-1.5 py-0.5 rounded">add_course</code>
            <code className="bg-muted px-1.5 py-0.5 rounded">edit_pei</code>
            <code className="bg-muted px-1.5 py-0.5 rounded">menu_dashboard</code>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
