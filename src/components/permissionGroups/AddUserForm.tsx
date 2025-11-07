
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Profile } from '@/types/permissionGroups';
import { Search } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface AddUserFormProps {
  open: boolean;
  profile: Profile | null;
  onClose: () => void;
  onSearch: (identifier: string) => Promise<any>;
  onAdd: (profileId: string, userId: string) => Promise<void>;
}

const AddUserForm: React.FC<AddUserFormProps> = ({ 
  open, 
  profile, 
  onClose, 
  onSearch,
  onAdd
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [foundUsers, setFoundUsers] = useState<any[]>([]);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [error, setError] = useState('');
  const { toast } = useToast();
  
  const isNameSearch = /[a-zA-ZÀ-ÿ]/.test(searchTerm.trim());

  const handleSearch = async () => {
    if (!searchTerm.trim()) return;
    
    setIsSearching(true);
    setError('');
    setFoundUsers([]);
    setSelectedUser(null);
    
    try {
      const result = await onSearch(searchTerm);
      
      if (Array.isArray(result)) {
        // Múltiplos usuários encontrados (busca por nome)
        console.log(`${result.length} usuários encontrados`);
        setFoundUsers(result);
      } else if (result) {
        // Usuário único encontrado (busca por identifier)
        console.log('Usuário único encontrado:', result);
        await handleSelectUser(result, searchTerm);
      } else {
        setError('Usuário não encontrado. Verifique o identificador ou nome e tente novamente.');
      }
    } catch (err) {
      console.error("Erro ao buscar usuário:", err);
      setError('Erro ao buscar usuário. Tente novamente mais tarde.');
    } finally {
      setIsSearching(false);
    }
  };
  
  const handleSelectUser = async (user: any, identifier?: string) => {
    // Buscar todos os vínculos do usuário
    const { data: allBonds } = await supabase
      .from('user_bonds')
      .select('*')
      .eq('user_id', user.id)
      .order('active', { ascending: false });
    
    // Se foi busca por identifier, buscar o vínculo específico
    let searchedBond = null;
    if (identifier) {
      searchedBond = allBonds?.find(bond => bond.identifier === identifier && bond.active);
    }
    
    // Se não encontrou por identifier ou foi busca por nome, buscar vínculo compatível com o perfil
    if (!searchedBond && profile) {
      const isStudentProfile = profile.profile_type === 'student';
      const isGuardianProfile = profile.profile_type === 'guardian';
      
      searchedBond = allBonds?.find(bond => 
        bond.active && 
        (isStudentProfile 
          ? bond.type === 'Estudante' 
          : isGuardianProfile 
            ? bond.type === 'Responsável'
            : bond.type !== 'Estudante' && bond.type !== 'Responsável')
      );
    }
    
    // Se ainda não encontrou vínculo, criar automaticamente se o usuário tiver identifier
    if (!searchedBond && user.identifier && profile) {
      console.log('Criando vínculo automático para usuário:', user.name);
      
      const { data: newBond, error: bondError } = await supabase
        .from('user_bonds')
        .insert({
          user_id: user.id,
          type: user.type,
          identifier: user.identifier,
          active: true
        })
        .select()
        .single();
      
      if (bondError) {
        console.error('Erro ao criar vínculo automático:', bondError);
        setError('Erro ao criar vínculo para o usuário. Tente novamente.');
        return;
      }
      
      searchedBond = newBond;
      toast({
        title: "Vínculo criado",
        description: `Vínculo de ${user.type} criado automaticamente para ${user.name}`,
      });
    }
    
    // Validar compatibilidade de tipo
    if (profile && searchedBond) {
      const isStudentProfile = profile.profile_type === 'student';
      const isGuardianProfile = profile.profile_type === 'guardian';
      const isStudentBond = searchedBond.type === 'Estudante';
      const isGuardianBond = searchedBond.type === 'Responsável';
      
      if (isStudentProfile && !isStudentBond) {
        setError('Este usuário não possui vínculo de estudante. Use um usuário do tipo Estudante para este perfil.');
        setSelectedUser(null);
        setFoundUsers([]);
        return;
      }
      
      if (isGuardianProfile && !isGuardianBond) {
        setError('Este usuário não possui vínculo de responsável. Cadastre um responsável vinculado a um estudante.');
        setSelectedUser(null);
        setFoundUsers([]);
        return;
      }
      
      if (!isStudentProfile && !isGuardianProfile && (isStudentBond || isGuardianBond)) {
        setError('Este perfil é para servidores. Use um usuário do tipo Docente, TAE ou Colaborador Externo.');
        setSelectedUser(null);
        setFoundUsers([]);
        return;
      }
    }
    
    // Validação final: se ainda não tem vínculo e não tem identifier
    if (!searchedBond && profile) {
      setError(`Este usuário não possui matrícula/CPF cadastrado. Não é possível criar vínculo automático.`);
      setSelectedUser(null);
      setFoundUsers([]);
      return;
    }
    
    // Definir usuário selecionado com dados do vínculo
    setSelectedUser({ 
      ...user, 
      type: searchedBond?.type || user.type,
      identifier: searchedBond?.identifier || user.identifier,
      all_bonds: allBonds || [] 
    });
    setFoundUsers([]);
    setError('');
  };

  const handleAdd = async () => {
    if (!profile || !selectedUser) return;
    
    setIsAdding(true);
    try {
      console.log('Adicionando usuário ao perfil:', selectedUser.id, profile.id);
      await onAdd(profile.id, selectedUser.id);
      resetForm();
      onClose();
    } catch (error) {
      console.error("Erro ao adicionar usuário:", error);
      setError('Erro ao adicionar usuário ao perfil.');
    } finally {
      setIsAdding(false);
    }
  };

  const resetForm = () => {
    setSearchTerm('');
    setFoundUsers([]);
    setSelectedUser(null);
    setError('');
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => {
      if (!isOpen) {
        resetForm();
        onClose();
      }
    }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Adicionar Usuário ao Perfil: {profile?.name}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="searchTerm">Matrícula, CPF ou Nome do Usuário</Label>
            <div className="flex space-x-2">
              <Input
                id="searchTerm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Digite a matrícula, CPF ou nome"
                disabled={isSearching || !!selectedUser}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              />
              <Button 
                variant="outline" 
                size="icon" 
                onClick={handleSearch}
                disabled={isSearching || !searchTerm.trim() || !!selectedUser}
              >
                <Search className="h-4 w-4" />
              </Button>
            </div>
            
            {/* Indicador de tipo de busca */}
            {searchTerm.trim() && !selectedUser && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                {isNameSearch ? (
                  <span>🔍 Buscar por nome</span>
                ) : (
                  <span>🔢 Buscar por matrícula/CPF</span>
                )}
              </div>
            )}
            
            {error && <p className="text-destructive text-sm">{error}</p>}
          </div>

          {/* Lista de múltiplos usuários encontrados */}
          {foundUsers.length > 0 && !selectedUser && (
            <div className="space-y-2 border rounded-md p-3 max-h-80 overflow-y-auto">
              <p className="text-sm font-medium">
                {foundUsers.length} {foundUsers.length === 1 ? 'usuário encontrado' : 'usuários encontrados'}:
              </p>
              <div className="space-y-2">
                {foundUsers.map((user) => (
                  <Button
                    key={user.id}
                    variant="outline"
                    className="w-full justify-start text-left h-auto py-3 px-3 hover:bg-muted"
                    onClick={() => handleSelectUser(user)}
                  >
                <div className="flex flex-col gap-1 w-full">
                  <p className="font-medium">{user.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {user.email}
                  </p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>{user.type || 'Sem tipo'}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      📋 {user.identifier || 'Sem identificador'}
                    </span>
                  </div>
                </div>
                  </Button>
                ))}
              </div>
              {foundUsers.length === 10 && (
                <p className="text-xs text-muted-foreground italic mt-2">
                  Limite de 10 resultados. Refine sua busca se não encontrou o usuário desejado.
                </p>
              )}
            </div>
          )}

          {/* Usuário selecionado */}
          {selectedUser && (
            <div className="space-y-2 p-4 border rounded-md bg-muted">
              <div className="flex justify-between items-start">
                <h4 className="font-medium">Usuário Selecionado</h4>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setSelectedUser(null);
                    setFoundUsers([]);
                    setError('');
                  }}
                  className="h-8 text-xs"
                >
                  Trocar
                </Button>
              </div>
              <p><span className="font-medium">Nome:</span> {selectedUser.name}</p>
              <p><span className="font-medium">Email:</span> {selectedUser.email}</p>
              <p><span className="font-medium">Vínculo Ativo:</span> {selectedUser.type} - {selectedUser.identifier}</p>
              
              {/* Mostrar todos os vínculos do usuário */}
              {selectedUser.all_bonds && selectedUser.all_bonds.length > 1 && (
                <div className="mt-2 pt-2 border-t border-border">
                  <p className="font-medium text-sm mb-1">Outros vínculos:</p>
                  <ul className="text-sm space-y-1">
                    {selectedUser.all_bonds
                      .filter((bond: any) => bond.identifier !== selectedUser.identifier)
                      .map((bond: any) => (
                        <li key={bond.id}>
                          {bond.type}: {bond.identifier}
                          {!bond.active && <span className="text-muted-foreground"> (inativo)</span>}
                        </li>
                      ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
        <DialogFooter>
          <Button 
            variant="outline" 
            onClick={() => {
              resetForm();
              onClose();
            }} 
            disabled={isSearching || isAdding}
          >
            Cancelar
          </Button>
          
          {selectedUser ? (
            <Button 
              className="bg-brasil-green hover:bg-brasil-green/90"
              onClick={handleAdd}
              disabled={isAdding || !selectedUser}
            >
              {isAdding ? "Adicionando..." : "Adicionar Usuário"}
            </Button>
          ) : (
            <Button 
              className="bg-brasil-green hover:bg-brasil-green/90"
              onClick={handleSearch}
              disabled={isSearching || !searchTerm.trim()}
            >
              {isSearching ? "Buscando..." : "Buscar Usuário"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AddUserForm;
