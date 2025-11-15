import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Download, Copy, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useBatchGenerateCodes, BatchGenerateResponse } from '@/hooks/useBatchGenerateCodes';
import { supabase } from '@/integrations/supabase/client';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';

interface User {
  id: string;
  name: string;
  email: string;
  identifier: string;
  type: string;
}

interface BatchGenerateCodesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export const BatchGenerateCodesDialog: React.FC<BatchGenerateCodesDialogProps> = ({
  open,
  onOpenChange,
  onSuccess
}) => {
  const [step, setStep] = useState<'select' | 'configure' | 'result'>('select');
  const [selectionMode, setSelectionMode] = useState<'all' | 'type' | 'manual'>('all');
  const [typeFilter, setTypeFilter] = useState('');
  const [expiresInDays, setExpiresInDays] = useState(30);
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [result, setResult] = useState<BatchGenerateResponse | null>(null);
  
  const { toast } = useToast();
  const { generateBatchCodes, loading } = useBatchGenerateCodes();

  // Buscar usuários sem conta ativa
  useEffect(() => {
    if (open) {
      fetchUsers();
    }
  }, [open]);

  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const { data, error } = await supabase
        .from('users')
        .select('id, name, email, identifier, type')
        .eq('force_password_change', true)
        .order('name');

      if (error) throw error;
      setUsers(data || []);
      
      // Selecionar todos por padrão
      if (selectionMode === 'all') {
        setSelectedUsers((data || []).map(u => u.id));
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao carregar usuários",
        description: error.message,
      });
    } finally {
      setLoadingUsers(false);
    }
  };

  // Atualizar seleção quando mudar modo ou filtro
  useEffect(() => {
    if (selectionMode === 'all') {
      setSelectedUsers(users.map(u => u.id));
    } else if (selectionMode === 'type' && typeFilter) {
      setSelectedUsers(users.filter(u => u.type === typeFilter).map(u => u.id));
    } else if (selectionMode === 'manual') {
      setSelectedUsers([]);
    }
  }, [selectionMode, typeFilter, users]);

  const handleToggleUser = (userId: string) => {
    setSelectedUsers(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const handleGenerate = async () => {
    if (selectedUsers.length === 0) {
      toast({
        variant: "destructive",
        title: "Nenhum usuário selecionado",
        description: "Selecione pelo menos um usuário para gerar códigos.",
      });
      return;
    }

    const response = await generateBatchCodes(selectedUsers, expiresInDays);
    if (response) {
      setResult(response);
      setStep('result');
      onSuccess?.();
    }
  };

  const handleDownloadCSV = () => {
    if (!result) return;
    
    const blob = new Blob([result.csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `codigos_ativacao_${new Date().getTime()}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyAllLinks = () => {
    if (!result) return;
    
    const links = result.results
      .filter(r => r.activationUrl)
      .map(r => `${r.userName} (${r.userEmail}): ${r.activationUrl}`)
      .join('\n\n');
    
    navigator.clipboard.writeText(links);
    toast({
      title: "Links copiados",
      description: "Todos os links foram copiados para a área de transferência",
    });
  };

  const handleClose = () => {
    setStep('select');
    setSelectionMode('all');
    setTypeFilter('');
    setExpiresInDays(30);
    setSelectedUsers([]);
    setResult(null);
    onOpenChange(false);
  };

  const filteredUsers = users.filter(u => {
    if (selectionMode === 'type' && typeFilter) {
      return u.type === typeFilter;
    }
    return true;
  });

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>Gerar Códigos de Ativação em Lote</DialogTitle>
          <DialogDescription>
            {step === 'select' && 'Selecione os usuários que receberão códigos de ativação'}
            {step === 'configure' && 'Configure as opções de geração'}
            {step === 'result' && 'Códigos gerados com sucesso'}
          </DialogDescription>
        </DialogHeader>

        {step === 'select' && (
          <div className="space-y-4">
            <div className="space-y-3">
              <Label>Modo de Seleção</Label>
              <RadioGroup value={selectionMode} onValueChange={(v: any) => setSelectionMode(v)}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="all" id="all" />
                  <Label htmlFor="all" className="font-normal cursor-pointer">
                    Todos os usuários sem conta ativa ({users.length})
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="type" id="type" />
                  <Label htmlFor="type" className="font-normal cursor-pointer">
                    Filtrar por tipo de usuário
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="manual" id="manual" />
                  <Label htmlFor="manual" className="font-normal cursor-pointer">
                    Selecionar manualmente
                  </Label>
                </div>
              </RadioGroup>
            </div>

            {selectionMode === 'type' && (
              <div className="space-y-2">
                <Label>Tipo de Usuário</Label>
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="estudante">Estudante</SelectItem>
                    <SelectItem value="docente">Docente</SelectItem>
                    <SelectItem value="coordenador">Coordenador</SelectItem>
                    <SelectItem value="responsavel">Responsável</SelectItem>
                    <SelectItem value="admin">Administrador</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            {(selectionMode === 'manual' || selectionMode === 'type') && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Usuários ({selectedUsers.length} selecionados)</Label>
                  {selectionMode === 'manual' && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        if (selectedUsers.length === filteredUsers.length) {
                          setSelectedUsers([]);
                        } else {
                          setSelectedUsers(filteredUsers.map(u => u.id));
                        }
                      }}
                    >
                      {selectedUsers.length === filteredUsers.length ? 'Desmarcar todos' : 'Selecionar todos'}
                    </Button>
                  )}
                </div>
                <ScrollArea className="h-[300px] border rounded-md">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        {selectionMode === 'manual' && <TableHead className="w-12"></TableHead>}
                        <TableHead>Nome</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Tipo</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {loadingUsers ? (
                        <TableRow>
                          <TableCell colSpan={4} className="text-center py-8">
                            <Loader2 className="h-6 w-6 animate-spin mx-auto" />
                          </TableCell>
                        </TableRow>
                      ) : filteredUsers.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                            Nenhum usuário encontrado
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredUsers.map(user => (
                          <TableRow key={user.id}>
                            {selectionMode === 'manual' && (
                              <TableCell>
                                <Checkbox
                                  checked={selectedUsers.includes(user.id)}
                                  onCheckedChange={() => handleToggleUser(user.id)}
                                />
                              </TableCell>
                            )}
                            <TableCell className="font-medium">{user.name}</TableCell>
                            <TableCell>{user.email}</TableCell>
                            <TableCell className="capitalize">{user.type}</TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="expires">Válido por (dias)</Label>
              <Input
                id="expires"
                type="number"
                min={1}
                max={365}
                value={expiresInDays}
                onChange={(e) => setExpiresInDays(parseInt(e.target.value) || 30)}
              />
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={handleClose}>
                Cancelar
              </Button>
              <Button 
                onClick={handleGenerate}
                disabled={selectedUsers.length === 0 || loading}
              >
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Gerar {selectedUsers.length} Código{selectedUsers.length !== 1 && 's'}
              </Button>
            </div>
          </div>
        )}

        {step === 'result' && result && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-muted p-4 rounded-lg">
                <div className="text-2xl font-bold">{result.total}</div>
                <div className="text-sm text-muted-foreground">Total</div>
              </div>
              <div className="bg-green-50 dark:bg-green-950 p-4 rounded-lg">
                <div className="text-2xl font-bold text-green-600 dark:text-green-400">{result.generated}</div>
                <div className="text-sm text-muted-foreground">Gerados</div>
              </div>
              <div className="bg-red-50 dark:bg-red-950 p-4 rounded-lg">
                <div className="text-2xl font-bold text-red-600 dark:text-red-400">{result.errors}</div>
                <div className="text-sm text-muted-foreground">Erros</div>
              </div>
            </div>

            <div className="flex gap-2">
              <Button onClick={handleDownloadCSV} className="flex-1">
                <Download className="mr-2 h-4 w-4" />
                Baixar CSV
              </Button>
              <Button onClick={handleCopyAllLinks} variant="outline" className="flex-1">
                <Copy className="mr-2 h-4 w-4" />
                Copiar Links
              </Button>
            </div>

            <ScrollArea className="h-[300px] border rounded-md">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nome</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Código</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {result.results.map((r, i) => (
                    <TableRow key={i}>
                      <TableCell className="font-medium">{r.userName}</TableCell>
                      <TableCell>{r.userEmail}</TableCell>
                      <TableCell>
                        {r.code ? (
                          <code className="text-xs bg-muted px-2 py-1 rounded">{r.code}</code>
                        ) : '-'}
                      </TableCell>
                      <TableCell>
                        {r.error ? (
                          <span className="text-red-600 text-xs">{r.error}</span>
                        ) : (
                          <span className="text-green-600 text-xs">✓ Gerado</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>

            <div className="flex justify-end pt-4">
              <Button onClick={handleClose}>
                Concluir
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
