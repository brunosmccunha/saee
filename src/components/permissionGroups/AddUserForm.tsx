
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Profile } from '@/types/permissionGroups';
import { Search } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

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
  const [identifier, setIdentifier] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [foundUser, setFoundUser] = useState<any>(null);
  const [error, setError] = useState('');

  const handleSearch = async () => {
    if (!identifier.trim()) return;
    
    setIsSearching(true);
    setError('');
    setFoundUser(null);
    
    try {
      const user = await onSearch(identifier);
      if (user) {
        console.log('Usuário encontrado no formulário:', user);
        
        // Buscar o vínculo ESPECÍFICO que foi pesquisado
        const { data: searchedBond } = await supabase
          .from('user_bonds')
          .select('*')
          .eq('user_id', user.id)
          .eq('identifier', identifier)
          .eq('active', true)
          .maybeSingle();
        
        // Buscar todos os vínculos do usuário (para exibir no card)
        const { data: allBonds } = await supabase
          .from('user_bonds')
          .select('*')
          .eq('user_id', user.id)
          .order('active', { ascending: false });
        
        // Validação do tipo de vínculo COM BASE NO VÍNCULO PESQUISADO
        if (profile && searchedBond) {
          const isStudentProfile = profile.profile_type === 'student';
          const isStudentBond = searchedBond.type === 'Estudante';
          
          if (isStudentProfile && !isStudentBond) {
            setError('Esta matrícula é de servidor. Use a matrícula de estudante para este perfil.');
            setIsSearching(false);
            return;
          }
          
          if (!isStudentProfile && isStudentBond) {
            setError('Esta matrícula é de estudante. Use a matrícula de servidor (Docente/TAE) para este perfil.');
            setIsSearching(false);
            return;
          }
        }
        
        // Usar dados do vínculo pesquisado para exibir corretamente
        setFoundUser({ 
          ...user, 
          type: searchedBond?.type || user.type,
          identifier: searchedBond?.identifier || user.identifier,
          all_bonds: allBonds || [] 
        });
      } else {
        setError('Usuário não encontrado. Verifique o identificador (matrícula/CPF) e tente novamente.');
      }
    } catch (err) {
      console.error("Erro ao buscar usuário:", err);
      setError('Erro ao buscar usuário. Tente novamente mais tarde.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleAdd = async () => {
    if (!profile || !foundUser) return;
    
    setIsAdding(true);
    try {
      console.log('Adicionando usuário ao perfil:', foundUser.id, profile.id);
      await onAdd(profile.id, foundUser.id);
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
    setIdentifier('');
    setFoundUser(null);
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
            <Label htmlFor="identifier">Matrícula ou CPF do Usuário</Label>
            <div className="flex space-x-2">
              <Input
                id="identifier"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="Digite a matrícula ou CPF"
                disabled={isSearching || !!foundUser}
              />
              <Button 
                variant="outline" 
                size="icon" 
                onClick={handleSearch}
                disabled={isSearching || !identifier.trim() || !!foundUser}
              >
                <Search className="h-4 w-4" />
              </Button>
            </div>
            {error && <p className="text-destructive text-sm">{error}</p>}
          </div>

          {foundUser && (
            <div className="space-y-2 p-4 border rounded-md bg-muted">
              <h4 className="font-medium">Usuário Encontrado</h4>
              <p><span className="font-medium">Nome:</span> {foundUser.name}</p>
              <p><span className="font-medium">Email:</span> {foundUser.email}</p>
              <p><span className="font-medium">Vínculo Ativo:</span> {foundUser.type} - {foundUser.identifier}</p>
              
              {/* Mostrar todos os vínculos do usuário */}
              {foundUser.all_bonds && foundUser.all_bonds.length > 1 && (
                <div className="mt-2 pt-2 border-t border-border">
                  <p className="font-medium text-sm mb-1">Outros vínculos:</p>
                  <ul className="text-sm space-y-1">
                    {foundUser.all_bonds
                      .filter((bond: any) => bond.identifier !== foundUser.identifier)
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
          
          {foundUser ? (
            <Button 
              className="bg-brasil-green hover:bg-brasil-green/90"
              onClick={handleAdd}
              disabled={isAdding || !foundUser}
            >
              {isAdding ? "Adicionando..." : "Adicionar Usuário"}
            </Button>
          ) : (
            <Button 
              className="bg-brasil-green hover:bg-brasil-green/90"
              onClick={handleSearch}
              disabled={isSearching || !identifier.trim()}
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
