import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

interface CoordinatorSelectorProps {
  groupId: string | null;
  value: string | null;
  onChange: (coordenadorId: string | null) => void;
  disabled?: boolean;
}

interface Coordinator {
  id: string;
  name: string;
  email: string;
}

const CoordinatorSelector = ({ groupId, value, onChange, disabled }: CoordinatorSelectorProps) => {
  const [coordinators, setCoordinators] = useState<Coordinator[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchCoordinators = async () => {
      if (!groupId || groupId === 'none') {
        setCoordinators([]);
        return;
      }

      setLoading(true);
      try {
        // Etapa 4: Filtrar por user_bonds ativo
        const { data, error } = await supabase
          .from('users')
          .select(`
            id,
            name,
            email,
            user_bonds!inner(type, active),
            user_profiles!inner(
              profiles!inner(
                name,
                group_id
              )
            )
          `)
          .eq('user_bonds.type', 'Docente')
          .eq('user_bonds.active', true)
          .eq('user_profiles.profiles.name', 'Coordenadores de Cursos')
          .eq('user_profiles.profiles.group_id', groupId);

        if (error) throw error;

        // Processar dados para remover duplicatas (usuário pode ter múltiplos perfis)
        const uniqueCoordinators = data?.reduce((acc: Coordinator[], current) => {
          if (!acc.find(c => c.id === current.id)) {
            acc.push({
              id: current.id,
              name: current.name,
              email: current.email
            });
          }
          return acc;
        }, []) || [];

        setCoordinators(uniqueCoordinators);
      } catch (error) {
        console.error('Erro ao buscar coordenadores:', error);
        setCoordinators([]);
      } finally {
        setLoading(false);
      }
    };

    fetchCoordinators();
  }, [groupId]);

  return (
    <div className="space-y-2">
      <Label htmlFor="coordenador">Coordenador do Curso</Label>
      <Select
        value={value || "none"}
        onValueChange={(val) => onChange(val === "none" ? null : val)}
        disabled={disabled || loading || !groupId || groupId === 'none'}
      >
        <SelectTrigger id="coordenador">
          <SelectValue placeholder={
            loading 
              ? "Carregando..." 
              : !groupId || groupId === 'none'
                ? "Selecione um grupo primeiro"
                : coordinators.length === 0
                  ? "Nenhum coordenador disponível"
                  : "Selecione um coordenador"
          } />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="none">Sem coordenador</SelectItem>
          {coordinators.map((coordinator) => (
            <SelectItem key={coordinator.id} value={coordinator.id}>
              {coordinator.name} ({coordinator.email})
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {groupId && groupId !== 'none' && coordinators.length === 0 && !loading && (
        <p className="text-sm text-muted-foreground">
          Nenhum docente encontrado com vínculo ativo no perfil "Coordenadores de Cursos" deste grupo.
        </p>
      )}
    </div>
  );
};

export default CoordinatorSelector;
