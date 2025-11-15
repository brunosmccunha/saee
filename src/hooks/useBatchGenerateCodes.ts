import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

export interface BatchGenerateResult {
  userId: string;
  userName: string;
  userEmail: string;
  code?: string;
  activationUrl?: string;
  expiresAt?: string;
  error?: string;
}

export interface BatchGenerateResponse {
  results: BatchGenerateResult[];
  csv: string;
  total: number;
  generated: number;
  errors: number;
}

export const useBatchGenerateCodes = () => {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const generateBatchCodes = async (
    userIds: string[],
    expiresInDays: number = 30
  ): Promise<BatchGenerateResponse | null> => {
    setLoading(true);
    try {
      console.log('🚀 [useBatchGenerateCodes] Chamando edge function com:', { 
        totalUserIds: userIds.length, 
        expiresInDays,
        userIds: userIds.slice(0, 3) // Mostrar apenas os 3 primeiros IDs
      });
      
      const { data, error } = await supabase.functions.invoke('batch-generate-codes', {
        body: { userIds, expiresInDays }
      });

      console.log('📦 [useBatchGenerateCodes] Resposta:', { 
        hasData: !!data, 
        hasError: !!error,
        data: data ? { total: data.total, generated: data.generated, errors: data.errors } : null,
        error 
      });

      if (error) {
        console.error('❌ [useBatchGenerateCodes] Erro na invocação:', error);
        throw error;
      }

      toast({
        title: "Códigos gerados com sucesso",
        description: `${data.generated} de ${data.total} códigos gerados`,
      });

      return data;
    } catch (error: any) {
      console.error('❌ [useBatchGenerateCodes] Exceção capturada:', {
        message: error.message,
        details: error.details,
        stack: error.stack
      });
      
      toast({
        variant: "destructive",
        title: "Erro ao gerar códigos",
        description: error.message || "Erro desconhecido",
      });
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { generateBatchCodes, loading };
};
