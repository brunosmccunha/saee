import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface Comment {
  id: string;
  pea_id: string | null;
  rai_id: string | null;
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

export const useComments = (type: 'pea' | 'rai', id: string) => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchComments = useCallback(async () => {
    if (!id) return;
    
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('pea_rai_comments')
        .select(`
          *,
          user:users(id, name, identifier, email)
        `)
        .eq(type === 'pea' ? 'pea_id' : 'rai_id', id)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      setComments(data as any);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao carregar comentários",
        description: error.message
      });
    } finally {
      setLoading(false);
    }
  }, [id, type, toast]);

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
        [type === 'pea' ? 'pea_id' : 'rai_id']: id,
        user_id: userRecord?.id,
        comment: comment.trim()
      };

      const { error } = await supabase
        .from('pea_rai_comments')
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
        .from('pea_rai_comments')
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
