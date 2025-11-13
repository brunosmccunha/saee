import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { toast } from 'sonner';
import { RefreshCw, Copy, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

interface DesynchronizedUser {
  user_id: string;
  name: string;
  email: string;
  type: string;
  identifier: string;
  created_at: string;
}

interface RecoveryResult {
  email: string;
  temp_password: string;
  success: boolean;
  error?: string;
}

interface RecoverUsersDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRecoveryComplete: () => void;
}

export const RecoverUsersDialog = ({ open, onOpenChange, onRecoveryComplete }: RecoverUsersDialogProps) => {
  const [users, setUsers] = useState<DesynchronizedUser[]>([]);
  const [selectedUserIds, setSelectedUserIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [recovering, setRecovering] = useState(false);
  const [recoveryResults, setRecoveryResults] = useState<RecoveryResult[]>([]);
  const [showResults, setShowResults] = useState(false);

  const loadDesynchronizedUsers = async () => {
    setLoading(true);
    try {
      const { supabase } = await import('@/integrations/supabase/client');
      const { data, error } = await supabase.functions.invoke('get-desynchronized-users');

      if (error) throw error;

      setUsers(data?.users || []);
      setSelectedUserIds(new Set());
      setShowResults(false);
      setRecoveryResults([]);
    } catch (error: any) {
      console.error('Erro ao carregar usuários:', error);
      toast.error('Erro ao carregar usuários dessincronizados');
    } finally {
      setLoading(false);
    }
  };

  const handleRecoverUsers = async (all: boolean = false) => {
    setRecovering(true);
    try {
      const { supabase } = await import('@/integrations/supabase/client');
      
      const payload = all 
        ? { all: true }
        : { user_ids: Array.from(selectedUserIds) };

      const { data, error } = await supabase.functions.invoke('recover-deleted-users', {
        body: payload
      });

      if (error) throw error;

      setRecoveryResults(data.results || []);
      setShowResults(true);

      const successCount = data.recovered || 0;
      const failCount = data.failed || 0;

      if (successCount > 0) {
        toast.success(`${successCount} usuário(s) recuperado(s) com sucesso!`);
        onRecoveryComplete();
      }

      if (failCount > 0) {
        toast.warning(`${failCount} usuário(s) falharam na recuperação`);
      }

      // Recarregar lista
      await loadDesynchronizedUsers();

    } catch (error: any) {
      console.error('Erro ao recuperar usuários:', error);
      toast.error('Erro ao recuperar usuários: ' + error.message);
    } finally {
      setRecovering(false);
    }
  };

  const copyAllPasswords = () => {
    const successResults = recoveryResults.filter(r => r.success);
    const text = successResults
      .map(r => `${r.email}: ${r.temp_password}`)
      .join('\n');

    navigator.clipboard.writeText(text);
    toast.success('Todas as senhas copiadas!');
  };

  const copyPassword = (email: string, password: string) => {
    navigator.clipboard.writeText(`${email}: ${password}`);
    toast.success('Senha copiada!');
  };

  const toggleUserSelection = (userId: string) => {
    const newSet = new Set(selectedUserIds);
    if (newSet.has(userId)) {
      newSet.delete(userId);
    } else {
      newSet.add(userId);
    }
    setSelectedUserIds(newSet);
  };

  const toggleAllUsers = () => {
    if (selectedUserIds.size === users.length) {
      setSelectedUserIds(new Set());
    } else {
      setSelectedUserIds(new Set(users.map(u => u.user_id)));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <RefreshCw className="h-5 w-5" />
            Recuperar Usuários Dessincronizados
          </DialogTitle>
          <DialogDescription>
            Estes usuários existem na tabela `users` mas foram deletados do `auth.users`
          </DialogDescription>
        </DialogHeader>

        {!showResults ? (
          <>
            <div className="flex gap-2 mb-4">
              <Button onClick={loadDesynchronizedUsers} disabled={loading} variant="outline">
                {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <RefreshCw className="h-4 w-4 mr-2" />}
                Atualizar Lista
              </Button>
              <Button
                onClick={() => handleRecoverUsers(true)}
                disabled={recovering || users.length === 0}
                variant="default"
              >
                {recovering ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <CheckCircle2 className="h-4 w-4 mr-2" />}
                Recuperar Todos ({users.length})
              </Button>
              <Button
                onClick={() => handleRecoverUsers(false)}
                disabled={recovering || selectedUserIds.size === 0}
                variant="secondary"
              >
                Recuperar Selecionados ({selectedUserIds.size})
              </Button>
            </div>

            {users.length === 0 && !loading && (
              <Alert>
                <CheckCircle2 className="h-4 w-4" />
                <AlertDescription>
                  Nenhum usuário dessincronizado encontrado!
                </AlertDescription>
              </Alert>
            )}

            {users.length > 0 && (
              <ScrollArea className="h-[400px]">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12">
                        <Checkbox
                          checked={selectedUserIds.size === users.length}
                          onCheckedChange={toggleAllUsers}
                        />
                      </TableHead>
                      <TableHead>Nome</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Tipo</TableHead>
                      <TableHead>Identificador</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map((user) => (
                      <TableRow key={user.user_id}>
                        <TableCell>
                          <Checkbox
                            checked={selectedUserIds.has(user.user_id)}
                            onCheckedChange={() => toggleUserSelection(user.user_id)}
                          />
                        </TableCell>
                        <TableCell className="font-medium">{user.name}</TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell>{user.type}</TableCell>
                        <TableCell>{user.identifier}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </ScrollArea>
            )}
          </>
        ) : (
          <>
            <div className="flex gap-2 mb-4">
              <Button onClick={() => setShowResults(false)} variant="outline">
                Voltar à Lista
              </Button>
              <Button onClick={copyAllPasswords} variant="default">
                <Copy className="h-4 w-4 mr-2" />
                Copiar Todas as Senhas
              </Button>
            </div>

            <ScrollArea className="h-[400px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Status</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Senha Temporária</TableHead>
                    <TableHead>Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recoveryResults.map((result, idx) => (
                    <TableRow key={idx}>
                      <TableCell>
                        {result.success ? (
                          <CheckCircle2 className="h-5 w-5 text-green-600" />
                        ) : (
                          <AlertCircle className="h-5 w-5 text-red-600" />
                        )}
                      </TableCell>
                      <TableCell className="font-medium">{result.email}</TableCell>
                      <TableCell>
                        {result.success ? (
                          <code className="text-sm bg-muted px-2 py-1 rounded">
                            {result.temp_password}
                          </code>
                        ) : (
                          <span className="text-sm text-muted-foreground">{result.error}</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {result.success && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => copyPassword(result.email, result.temp_password)}
                          >
                            <Copy className="h-4 w-4" />
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>

            <Alert>
              <AlertDescription>
                ⚠️ Distribua estas senhas temporárias aos usuários. Eles serão forçados a trocar a senha no primeiro login.
              </AlertDescription>
            </Alert>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};
