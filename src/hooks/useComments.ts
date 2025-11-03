import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface Comment {
  id: string;
  document_type: 'paee' | 'pei' | 'pea' | 'rai';
  document_id: string;
  user_id: string;
  comment: string;
  created_at: string;
  updated_at: string;
  user: {
    id: string;
    name: string;
    identifier: string;
    email: string;
  };
}

export const useComments = (type: 'paee' | 'pei' | 'pea' | 'rai', id: string) => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastFetch, setLastFetch] = useState<number>(0);
  const { toast } = useToast();

  const fetchComments = useCallback(async () => {
    if (!id) return;
    
    // Cache de 30 segundos para evitar refetches desnecessários
    const now = Date.now();
    if (now - lastFetch < 30000) {
      return;
    }
    
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('document_comments')
        .select(`
          *,
          user:users(id, name, identifier, email)
        `)
        .eq('document_type', type)
        .eq('document_id', id)
        .order('created_at', { ascending: false })
        .limit(50);
      
      if (error) throw error;
      setComments(data as any);
      setLastFetch(now);
    } catch (error: any) {
      console.warn('Erro ao carregar comentários (falha silenciosa):', error);
      // Falha silenciosa - não mostra toast para não interromper UX
    } finally {
      setLoading(false);
    }
  }, [id, type, lastFetch]);

  const addComment = useCallback(async (comment: string) => {
    if (!comment.trim()) return;

    try {
      const { data: userData } = await supabase.auth.getUser();
      const { data: userRecord } = await supabase
        .from('users')
        .select('id')
        .eq('email', userData.user?.email)
        .single();

      const payload = {
        document_type: type,
        document_id: id,
        user_id: userRecord?.id,
        comment: comment.trim()
      };

      const { error } = await supabase
        .from('document_comments')
        .insert(payload);

      if (error) throw error;

      toast({
        title: "Comentário adicionado"
      });
      
      fetchComments();
      return true;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao adicionar comentário",
        description: error.message
      });
      return false;
    }
  }, [id, type, fetchComments, toast]);

  const deleteComment = useCallback(async (commentId: string) => {
    try {
      const { error } = await supabase
        .from('document_comments')
        .delete()
        .eq('id', commentId);

      if (error) throw error;

      toast({
        title: "Comentário removido"
      });
      
      fetchComments();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao remover comentário",
        description: error.message
      });
    }
  }, [fetchComments, toast]);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  return {
    comments,
    loading,
    addComment,
    deleteComment,
    fetchComments
  };
};
