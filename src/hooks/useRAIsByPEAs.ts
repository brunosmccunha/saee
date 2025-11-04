import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface RAI {
  id: string;
  pea_id: string;
  status: string;
  created_at: string;
  updated_at: string;
  created_by: string | null;
  prazo_conclusao?: string;
  pea?: {
    id: string;
    teacher?: {
      id: string;
      name: string;
      email: string;
    };
    pei_discipline?: {
      id: string;
      discipline?: {
        id: string;
        name: string;
      };
      pei?: {
        id: string;
        school_year: number;
        school_semester: string;
        turno?: string;
        course?: {
          id: string;
          name: string;
        };
        course_period?: {
          period_number: number;
          period_type: string;
        };
        paee?: {
          id: string;
          student?: {
            id: string;
            name: string;
            identifier?: string;
          };
        };
      };
    };
  };
}

export const useRAIsByPEAs = (peaIds: string[] = []) => {
  const [rais, setRais] = useState<RAI[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  
  // Timeout safety: cancelar requisição antiga
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const fetchRAIs = useCallback(async () => {
    // Cancelar requisição anterior
    abortControllerRef.current?.abort();
    abortControllerRef.current = new AbortController();

    if (!peaIds || peaIds.length === 0) {
      setRais([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      // Timeout de 8 segundos
      const timeoutId = setTimeout(() => {
        abortControllerRef.current?.abort();
        console.warn('⏱️ [useRAIsByPEAs] Timeout de 8s atingido');
      }, 8000);

      // OTIMIZADO: 1 única chamada RPC com JOIN no banco
      // @ts-ignore - Tipos serão atualizados automaticamente após migration
      const { data, error } = await supabase
        .rpc('get_rais_by_peas', { p_pea_ids: peaIds });

      clearTimeout(timeoutId);

      if (error) {
        console.error('❌ [useRAIsByPEAs] RPC Error:', error);
        throw error;
      }

      const rpcData = data as any[];

      if (!rpcData || rpcData.length === 0) {
        console.log('ℹ️ [useRAIsByPEAs] Nenhum RAI encontrado para os PEAs:', peaIds);
        setRais([]);
        return;
      }

      // Mapear resultado direto
      const enrichedRAIs: RAI[] = rpcData.map((row: any) => ({
        id: row.id,
        pea_id: row.pea_id,
        status: row.status,
        created_at: row.created_at,
        updated_at: row.updated_at,
        created_by: row.created_by,
        prazo_conclusao: row.prazo_conclusao,
        pea: {
          id: row.pea_id,
          teacher: row.teacher_id ? {
            id: row.teacher_id,
            name: row.teacher_name,
            email: row.teacher_email
          } : undefined
        }
      }));

      console.log('✅ [useRAIsByPEAs] RAIs carregados:', {
        count: enrichedRAIs.length,
        peaIds: enrichedRAIs.map(r => r.pea_id)
      });

      setRais(enrichedRAIs);
    } catch (error: any) {
      console.error('💥 [useRAIsByPEAs] Error fetching RAIs:', error);
      toast({
        variant: "destructive",
        title: "Erro ao carregar RAIs",
        description: error.message
      });
      setRais([]);
    } finally {
      setLoading(false);
    }
  }, [peaIds.join(','), toast]);

  useEffect(() => {
    fetchRAIs();
  }, [fetchRAIs]);

  return {
    rais,
    loading,
    fetchRAIs
  };
};
