import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface Contributor {
  id: string;
  name: string;
  identifier: string;
  last_edit: string;
  edit_count: number;
}

export const useModuleContributors = (moduleType: 'pea' | 'rai', moduleId: string | undefined) => {
  const [contributors, setContributors] = useState<Contributor[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchContributors = async () => {
      if (!moduleId) {
        setLoading(true);
        setContributors([]);
        return;
      }

      try {
        console.log('[useModuleContributors] Buscando colaboradores:', { moduleType, moduleId });
        setLoading(true);
        
        // Buscar histórico com timeout aumentado
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout
        
        const { data: historyData, error: historyError } = await supabase
          .from('module_edit_history')
          .select('editor_id, edited_at')
          .eq('module_type', moduleType)
          .eq('module_id', moduleId)
          .order('edited_at', { ascending: false })
          .limit(10) // Reduzido de 100 para 10
          .abortSignal(controller.signal);

        clearTimeout(timeoutId);

        if (historyError) {
          // Se der timeout ou erro, falha silenciosa
          console.warn('Histórico de colaboradores indisponível');
          setContributors([]);
          setLoading(false);
          return;
        }

        // Agrupar por editor
        const editorMap = new Map<string, { last_edit: string; count: number }>();
        historyData?.forEach(record => {
          const existing = editorMap.get(record.editor_id);
          if (!existing || new Date(record.edited_at) > new Date(existing.last_edit)) {
            editorMap.set(record.editor_id, {
              last_edit: record.edited_at,
              count: (existing?.count || 0) + 1
            });
          }
        });

        // Buscar dados dos usuários
        const editorIds = Array.from(editorMap.keys());
        if (editorIds.length === 0) {
          setContributors([]);
          setLoading(false);
          return;
        }

        const { data: userData, error: userError } = await supabase
          .from('users')
          .select('id, name, identifier')
          .in('id', editorIds);

        if (userError) throw userError;

        // Combinar dados
        const contributorsData: Contributor[] = userData?.map(user => ({
          id: user.id,
          name: user.name,
          identifier: user.identifier,
          last_edit: editorMap.get(user.id)!.last_edit,
          edit_count: editorMap.get(user.id)!.count
        })) || [];

        // Ordenar por última edição
        contributorsData.sort((a, b) => 
          new Date(b.last_edit).getTime() - new Date(a.last_edit).getTime()
        );

        setContributors(contributorsData);
      } catch (error: any) {
        // Timeout ou erro - falha silenciosa
        if (error.name === 'AbortError') {
          console.warn('Busca de colaboradores cancelada por timeout');
        } else {
          console.warn('Erro ao buscar colaboradores:', error);
        }
        setContributors([]);
      } finally {
        setLoading(false);
      }
    };

    fetchContributors();
  }, [moduleType, moduleId]);

  return { contributors, loading };
};
