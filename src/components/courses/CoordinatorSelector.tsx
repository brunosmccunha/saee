import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useActiveTeachers } from "@/hooks/useActiveTeachers";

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
  const { data: allTeachers, isLoading: loadingTeachers } = useActiveTeachers();

  useEffect(() => {
    const filterCoordinators = async () => {
      if (!groupId || groupId === 'none' || !allTeachers) {
        setCoordinators([]);
        return;
      }

      try {
        // Filtrar apenas docentes que são coordenadores do grupo especificado
        const teacherIds = allTeachers.map(t => t.id);
        
        const { data: coordProfiles, error } = await supabase
          .from('user_profiles')
          .select(`
            user_id,
            profiles!inner(
              name,
              group_id
            )
          `)
          .in('user_id', teacherIds)
          .eq('profiles.name', 'Coordenadores de Cursos')
          .eq('profiles.group_id', groupId);

        if (error) throw error;

        const coordIds = new Set(coordProfiles?.map(p => p.user_id) || []);
        const filtered = allTeachers.filter(t => coordIds.has(t.id));
        
        setCoordinators(filtered.map(t => ({
          id: t.id,
          name: t.name,
          email: t.email
        })));
      } catch (error) {
        console.error('Erro ao filtrar coordenadores:', error);
        setCoordinators([]);
      }
    };

    filterCoordinators();
  }, [groupId, allTeachers]);

  return (
    <div className="space-y-2">
      <Label htmlFor="coordenador">Coordenador do Curso</Label>
      <Select
        value={value || "none"}
        onValueChange={(val) => onChange(val === "none" ? null : val)}
        disabled={disabled || loadingTeachers || !groupId || groupId === 'none'}
      >
        <SelectTrigger id="coordenador">
          <SelectValue placeholder={
            loadingTeachers 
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
      {groupId && groupId !== 'none' && coordinators.length === 0 && !loadingTeachers && (
        <p className="text-sm text-muted-foreground">
          Nenhum docente encontrado no perfil "Coordenadores de Cursos" deste grupo.
        </p>
      )}
    </div>
  );
};

export default CoordinatorSelector;
