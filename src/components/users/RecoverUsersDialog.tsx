import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { AlertTriangle, CheckCircle, Copy, Loader2, XCircle } from 'lucide-react';

interface DesynchronizedUser {
  user_id: string;
  name: string;
  email: string;
  type: string;
  identifier: string;
}

interface RecoveredUser {
  user_id: string;
  email: string;
  name: string;
  temp_password: string;
  success: boolean;
  error?: string;
}

interface RecoverUsersDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const RecoverUsersDialog: React.FC<RecoverUsersDialogProps> = ({ open, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [recovering, setRecovering] = useState(false);
  const [desynchronizedUsers, setDesynchronizedUsers] = useState<DesynchronizedUser[]>([]);
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [recoveredUsers, setRecoveredUsers] = useState<RecoveredUser[]>([]);
  const [showResults, setShowResults] = useState(false);
  const { toast } = useToast();

  // Buscar usuários dessincronizados ao abrir o dialog
  useEffect(() => {
    if (open) {
      fetchDesynchronizedUsers();
      setShowResults(false);
      setRecoveredUsers([]);
      setSelectedUserIds([]);
    }
  }, [open]);

  const fetchDesynchronizedUsers = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.rpc('get_desynchronized_users');
      
      if (error) throw error;
      
      setDesynchronizedUsers(data || []);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao buscar usuários",
        description: error.message
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAll = () => {
    if (selectedUserIds.length === desynchronizedUsers.length) {
      setSelectedUserIds([]);
    } else {
      setSelectedUserIds(desynchronizedUsers.map(u => u.user_id));
    }
  };

  const handleToggleUser = (userId: string) => {
    setSelectedUserIds(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const handleRecoverAll = async () => {
    if (desynchronizedUsers.length === 0) return;
    
    setRecovering(true);
    try {
      const { data, error } = await supabase.functions.invoke('recover-deleted-users', {
        body: { all: true }
      });

      if (error) throw error;

      if (!data.success) {
        throw new Error(data.error || 'Erro ao recuperar usuários');
      }

      setRecoveredUsers(data.recovered || []);
      setShowResults(true);

      const successCount = data.summary.success;
      const failedCount = data.summary.failed;

      toast({
        title: "Recuperação concluída",
        description: `${successCount} usuários recuperados com sucesso${failedCount > 0 ? `, ${failedCount} falharam` : ''}`
      });

      if (successCount > 0) {
        onSuccess();
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao recuperar usuários",
        description: error.message
      });
    } finally {
      setRecovering(false);
    }
  };

  const handleRecoverSelected = async () => {
    if (selectedUserIds.length === 0) return;

    setRecovering(true);
    try {
      const { data, error } = await supabase.functions.invoke('recover-deleted-users', {
        body: { user_ids: selectedUserIds }
      });

      if (error) throw error;

      if (!data.success) {
        throw new Error(data.error || 'Erro ao recuperar usuários');
      }

      setRecoveredUsers(data.recovered || []);
      setShowResults(true);

      const successCount = data.summary.success;
      const failedCount = data.summary.failed;

      toast({
        title: "Recuperação concluída",
        description: `${successCount} usuários recuperados com sucesso${failedCount > 0 ? `, ${failedCount} falharam` : ''}`
      });

      if (successCount > 0) {
        onSuccess();
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao recuperar usuários",
        description: error.message
      });
    } finally {
      setRecovering(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copiado!",
      description: "Senha copiada para área de transferência"
    });
  };

  const copyAllPasswords = () => {
    const successfulRecoveries = recoveredUsers.filter(u => u.success);
    const text = successfulRecoveries
      .map(u => `${u.name} (${u.email}): ${u.temp_password}`)
      .join('\n');
    
    navigator.clipboard.writeText(text);
    toast({
      title: "Copiado!",
      description: `${successfulRecoveries.length} senhas copiadas para área de transferência`
    });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle>Recuperar Usuários Dessincronizados</DialogTitle>
          <DialogDescription>
            {showResults 
              ? 'Senhas temporárias geradas. Entregue aos usuários para primeiro acesso.'
              : 'Usuários que existem na tabela users mas foram deletados de auth.users'
            }
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : showResults ? (
          // Resultados da recuperação
          <ScrollArea className="h-[400px] pr-4">
            <div className="space-y-3">
              {recoveredUsers.map((user) => (
                <Alert key={user.user_id} variant={user.success ? "default" : "destructive"}>
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3 flex-1">
                      {user.success ? (
                        <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                      ) : (
                        <XCircle className="h-5 w-5 text-destructive mt-0.5" />
                      )}
                      <div className="flex-1">
                        <div className="font-medium">{user.name}</div>
                        <div className="text-sm text-muted-foreground">{user.email}</div>
                        {user.success ? (
                          <div className="mt-2 p-2 bg-muted rounded font-mono text-sm flex items-center justify-between">
                            <span>{user.temp_password}</span>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => copyToClipboard(user.temp_password)}
                            >
                              <Copy className="h-4 w-4" />
                            </Button>
                          </div>
                        ) : (
                          <AlertDescription className="mt-1 text-sm">
                            {user.error}
                          </AlertDescription>
                        )}
                      </div>
                    </div>
                  </div>
                </Alert>
              ))}
            </div>
          </ScrollArea>
        ) : desynchronizedUsers.length === 0 ? (
          <Alert>
            <AlertDescription>
              ✅ Nenhum usuário dessincronizado encontrado. Todos os usuários estão sincronizados!
            </AlertDescription>
          </Alert>
        ) : (
          // Lista de usuários para recuperar
          <>
            <Alert variant="default" className="border-orange-500">
              <AlertTriangle className="h-4 w-4 text-orange-600" />
              <AlertDescription>
                <strong>{desynchronizedUsers.length} usuários</strong> precisam ser recuperados.
                Isso irá recriar suas contas em auth.users e gerar senhas temporárias.
              </AlertDescription>
            </Alert>

            <ScrollArea className="h-[300px] pr-4">
              <div className="space-y-2">
                <div className="flex items-center space-x-2 pb-2 border-b">
                  <Checkbox
                    checked={selectedUserIds.length === desynchronizedUsers.length}
                    onCheckedChange={handleSelectAll}
                  />
                  <label className="text-sm font-medium">
                    Selecionar todos ({desynchronizedUsers.length})
                  </label>
                </div>

                {desynchronizedUsers.map((user) => (
                  <div key={user.user_id} className="flex items-center space-x-2 py-2">
                    <Checkbox
                      checked={selectedUserIds.includes(user.user_id)}
                      onCheckedChange={() => handleToggleUser(user.user_id)}
                    />
                    <div className="flex-1">
                      <div className="font-medium">{user.name}</div>
                      <div className="text-sm text-muted-foreground">
                        {user.email} • {user.type} • {user.identifier}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </>
        )}

        <DialogFooter>
          {showResults ? (
            <>
              <Button variant="outline" onClick={onClose}>
                Fechar
              </Button>
              <Button onClick={copyAllPasswords}>
                <Copy className="h-4 w-4 mr-2" />
                Copiar Todas as Senhas
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" onClick={onClose} disabled={recovering}>
                Cancelar
              </Button>
              <Button
                onClick={handleRecoverSelected}
                disabled={recovering || selectedUserIds.length === 0}
              >
                {recovering && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Recuperar Selecionados ({selectedUserIds.length})
              </Button>
              <Button
                onClick={handleRecoverAll}
                disabled={recovering || desynchronizedUsers.length === 0}
                variant="default"
              >
                {recovering && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Recuperar Todos
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};